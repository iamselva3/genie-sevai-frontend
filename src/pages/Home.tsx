import { CatalogPhoto } from '../components/CatalogPhoto';
import { useQuery } from '@tanstack/react-query';
import clsx from 'clsx';
import { ArrowLeft, ArrowRight, CalendarCheck, Check, KeyRound, MousePointerClick, Wallet } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AcBanner, BathroomBanner, CategoryArt, GiftBanner } from '../components/art';
import { CategoryTile, ServiceTile } from '../components/catalog';
import { Skeleton } from '../components/ui';
import { useCart } from '../context/cart';
import { useCity } from '../context/city';
import { api, assetUrl, categoryPhotoUrl, servicePhotoUrl } from '../lib/api';
import { rupees } from '../lib/format';
import { useDocumentTitle, useInView, useTilt } from '../lib/hooks';
import type { Banner, Category, Service } from '../lib/types';

/* ---------------- Shelf: heading + horizontal scroller ---------------- */

/** Below-the-fold shelf. Its cards are only created once it scrolls near, which keeps first load light. */
function Shelf({
  title,
  action,
  children,
  testId,
  placeholder = 'h-[262px] w-[240px] rounded-2xl md:w-[264px]',
}: {
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  testId?: string;
  placeholder?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [section, near] = useInView<HTMLElement>({ rootMargin: '500px 0px', threshold: 0 });
  const scroll = (dir: number) => scroller.current?.scrollBy({ left: dir * Math.max(320, (scroller.current?.clientWidth ?? 600) * 0.8), behavior: 'smooth' });
  return (
    <section ref={section} className="lazy-section mx-auto max-w-[1320px] px-4 pt-14 md:px-8 md:pt-16" data-testid={testId}>
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="text-[22px] font-semibold tracking-[-0.02em] md:text-[28px]">{title}</h2>
        <div className="flex items-center gap-2">
          {action}
          <button type="button" aria-label="Scroll left" onClick={() => scroll(-1)} className="hidden size-9 place-items-center rounded-full border border-line-2 bg-surface hover:border-ink-3 md:grid">
            <ArrowLeft className="size-4" aria-hidden />
          </button>
          <button type="button" aria-label="Scroll right" onClick={() => scroll(1)} className="hidden size-9 place-items-center rounded-full border border-line-2 bg-surface hover:border-ink-3 md:grid">
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>
      <div ref={scroller} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:gap-5">
        {near ? children : Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className={clsx('flex-none', placeholder)} />)}
      </div>
    </section>
  );
}

/* ---------------- Offer banners ---------------- */

// Previously published offers can still carry the original preset colours.
const offerSurfaces: Record<string, string> = {
  '#FFD43B': '#EFE8FC',
  '#5B3FD9': '#16092A',
  '#D7F0EA': '#F6F2FD',
};

function offerSurface(background: string) {
  return offerSurfaces[background.toUpperCase()] ?? background;
}

function PriceSeal({ price, mrp, dark }: { price: number; mrp: number; dark?: boolean }) {
  return (
    <span
      className={clsx(
        'absolute right-[4%] top-[8%] z-10 grid size-[74px] rotate-[-8deg] place-items-center rounded-full text-center leading-none shadow-block md:size-[92px]',
        dark ? 'bg-white text-brand-deep' : 'bg-brand-deep text-white',
      )}
    >
      <span>
        <span className="block text-[19px] font-bold md:text-[24px]">{rupees(price)}</span>
        {mrp > price && <span className="mt-1 block text-[12px] line-through opacity-70 md:text-[13px]">{rupees(mrp)}</span>}
      </span>
    </span>
  );
}

/** Built-in illustration for a banner without a photo. */
function BannerArt({ banner }: { banner: Banner }) {
  if (banner.art === 'bathroom') return <BathroomBanner className="absolute bottom-0 right-0 h-[96%] w-auto" />;
  if (banner.art === 'ac') return <AcBanner className="absolute bottom-[4%] right-0 h-[80%] w-auto" />;
  if (banner.art === 'gift') return <GiftBanner onDark={banner.textTone === 'light'} hole={offerSurface(banner.background)} className="absolute bottom-0 right-0 h-[88%] w-auto" />;
  return null;
}

/** What the banner opens: a coupon (applied to the cart), a page in the app, or an outside link. */
function BannerCta({ banner, onCoupon, className, children, label }: { banner: Banner; onCoupon: (code: string) => void; className: string; children?: ReactNode; label?: string }) {
  if (banner.couponCode) {
    const code = banner.couponCode;
    return (
      <button type="button" onClick={() => onCoupon(code)} className={className} aria-label={label}>
        {children}
      </button>
    );
  }
  if (!banner.href) return null;
  if (/^https?:\/\//.test(banner.href)) {
    return (
      <a href={banner.href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label}>
        {children}
      </a>
    );
  }
  return (
    <Link to={banner.href} className={className} aria-label={label}>
      {children}
    </Link>
  );
}

