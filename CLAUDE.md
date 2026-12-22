# Affordable Appliance Repair website

Notes for any Claude session (laptop, phone, or cloud) working on this site.
Read this first, then follow it.

## What this is
- A one-page website for **Affordable Appliance Repair**, a one-person appliance repair business in Winston-Salem, NC, owned and run by **Rod Coty**.
- It was built as a Christmas 2026 gift by Rod's son, who owns this repo. He is not a web developer: explain things in plain terms, give click-by-click steps for anything he has to do himself, and recommend one option rather than listing many.
- Live site: https://h2coty.github.io/affordable-appliance-repair/ (GitHub Pages, deploys from `main` / root about a minute after each push. Browsers may cache it for up to 10 minutes, so tell him to use Ctrl+F5 or a private tab if he still sees the old version.)

## Versions
Both designs are in `main` so they can be compared side by side:
- **v1**, the first design, is the main site: files in the repo root, at https://h2coty.github.io/affordable-appliance-repair/. Also saved as the git tag `v1`.
- **v2**, the redesign built around Rod's real van, is in the `v2/` folder, at https://h2coty.github.io/affordable-appliance-repair/v2/. **Edit v2 there.** The old `v2` branch was only used to build it.
- To make v2 the main site: move the files in `v2/` over the ones in the root, remove the `noindex` line from `index.html`, take `v2/` out of its `og:` addresses, and bump `?v=`. Ask first.
- Business facts (hours, phone, reviews) are in both versions. Change both.

## Files
This list describes v2 (paths inside `v2/`). v1 has its own `index.html`, `styles.css`, and `main.js` in the root.
- `index.html`: all page content, plus two small scripts: the sky (in `<head>`) and "Open now" (at the bottom).
- `styles.css`: all styling. Colors are CSS variables at the top. The sky colors for dawn, day, dusk, and night are right below them.
- `main.js`: menu highlight, "What's acting up?" appliances, the map and driving van, the ZIP/town checker, the phone call bar. The town list, ZIP list, and coverage outline are data at the top.
- `routes.js`: saved road routes between every pair of towns (from the public OSRM service, OpenStreetMap data). **Keys use each town's position in the `TOWNS` list, so do not reorder that list. Adding or moving a town means making new routes;** without one, the van drives a straight line.
- `rod-coty.vcf`: the contact card behind "Save Rod's number" (phone, hours, website, photo).
- `images/van-cut.webp`, `wheel-front.webp`, `wheel-rear.webp`: Rod's van cut out of `van.jpg`, with separate hubcaps so they can turn. `images/van.jpg` in the root is the original. Recreating the van lettering as a logo was tried twice and rejected, so keep the original logo.
- `images/logo.jpg`: Rod's logo (small, 430px wide; ask for a larger version if one turns up). `images/rod.jpg`: his headshot (180x180, only good at small sizes).

## Business facts (verified, do not change without being told)
- Phone: (336) 345-6125 (`tel:+13363456125`).
- Hours: Mon to Fri 8:30 AM to 5:30 PM, Sat 8:30 AM to 11:00 AM, Sun closed. The hours appear in several places ("When to call" card, hero status line, footer, `rod-coty.vcf`, the schema.org block in `<head>`, and the `hours` object in the open-now script in `index.html`). Update every one when they change.
- In business since 2019. Tagline from the logo: "Quality Work at Reasonable Rates."
- Rod's own words, used on the site: "Don't buy a new appliance unless absolutely necessary."
- Services: refrigerators and freezers, washers, dryers, dishwashers, ovens/ranges/cooktops, garbage disposals. No microwaves.
- Brands: Samsung, LG, GE, Whirlpool, Maytag, KitchenAid, Frigidaire, Bosch, Kenmore, "and almost every brand."
- Yelp: https://www.yelp.com/biz/affordable-appliance-repair-winston-salem-2 (Yelp blocks automated fetching. Ask for screenshots instead.)
- The reviews on the page are real Yelp reviews, quoted and lightly trimmed. Never invent reviews, ratings, review counts, licenses, warranties, or prices. If a fact isn't known, ask, or leave a placeholder.

