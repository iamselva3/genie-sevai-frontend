import type { City } from './types';

export interface DetectedLocation {
  pincode: string;
  area: string;
  city: string;
  state: string;
  label: string;
}

const MAPPLS_TOKEN = ((import.meta.env.VITE_MAPPLS_TOKEN as string | undefined) ?? '').trim();

const CITY_ALIASES: Record<string, string> = {
  bangalore: 'bengaluru',
  bengaluru: 'bengaluru',
  madras: 'chennai',
  chennai: 'chennai',
  bombay: 'mumbai',
  mumbai: 'mumbai',
  gurgaon: 'gurugram',
  gurugram: 'gurugram',
  newdelhi: 'delhi',
  delhi: 'delhi',
  calcutta: 'kolkata',
  kolkata: 'kolkata',
  poona: 'pune',
  pune: 'pune',
  hyderabad: 'hyderabad',
};

function formatLocationLabel(parts: { area?: string; city?: string; state?: string; pincode?: string }): string {
  const place = [parts.area, parts.city].filter(Boolean).join(', ') || parts.state || 'India';
  return parts.pincode ? `${place} · ${parts.pincode}` : place;
}

/** Matches a detected city/district name to one of the backend's active cities, or falls back to the first city. */
export function matchServiceCity(cityName: string, cities: City[]): City | undefined {
  if (!cities.length) return undefined;
  const norm = cityName.toLowerCase().replace(/[^a-z]/g, '');
  const aliased = CITY_ALIASES[norm] ?? norm;
  return (
    cities.find((c) => {
      const cn = c.name.toLowerCase().replace(/[^a-z]/g, '');
      const cs = c.slug.toLowerCase().replace(/[^a-z]/g, '');
      return cn === aliased || cs === aliased || aliased.includes(cn) || cn.includes(aliased);
    }) ?? cities[0]
  );
}

/** Resolves any 6-digit Indian pincode to locality/city/state (accepts any valid 6-digit pincode). */
export async function lookupPincode(raw: string): Promise<DetectedLocation> {
  const pincode = raw.replace(/\D/g, '').slice(0, 6);
  if (!/^\d{6}$/.test(pincode)) {
    throw new Error('Enter a valid 6-digit pincode');
  }
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
    if (res.ok) {
      const json = (await res.json()) as Array<{
        Status?: string;
        PostOffice?: Array<{ Name?: string; Block?: string; District?: string; State?: string }>;
      }>;
      const po = json?.[0]?.PostOffice?.[0];
      if (json?.[0]?.Status === 'Success' && po) {
        const area = po.Block && po.Block !== 'NA' ? po.Block : po.Name ?? '';
        const city = po.District ?? '';
        const state = po.State ?? '';
        return { pincode, area, city, state, label: formatLocationLabel({ area, city, state, pincode }) };
      }
    }
  } catch {
    // Network/CORS fallback: still accept any 6-digit pincode
  }
  return { pincode, area: '', city: '', state: '', label: `Pincode ${pincode}` };
}

async function reverseGeocodeMappls(lat: number, lng: number): Promise<DetectedLocation> {
  const url = `https://apis.mappls.com/advancedmaps/v1/${encodeURIComponent(MAPPLS_TOKEN)}/rev_geocode?lat=${lat}&lng=${lng}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Mappls location lookup failed');
  const data = (await res.json()) as {
    results?: Array<{
      pincode?: string;
      locality?: string;
      subLocality?: string;
      city?: string;
      district?: string;
      state?: string;
    }>;
  };
  const r = data?.results?.[0];
  if (!r) throw new Error('Could not resolve address from Mappls');
  const pincode = (r.pincode ?? '').replace(/\D/g, '').slice(0, 6);
  const area = r.subLocality || r.locality || '';
  const city = r.city || r.district || '';
  const state = r.state || '';
  return { pincode, area, city, state, label: formatLocationLabel({ area, city, state, pincode }) };
}

async function reverseGeocodeNominatim(lat: number, lng: number): Promise<DetectedLocation> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=en`;
  const res = await fetch(url, { headers: { Accept: 'application/json', 'Accept-Language': 'en' } });
  if (!res.ok) throw new Error('Location lookup failed');
  const data = (await res.json()) as {
    address?: {
      postcode?: string;
      road?: string;
      suburb?: string;
      neighbourhood?: string;
      village?: string;
      town?: string;
      city?: string;
      state_district?: string;
      state?: string;
    };
  };
  const a = data?.address ?? {};
  const pincode = (a.postcode ?? '').replace(/\D/g, '').slice(0, 6);
  const area = a.neighbourhood || a.suburb || a.road || a.village || '';
  const city = a.city || a.town || a.state_district || '';
  const state = a.state || '';
  return { pincode, area, city, state, label: formatLocationLabel({ area, city, state, pincode }) };
}

function hasNonLatin(text: string): boolean {
  return /[^\u0000-\u024F]/.test(text);
}

/** Detects the user's current location via browser GPS + Mappls (when VITE_MAPPLS_TOKEN is set) or English OSM fallback. */
export async function detectCurrentLocation(): Promise<DetectedLocation> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('Location detection is not supported in this browser');
  }
  const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 12_000,
      maximumAge: 60_000,
    });
  }).catch((err: GeolocationPositionError) => {
    if (err?.code === 1) throw new Error('Location permission denied. Please allow access or enter your pincode.');
    throw new Error('Could not detect your location. Please enter your pincode.');
  });

  const { latitude, longitude } = pos.coords;
  let result: DetectedLocation | null = null;
  if (MAPPLS_TOKEN) {
    try {
      result = await reverseGeocodeMappls(latitude, longitude);
    } catch {
      // Fallback to Nominatim if Mappls token fails or is restricted
    }
  }
  if (!result) {
    result = await reverseGeocodeNominatim(latitude, longitude);
  }
  // Ensure English locality/city if GPS returned non-Latin script or omitted details when a pincode is available
  if (result.pincode && (!result.city || hasNonLatin(result.label))) {
    try {
      const pinInfo = await lookupPincode(result.pincode);
      if (pinInfo.city || pinInfo.area) return pinInfo;
    } catch {
      // keep existing result
    }
  }
  return result;
}
