import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CalendarDays, ChevronDown, CircleHelp, Compass, House, MapPin, Search, ShoppingBag, User } from 'lucide-react';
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
    <header className="sticky top-0 z-30 h-[var(--header-h)] border-b border-line bg-white/95 backdrop-blur-sm">
      <div className="mx-auto grid h-full max-w-[1320px] grid-cols-[auto_1fr_auto] grid-rows-[64px_auto] items-center gap-x-3 px-4 md:grid-cols-[auto_minmax(0,260px)_1fr_auto_auto] md:grid-rows-1 md:gap-x-5 md:px-8">
        <Link to="/" aria-label="GenieOne home" className="col-start-1 row-start-1 flex items-center">
          <Wordmark className="w-[54px] md:w-[68px]" />
        </Link>

        <button
          type="button"
          onClick={openCity}
          data-testid="city-pill"
          className="group col-start-2 row-start-1 min-w-0 text-left"
          aria-label={`Change location, currently ${city?.name ?? 'not set'}`}
        >
          <span className="block truncate text-[15px] font-semibold leading-tight tracking-[-0.01em] text-ink md:text-[17px]">
            {next ? (
              <>
                Next slot <span className="text-brand">{next.time}</span> <span className="text-[0.85em] font-medium text-mute">{next.when}</span>
              </>
            ) : (
              <>Slots 8 AM – 8 PM</>
            )}
          </span>
          <span className="mt-0.5 flex items-center gap-1 text-[12px] text-mute md:text-[13px]">
            <MapPin className="size-3.5 flex-none text-brand" aria-hidden />
            <span className="truncate">{where}</span>
            <ChevronDown className="size-3.5 flex-none transition-transform group-hover:translate-y-0.5" aria-hidden />
          </span>
        </button>

        <button
          type="button"
          onClick={openSearch}
          aria-label="Search services"
          className="col-span-3 col-start-1 row-start-2 flex h-11 items-center gap-3 self-start rounded-xl border border-line-2 bg-brand-mist px-4 text-left text-[14px] text-mute transition-colors hover:border-brand md:col-span-1 md:col-start-3 md:row-start-1 md:h-11 md:self-center"
        >
          <Search className="size-[17px] flex-none text-brand" aria-hidden />
          <span className="flex-1 truncate">Search “AC service”, “deep cleaning”…</span>
          <kbd className="hidden rounded-md border border-line-2 bg-white px-1.5 py-0.5 font-mono text-[11px] text-mute lg:inline">Ctrl K</kbd>
        </button>

        <nav aria-label="Desktop navigation" className="hidden items-center gap-1 lg:col-start-4 lg:row-start-1 lg:flex">
          {NAV.filter((n) => n.to !== '/' && n.to !== '/account').map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2 text-[14px] font-semibold transition-colors ${
                  isActive ? 'bg-brand-soft text-brand' : 'text-ink-3 hover:bg-tile hover:text-ink'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="col-start-3 row-start-1 flex items-center gap-2 md:col-start-4 lg:col-start-5">
          <Link to="/cart" aria-label={`Cart, ${count} items`} className="relative grid size-10 place-items-center rounded-full border border-line-2 bg-white text-ink transition-colors hover:border-brand hover:text-brand">
            <ShoppingBag className="size-[18px]" aria-hidden />
            {count > 0 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full border-2 border-white bg-brand text-[10px] font-bold text-white">{count}</span>}
          </Link>
          {customer ? (
            <Link to="/account" aria-label="Your account" className="grid size-10 place-items-center rounded-full bg-brand-deep text-[13px] font-semibold text-white">
              {initials(customer.name || 'You')}
            </Link>
          ) : (
            <button type="button" onClick={() => !token && openAuth()} aria-label="Sign in" className="grid size-10 place-items-center rounded-full border border-line-2 bg-white text-ink transition-colors hover:border-brand hover:text-brand">
              <User className="size-[18px]" aria-hidden />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function BottomNav() {
  return (
    <nav aria-label="Primary" className="primary-nav">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end}>
          <Icon aria-hidden size={21} strokeWidth={1.65} />
          {label}
        </NavLink>
      ))}
    </nav>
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
      className="fixed inset-x-3 bottom-[84px] z-40 flex animate-rise items-center gap-3 rounded-2xl bg-brand-deep px-4 py-3 text-white shadow-block-lg md:inset-x-auto md:bottom-8 md:right-6 md:w-[340px]"
    >
      <span className="grid size-10 place-items-center rounded-xl bg-brand">
        <ShoppingBag className="size-5 text-white" aria-hidden />
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block text-[15px] font-semibold">
          {count} item{count > 1 ? 's' : ''} · {rupees(subtotal)}
        </span>
        <span className="block truncate text-[12px] text-white/75">{cart.category?.name}</span>
      </span>
      <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-brand-light">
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
    <footer aria-label="More from GenieOne" className="lazy-section mt-20 bg-brand-deep text-white [contain-intrinsic-size:auto_360px]">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8 md:py-16">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-white/70">Verified professionals at your door, any day from 8 AM to 8 PM. Fixed prices, and you pay only after the job.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="mb-3 text-[13px] font-semibold text-white">{c.title}</p>
            <ul className="space-y-2.5 text-[14px] text-white/70">
              {c.links.map(([label, to]) => (
                <li key={to}>
                  <Link className="transition-colors hover:text-brand-light" to={to}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-[1320px] px-4 py-5 text-[13px] text-white/60 md:px-8">© {year} GenieOne · Made in Tamil Nadu</p>
      </div>
    </footer>
  );
}

const NO_FOOTER = ['/cart', '/checkout'];

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[90] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:font-semibold focus:text-paper">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      {!NO_FOOTER.some((p) => pathname.startsWith(p)) && <SignOff />}
      <div className="h-24 lg:h-0" aria-hidden />
      <CartPill />
      <BottomNav />
      <Overlays />
    </div>
  );
}
