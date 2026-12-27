import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ChevronDown, CalendarDays, CircleHelp, Compass, House, MapPin, Search, ShoppingBag, User } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/auth';
import { useCart } from '../context/cart';
import { useCity } from '../context/city';
import { useUi } from '../context/ui';
import { api } from '../lib/api';
import { initials, rupees, time12 } from '../lib/format';
import { Overlays } from './overlays';

function Wordmark({ className = 'w-24' }: { className?: string }) {
  return (
    <span className="inline-flex items-center rounded-xl bg-brand-deep px-2.5 py-1">
      <img src="/genieone-logo.svg" width="152" height="104" alt="GenieOne" className={className} />
    </span>
  );
}

const NAV = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/bookings', label: 'Bookings', icon: CalendarDays },
  { to: '/help', label: 'Help', icon: CircleHelp },
  { to: '/account', label: 'Account', icon: User },
];

/** Earliest bookable slot in the city (from the first category's live availability). */
function useNextSlot(citySlug?: string) {
  const cats = useQuery({ queryKey: ['categories', citySlug], queryFn: () => api.categories(citySlug), enabled: !!citySlug, staleTime: 5 * 60_000 });
  const first = cats.data?.categories.find((c) => (c.bookableCount ?? 0) > 0)?.slug;
  const slots = useQuery({
    queryKey: ['slots', citySlug, first, undefined],
    queryFn: () => api.slots(citySlug!, first!),
    enabled: !!citySlug && !!first,
    staleTime: 60_000,
  });
  const days = slots.data?.days ?? [];
  for (let i = 0; i < days.length; i += 1) {
    const s = days[i].slots.find((x) => x.available);
    if (s) return { when: i === 0 ? 'today' : i === 1 ? 'tomorrow' : days[i].weekday, time: time12(s.time).replace(':00', '') };
  }
  return null;
}

/** Sticky header: brand, next free slot + address, search, cart and account. */
function Header() {
  const { city, citySlug, locationLabel } = useCity();
  const { openCity, openSearch, openAuth } = useUi();
  const { customer, token } = useAuth();
  const { count } = useCart();
  const next = useNextSlot(citySlug);
  const home = customer?.addresses.find((a) => a.city === city?.slug && a.isDefault) ?? customer?.addresses.find((a) => a.city === city?.slug);
  const where =
    locationLabel ??
    (home ? `${home.label} · ${[home.line1, home.line2].filter(Boolean).join(', ')}` : city ? `${city.name}, ${city.state}` : 'Choose your city');

  return (
    <header className="site-header">
      <div className="site-shell masthead-layout">
        <Link to="/" aria-label="GenieOne home" className="masthead-logo">
          <img src="/genieone-logo-light.svg" width="152" height="104" alt="GenieOne" />
        </Link>
        <button type="button" onClick={openCity} data-testid="city-pill" className="service-location"
          aria-label={`Change location, currently ${city?.name ?? 'not set'}`}>
          <MapPin size={15} aria-hidden />
          <span className="service-location-text">
            <span className="service-place">{where}</span>
            <span className="service-availability">{next ? `Next slot ${next.time} ${next.when}` : 'Slots 8 AM – 8 PM'}</span>
          </span>
          <ChevronDown size={13} aria-hidden />
        </button>
        <nav aria-label="Primary" className="primary-nav">
          {NAV.map(({ to, label, end, icon: Icon }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon className="nav-icon" size={19} strokeWidth={1.6} aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="masthead-actions">
          <button type="button" onClick={openSearch} aria-label="Search services">
            <Search size={19} aria-hidden />
          </button>
          <Link to="/cart" aria-label={`Cart, ${count} items`}>
            <ShoppingBag size={19} aria-hidden />
            <span>Cart</span>
            {count > 0 && <strong className="cart-count" aria-hidden>{count}</strong>}
          </Link>
          {customer ? (
            <Link to="/account" aria-label="Your account">
              <span className="masthead-initials" aria-hidden>{initials(customer.name || 'You')}</span>
            </Link>
          ) : (
            <button type="button" onClick={() => !token && openAuth()} aria-label="Sign in">
              <User size={19} aria-hidden />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function CartPill() {
  const { count, subtotal, cart } = useCart();
  const { pathname } = useLocation();
  if (!count || pathname.startsWith('/cart') || pathname.startsWith('/checkout')) return null;
  return (
    <Link
      to="/cart"
      data-testid="cart-pill"
      className="fixed inset-x-3 bottom-action z-40 flex animate-rise items-center gap-3 rounded-2xl bg-brand px-4 py-3 text-white shadow-block-lg md:inset-x-auto md:right-6 md:w-[340px]"
    >
      <span className="grid size-10 place-items-center rounded-xl bg-white/15">
        <ShoppingBag className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block text-[15px] font-semibold">
          {count} item{count > 1 ? 's' : ''} · {rupees(subtotal)}
        </span>
        <span className="block truncate text-[12px] text-white/80">{cart.category?.name}</span>
      </span>
      <span className="inline-flex items-center gap-1 text-[14px] font-semibold">
        View cart <ArrowRight className="size-4" aria-hidden />
      </span>
    </Link>
  );
}

/** Site footer. */
export function SignOff() {
  const year = new Date().getFullYear();
  const cols = [
    { title: 'Company', links: [['All services', '/explore'], ['Help & support', '/help']] },
    { title: 'For professionals', links: [['Become a professional', '/pro']] },
    { title: 'Legal', links: [['Terms of service', '/terms'], ['Privacy policy', '/privacy']] },
  ];
  return (
    <footer aria-label="More from GenieOne" className="lazy-section mt-12 border-t border-line bg-paper [contain-intrinsic-size:auto_360px]">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-8 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8 md:py-10">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-mute">Verified professionals at your door, any day from 8 AM to 8 PM. Fixed prices, and you pay only after the job.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="mb-3 text-[13px] font-semibold text-ink">{c.title}</p>
            <ul className="space-y-2.5 text-[14px] text-mute">
              {c.links.map(([label, to]) => (
                <li key={to}>
                  <Link className="hover:text-brand" to={to}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-[1320px] px-4 py-5 text-[13px] text-mute md:px-8">© {year} GenieOne · Made in Tamil Nadu</p>
      </div>
    </footer>
  );
}

const NO_FOOTER = ['/cart', '/checkout'];

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { count } = useCart();
  const showFooter = !NO_FOOTER.some(prefix => pathname.startsWith(prefix));
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="app-shell flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[90] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:font-semibold focus:text-white">
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">{children}</main>
      {showFooter && <SignOff />}
      {showFooter && count > 0 && <div className="h-20 lg:hidden" aria-hidden />}
      <CartPill />
      <Overlays />
    </div>
  );
}