## Design decisions
- Modern, simple, and straightforward. The main goal is getting a visitor to **tap to call**. There is no contact form and no online booking, on purpose.
- The look comes from the van: bold slanted Archivo headings and a black panel with a bright green phone number for calls. Call buttons that are not the number itself say "Call Now." The header background is the mint `#e4f7e3`, which matches the logo JPG's background so the logo doesn't sit in a visible box.
- On phones a black "Tap to call Rod" bar appears at the bottom once the main call button scrolls away.
- The hero sky follows real Winston-Salem sunrise and sunset times. Preview one with `?sky=dawn`, `day`, `dusk`, or `night`. He said no to seasonal scenery.
- Tapping the van honks its horn, flashes the lights, and bounces it. The sound is generated in `main.js`.
- He wants a real street map, not a drawn one.
- Animations respect `prefers-reduced-motion`.
- **Service area map:** Leaflet 1.9.4 with **OpenStreetMap** tiles. The outline is traced from Rod's Yelp service-area map and labeled "approximate." Do not switch to CARTO tiles, which now need an API key. OSM tiles do not load from `file://`, so preview through a local server (see below). Keep the OSM credit line on the map; their usage policy requires it.
- The ZIP checker never says a flat "no." Anything outside the list gets "may be just outside our usual area, but give Rod a call."

## Conventions
- US English. No em dashes anywhere (use commas, colons, parentheses, or separate sentences).
- Placeholders that need real info get `class="todo"`, which shows a yellow dashed outline. Remove the class once the real content is in. (None remain right now.)
- No author names in code comments, file headers, or commit messages.

## Workflow
1. Make the change.
2. Preview: run `python -m http.server 8765 --bind 127.0.0.1` in this folder and open http://127.0.0.1:8765/. Check both a desktop and a phone-width view. Stop the server when you're done.
3. Show him what changed, and **ask before pushing**. A push goes live on the public site.
4. Commit with a short plain message and push to `main`.
   - **Before every push that changes `styles.css` or `main.js`, bump the `?v=` number** on their links in `index.html` (for example `styles.css?v=2` to `?v=3`). GitHub Pages lets browsers cache files for 10 minutes. Without the bump, a visitor can get the new page with the old stylesheet, which breaks the layout (oversized images and icons).

**Git identity:** commits must use `H2Coty <H2Coty@users.noreply.github.com>`, set in this repo's local git config. Never use a work email: the repo is public.
- On the laptop, the remote URL includes `H2Coty@` because Windows Credential Manager also stores a different (work) GitHub account. A plain URL fails with a 403.

## Ideas backlog (proposed, not built yet)
Ranked by likely business impact:
1. Tappable symptoms under each appliance that write a short line to say on the call.
2. Simple privacy-friendly call-tap and visit counter (no cookie banner), so Rod can see results.
3. "Text Rod a photo" button (an `sms:` link with a message already started). **Confirm first that Rod takes texts on that number.**
4. "Repair or replace?" calculator built on Rod's philosophy. Rod must approve the rules of thumb (lifespans, cost thresholds).
5. "Before you call" quick checks by appliance and symptom.
6. Model and serial tag finder (where the tag is on each appliance).

Off-site, planned with Rod after Christmas: claim his Google Business Profile, leave-behind cards with a QR code to his Google review page, and a custom domain (about $12 a year), pointed at GitHub Pages.

## Icons and link preview
- `images/favicon.svg` is the tab icon (dark green "A" on the logo's light green, matching the logo). `images/apple-touch-icon.png` (180x180) is the phone home-screen version.
- `images/share-card.png` (1200x630) is the preview card shown when the link is texted or shared. The `og:` tags in `<head>` point to it by full URL. **Update those URLs if the site moves to a custom domain.**
- To regenerate: edit `images/source/og-card.html` or `icon.html`, then screenshot with headless Edge (`--window-size=1200,630` for the card). Headless Edge won't make a window narrower than about 500px, so render the icon at 512x512 and scale it down.
- v2 has its own preview card, `v2/images/share-card.png`, made from `images/source/og-card-v2.html`. Its `og:` tags point to the `/v2/` address.
