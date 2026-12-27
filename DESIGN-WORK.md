# GenieOne purple design

Branch: `new-desgin-2027`. The approved layout is the illustrated-house GenieOne design from `13cda80`, adapted to the 2027 palette.

## Changes

| Area | Implementation |
| --- | --- |
| Home | Restored the illustrated house, service directory, quick fixes, selectable offer carousel, service shelves and booking guide in `src/pages/Home.tsx`. |
| Service cards | Restored illustrations and accessible category names and prices in `src/components/catalog.tsx`. Phone cards use three columns with centered artwork. Desktop cards show the service name and starting price. |
| Navigation | Restored the desktop side rail, phone bottom navigation and cart shortcut in `src/components/shell.tsx`. The header and footer use the existing 2027 branch logo. |
| Palette and layout | Combined the 2027 theme tokens with the earlier responsive layout in `src/index.css`. Milk White `#FFFFFF` is the page background, Black Rock `#16092A` is the hero and navigation background, Bluish Purple `#7430DF` is the action color and Lavender Indigo `#9059E5` accents the active navigation item. |
| Artwork | Recolored the existing house in `public/genieone-home.webp` and the ten category illustrations in `public/services/`. The source drawings and silhouettes are preserved. |
| Splash | Restored the requested five-second logo-only intro in `index.html`, including its exit into the header. Open `/?intro` to replay it. |
| Browser tests | Updated the splash timing and palette assertions and added a three-column mobile category test in `e2e/tests/splash-and-design.spec.ts` and `e2e/tests/mobile.spec.ts`. |

## Superseded draft

An earlier local draft experimented with a cleaning photograph, a navigation drawer, an offer selector and a filterable service menu. The user selected the illustrated-house layout instead. The draft photograph and its interface were removed.

The branch overview in `README.md` links to this log.

## Verification

- Production build passed.
- The local mobile browser check at 390 px loaded the house and ten categories in three columns. Selecting Home Cleaning, adding Bathroom deep cleaning and opening the cart produced a total of ₹499.
- The desktop check at 1440 px displayed two labeled columns and reached the same ?499 cart total. All eight cart unit tests passed.

## Palette and surface refinement

Removed decorative elevation shadows, reduced panel rounding, and simplified the home hero and mobile category surfaces. The core interface uses solid palette colors. The existing house and service illustrations retain their tonal shading.

## Latest visual refinement

The phone hero now extends to the screen edges and uses left-aligned typography. Service tiles use open layouts with fine separators instead of filled outer boxes. Category links, prices and booking actions retain their existing behavior.

## Open layout and flat artwork

Removed the hero panel fill and the active navigation fill. The home page now uses the white page canvas, a short purple navigation indicator, a linework version of the house in `public/house-linework.webp`, and open service rows with line icons. The three-column phone grid displays category names and prices.

The production build passed. Browser checks at 390 px and 1440 px found no CSS gradients on the homepage and verified category selection and the ₹499 cart total.

## House hover highlights

Hovering over the house illustration or the active Home link reveals six solid purple highlights over the existing fixtures. Keyboard focus on Home or Find a service also reveals the highlights. The markers are decorative and do not intercept pointer events. Verified hover, reset, and keyboard focus in Chromium. The production build passed.

## Service artwork

Restored the earlier service objects in the category grid. The ten existing illustrations in `public/services/` now use four solid tones and transparent backgrounds. The mobile grid and route to Home Cleaning were verified in Chromium.

## Scroll reveal

The homepage starts with the line drawing. The first 140 pixels of scrolling blend in the purple house and reveal the fixture highlights in sequence. Scrolling back reverses the effect. Hover and keyboard focus still reveal the illustration. Reduced motion disables the scroll effect.

## Fixture highlights

Replaced the circular markers with direct highlights on the solar panels, ceiling fan, and AC. Each highlight follows the fixture within the house image. Scroll, hover, and keyboard focus still control the reveal.