function BannerSlide({ banner, first, onCoupon }: { banner: Banner; first: boolean; onCoupon: (code: string) => void }) {
  const light = banner.textTone === 'light';
  const photo = banner.imageUrl ? assetUrl(banner.imageUrl) : '';

  // The picture is the whole banner (artwork made by the team, text included).
  if (banner.layout === 'image' && photo) {
    return (
      <>
        <img src={photo} alt={banner.title} loading={first ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 size-full object-cover" />
        <BannerCta banner={banner} onCoupon={onCoupon} label={`${banner.ctaLabel}: ${banner.title}`} className="absolute inset-0 z-10" />
      </>
    );
  }

  return (
    <>
      {photo ? (
        <img src={photo} alt="" loading={first ? 'eager' : 'lazy'} decoding="async" className="banner-photo absolute inset-y-0 right-0 h-full w-[48%] object-cover" />
      ) : (
        <>
          {banner.art === 'bathroom' && (
            <svg className="absolute inset-0 size-full" aria-hidden>
              <defs>
                <pattern id={`tiles-${banner.id}`} width="44" height="44" patternUnits="userSpaceOnUse">
                  <path d="M44 0H0V44" fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth="2" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill={`url(#tiles-${banner.id})`} />
            </svg>
          )}
          <BannerArt banner={banner} />
        </>
      )}
      <div className={clsx('relative z-10 flex h-full flex-col justify-center', photo ? 'max-w-[50%]' : 'max-w-[58%]')}>
        {banner.eyebrow && (
          <p className={clsx('w-fit rounded-md px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]', light ? 'bg-white/15' : 'bg-black/[0.07]')}>{banner.eyebrow}</p>
        )}
        <p className="mt-2.5 line-clamp-2 text-[24px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[30px] md:text-[38px]">{banner.title}</p>
        {banner.subtitle && (
          <p className={clsx('mt-2 hidden text-[14px] sm:line-clamp-1 md:line-clamp-2 md:text-[15px]', light ? 'text-white/80' : 'text-black/65')}>{banner.subtitle}</p>
        )}
        <div>
          <BannerCta
            banner={banner}
            onCoupon={onCoupon}
            className={clsx(
              'mt-3.5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold transition-transform active:scale-[0.98] md:mt-4 md:h-11 md:px-5',
              light ? 'bg-white text-brand-deep' : 'bg-brand text-white',
            )}
          >
            {banner.ctaLabel} <ArrowRight className="size-4" aria-hidden />
          </BannerCta>
        </div>
      </div>
      {banner.service && <PriceSeal price={banner.service.price} mrp={banner.service.mrp} dark={light} />}
    </>
  );
}

/** Offer carousel. The team manages the banners (colour, photo, link, cities, schedule) in the admin panel. */
function OfferBanners({ banners }: { banners: Banner[] }) {
  const navigate = useNavigate();
  const { setCoupon } = useCart();
  const [activeKey, setActiveKey] = useState('');
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);

  const bookWithCode = (code: string) => {
    setCoupon(code);
    navigate('/explore');
  };

  const count = banners.length;
  const keys = banners.map((b) => b.id).join('|');
  const found = banners.findIndex((b) => b.id === activeKey);
  const current = found >= 0 ? found : 0;
  const prev = (current - 1 + count) % count;
  const paused = hovered || focused || stopped;
  // Only build a slide once it has been shown (keeps the first render light, and photos load on demand).
  const seen = useRef(new Set<string>());
  if (banners[current]) seen.current.add(banners[current].id);

  useEffect(() => {
    if (paused || count < 2 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const order = keys.split('|');
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setActiveKey((k) => order[(Math.max(0, order.indexOf(k)) + 1) % order.length]);
    }, 5000);
    return () => window.clearInterval(t);
  }, [paused, count, keys]);

  if (!count) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Offers"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="promo relative h-[200px] sm:h-[240px] md:h-[300px]">
        {banners.map((b, n) => (
          <div
            key={b.id}
            data-testid="promo-slide"
            ref={(el) => {
              if (el) el.inert = n !== current;
            }}
            style={{ backgroundColor: offerSurface(b.background) }}
            className={clsx(
              'promo-slide overflow-hidden rounded-3xl p-5 sm:p-7 md:p-9',
              b.textTone === 'light' ? 'text-white' : 'text-paper',
              n === current && 'is-active',
              count > 1 && n === prev && n !== current && 'is-prev',
            )}
          >
            {seen.current.has(b.id) || n === current ? <BannerSlide banner={b} first={n === 0} onCoupon={bookWithCode} /> : null}
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className="mt-2 flex justify-center">
          {banners.map((b, n) => (
            <button
              key={b.id}
              type="button"
              aria-label={`Show offer ${n + 1}`}
              aria-pressed={n === current}
              onClick={() => {
                setStopped(true);
                setActiveKey(b.id);
              }}
              className="group grid h-6 min-w-6 place-items-center px-1"
            >
              <span className={clsx('block h-1.5 rounded-full transition-all duration-300', n === current ? 'w-6 bg-ink' : 'w-3 bg-line-2 group-hover:bg-mute-2')} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------------- Promises ---------------- */

const PROMISES = ['Trained, background-verified professionals', 'Fixed prices, shown before you book', 'Pay only after the job is done', 'Free re-visit if something isn’t right'];

/* ---------------- Tiles ---------------- */

function QuickTile({ service }: { service: Service }) {
  const photo = servicePhotoUrl({ slug: service.slug, group: service.group, categorySlug: service.category?.slug, imageUrl: service.imageUrl });
  return (
    <Link to={`/c/${service.category?.slug}?s=${service.slug}`} className="group flex flex-col items-center gap-2 text-center" data-testid="quick-tile">
      <span className="relative block aspect-[4/3] w-full rounded-2xl bg-tile transition-colors duration-300 group-hover:bg-brand-soft">
        {photo ? (
          <span className="absolute inset-0 overflow-hidden rounded-2xl">
            <CatalogPhoto icon={service.category?.icon} src={photo} alt={service.name} loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
          </span>
        ) : (
          <span className="grid size-full place-items-center">
            <CategoryArt icon={service.category?.icon} className="w-[72%] transition-transform duration-300 group-hover:-translate-y-1" />
          </span>
        )}
        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-line-2 bg-surface px-1.5 py-px text-[10.5px] font-semibold md:text-[11.5px]">
          {rupees(service.price)}
        </span>
      </span>
      <span className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink-2 md:text-[15px]">{service.name}</span>
    </Link>
  );
}

function SpotlightCard({ category }: { category: Category }) {
  const ref = useTilt<HTMLAnchorElement>(6);
  const photo = categoryPhotoUrl(category.slug, category.imageUrl);
  return (
    <Link ref={ref} to={`/c/${category.slug}`} data-testid="spotlight-card" className="tilt group flex w-[230px] flex-none snap-start flex-col md:w-[260px]">
      <span className="relative block aspect-[5/4] w-full overflow-hidden rounded-2xl bg-brand-mist transition-colors duration-300 group-hover:bg-brand-soft">
        {photo ? (
          <CatalogPhoto icon={category.icon} src={photo} alt={category.name} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <span className="grid size-full place-items-center">
            <CategoryArt icon={category.icon} className="pop-z w-[64%]" />
          </span>
        )}
      </span>
      <span className="mt-3 text-[15px] font-semibold group-hover:text-brand">{category.name}</span>
      <span className="mt-0.5 line-clamp-1 text-[13px] text-mute">{category.tagline}</span>
    </Link>
  );
}

const STEPS = [
  { icon: MousePointerClick, title: 'Pick a service', text: 'Fixed prices with what’s included, upfront.' },
  { icon: CalendarCheck, title: 'Choose a slot', text: 'Any hour, 8 AM – 8 PM, up to a week ahead.' },
  { icon: KeyRound, title: 'Share your PIN', text: 'Work starts only after your pro reads your PIN.' },
  { icon: Wallet, title: 'Pay after the job', text: 'UPI or cash, straight to your professional.' },
];

/* ---------------- Page ---------------- */

export default function Home() {
  useDocumentTitle('');
  const { citySlug, city } = useCity();
  const { data, isLoading } = useQuery({
    queryKey: ['home', citySlug],
    queryFn: () => api.home(citySlug),
    enabled: !!citySlug,
    staleTime: 60_000,
  });
  const categories = data?.categories ?? [];
  const loading = isLoading || !citySlug;
  const quick = (data?.popular ?? []).filter((s) => s.bookable && s.price < 500).slice(0, 3);

  return (
    <>
      {/* Full height while loading, so the shelves below never start on screen and then jump. */}
      <section className={clsx('mx-auto max-w-[1320px] px-4 pt-6 md:px-8 md:pt-10', loading && 'min-h-[100dvh]')}>
        <div className="grid items-center gap-8 rounded-3xl border border-line bg-brand-mist p-6 md:p-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:gap-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.1em] text-brand">
              Verified home services
            </span>
            <h1 className="display mt-4 max-w-[13ch] text-[clamp(2.25rem,4.5vw,3.9rem)] text-ink">
              Home services, <span className="text-brand">booked in seconds</span>
            </h1>
            <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-mute">
              Fixed upfront prices, trained professionals, and pay only after the job is done.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#service-categories"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 text-[15px] font-semibold text-white transition-colors hover:bg-brand-light"
              >
                Explore services <ArrowRight className="size-4" aria-hidden />
              </a>
              <Link
                to="/explore"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-line-2 bg-white px-5 text-[15px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
              >
                Browse all
              </Link>
            </div>
            {data && (
              <p className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-line bg-white px-4 py-2 text-[13.5px] text-ink-2">
                <span className="size-2 flex-none animate-pulse-soft rounded-full bg-ok" aria-hidden />
                <span>
                  <strong className="font-semibold text-ink">{data.stats.professionals} pros</strong> active in {city?.name ?? 'your city'}
                  {data.stats.averageRating ? ` · ★ ${data.stats.averageRating.toFixed(1)}` : ''}
                </span>
              </p>
            )}
          </div>

          <div>
            {loading ? (
              <Skeleton className="h-[220px] rounded-3xl sm:h-[260px] md:h-[300px]" />
            ) : (
              (data?.banners?.length ?? 0) > 0 && <OfferBanners banners={data!.banners!} />
            )}
          </div>
        </div>

        <div id="service-categories" className="mt-12 md:mt-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="display text-[24px] md:text-[32px]">What do you need help with?</h2>
              <p className="mt-1 text-[14.5px] text-mute">Pick a category to view fixed prices and live slots.</p>
            </div>
            <Link to="/explore" className="hidden items-center gap-1 text-[14px] font-semibold text-brand hover:text-brand-light sm:inline-flex">
              View all <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:gap-4 lg:grid-cols-5" data-testid="category-grid">
            {loading
              ? Array.from({ length: 10 }, (_, i) => (
                  <div key={i} className="rounded-2xl border border-line bg-white p-3">
                    <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                    <Skeleton className="mt-3 h-4 w-3/4" />
                  </div>
                ))
              : categories.map((c) => <CategoryTile key={c.slug} category={c} />)}
          </div>

          {quick.length > 0 && (
            <div className="mt-10 rounded-3xl border border-line bg-brand-mist p-5 md:p-7">
              <h2 className="text-[18px] font-semibold text-ink md:text-[20px]">Quick fixes under ₹500</h2>
              <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:gap-5">
                {quick.map((s) => (
                  <QuickTile key={s.id} service={s} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <Shelf title="In the spotlight" testId="spotlight" placeholder="h-[240px] w-[230px] rounded-2xl md:w-[260px]">
        {categories.slice(0, 6).map((c) => (
          <SpotlightCard key={c.slug} category={c} />
        ))}
      </Shelf>

      <Shelf title="Most booked services" testId="most-booked">
        {data?.popular.map((s) => <ServiceTile key={s.id} service={s} />)}
      </Shelf>

      {(data?.rows ?? []).map((row) => (
        <Shelf
          key={row.category.slug}
          title={row.category.name}
          action={
            <Link to={`/c/${row.category.slug}`} className="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-[14px] font-semibold text-brand hover:bg-brand-soft">
              See all <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        >
          {row.services.map((s) => (
            <ServiceTile key={s.id} service={s} />
          ))}
        </Shelf>
      ))}

      <section className="lazy-section mx-auto max-w-[1320px] px-4 pt-16 md:px-8 md:pt-20" aria-labelledby="how-title">
        <div className="rounded-3xl bg-brand-deep p-6 text-white md:p-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <div>
              <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-brand-light">
                Our promises
              </span>
              <h2 id="how-title" className="mt-3 text-[24px] font-semibold tracking-[-0.02em] text-white md:text-[30px]">
                How GenieOne works
              </h2>
              <ul className="mt-5 space-y-3">
                {PROMISES.map((p) => (
                  <li key={p} className="flex items-center gap-3 text-[14.5px] text-white/80">
                    <Check className="size-4 flex-none text-brand-light" strokeWidth={2.5} aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            <ol className="grid gap-4 sm:grid-cols-2">
              {STEPS.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="relative grid size-11 flex-none place-items-center rounded-xl bg-brand text-white">
                    <Icon className="size-5" aria-hidden />
                    <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-white text-[11px] font-bold text-brand-deep">{i + 1}</span>
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold text-white">{title}</span>
                    <span className="mt-1 block text-[13.5px] text-white/70">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