## Header and navigation redesign

The Black Rock masthead carries the existing logo, text navigation, cart, and account. A lavender service row groups the location, next slot, and search. The current page uses a thin purple line. The header replaces the desktop rail and phone dock, and the cart and checkout shortcuts sit above the device safe area. Browser checks at 320, 390, 768, and 1440 pixels covered navigation, location, search, adding a service, and opening the cart. The production build passed.

## Light header revision

The header uses a white surface and a dark version of the existing GO lockup. The utility row brings the logo, location, next slot, search, cart, and account together. The page links sit on a separate baseline with a purple active indicator. Verified the header controls and layout in Chromium at 320, 390, 768, and 1440 pixels.

## Compact header and footer spacing

The site header uses one row. Desktop links sit inline, and smaller screens open the same links with a menu button. Escape closes the menu and returns focus to its button. Location, next slot, search, cart, and account stay in the header. The footer ends at the page edge, with extra space on phones only when the floating cart needs it. Verified navigation, location, search, and the footer edge at 320, 768, and 1440 pixels.

## Hero background and phone navigation

Added a pale lavender hero band and a small drafting-grid tile behind the house artwork. The scroll reveal remains visible over the pattern. Restored the always-visible bottom navigation on smaller screens, with labeled icons and a purple active indicator. The cart shortcut and checkout action sit above the bottom bar. Verified the hero, route selection, and cart spacing at 320, 390, and 1440 pixels. The production build passed.

The phone navigation places the active purple indicator below the icon and label.

## Pixel splash and continuous hero grid

The last 650 ms of the splash uncover the homepage in staggered square tiles as the GO mark moves into the header. The five-second total and reduced-motion behavior are preserved. The drafting grid now extends across the hero behind both the headline and house. Verified the reveal and grid at phone and desktop widths in Chromium.

The tile reveal is scoped to the homepage hero. Other routes and the rest of the homepage retain the standard splash fade. Verified the hero overlay, cleanup, and reduced-motion behavior in Chromium.

## Splash timing

The logo finishes its glide within two seconds. Once the splash is removed, the hero tiles clear over roughly 1.8 seconds. Other pages and reduced-motion sessions skip the tile animation.

The hero band now starts at the bottom edge of the header, with spacing inside the band for the headline and illustration.

## Floating service illustrations

Added the existing purple AC, hair dryer, and clipper-and-comb artwork around the house. The illustrations float at staggered intervals and stay still for reduced-motion users. Verified that the artwork fits at 320, 390, 1024, and 1440 pixels. The production build passed.

## Default house artwork

The hero opens in color and switches to the blueprint on hover or keyboard focus. Scrolling still brightens the solar panels, fan, and AC in the colored view. Added a light bulb and tap to the floating artwork. Verified both house states and the five illustrations in Chromium.

## Clearer floating illustrations

Reworked the five floating hero illustrations from the earlier artwork with transparent cutouts and tighter crops in the original stronger purple palette. The dedicated hero files live in `public/hero-services/`. Checked image loading, placement, and the service link at 320, 390, and 1440 pixels.

## Individual illustration motion

Added a cleaning caddy, hammer, and paint roller, bringing the floating hero illustrations to eight. Hover lifts and tilts the illustration under the pointer. Reduced-motion mode skips the lift and tilt. Checked all eight hover targets on desktop and the eight-image layout at 320 px.

## Illustration entrance after the splash

Reprocessed the eight hero cutouts from the original artwork using the existing deeper purple colors, with smooth edges and internal detail. The illustrations stay hidden until the hero tiles finish clearing, then move from inside the house to their floating positions in sequence. Verified the order and final positions on phone and desktop, and checked reduced motion.

Reduced all eight floating hero illustrations by about 20 percent on phone and desktop. Verified the new sizes in Chromium.

On phones the house uses 82 percent of the illustration area, leaving more room around it for the floating service artwork.
