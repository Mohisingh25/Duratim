# Duratim Performance Ply — website

A fast, static website for Duratim: company story, technology, six product pages,
warranty check + registration (with QR scanning) and an enquiry form, in a day (light)
and a night (dark) view. No framework, no database, no build tools to install.

```
duratim-website/
├── site/        ← the finished website. Upload the CONTENTS of this folder to your hosting.
├── source/      ← where you edit. Run `node build.mjs` here to regenerate /site.
├── test-qr/     ← two sample QR codes for trying the scanner
└── README.md
```

## 1. Look at it

Double-click `site/index.html`. Everything works from the file, except the camera
scanner in some browsers. For a proper preview (camera included):

```bash
cd site
python3 -m http.server 8080      # or: npx serve .
# open http://localhost:8080
```

## 2. Change details

| To change | Edit | Then |
|---|---|---|
| Phone, WhatsApp, email, hours, social links, domain | `source/site.config.mjs` | `node build.mjs` |
| Which view visitors see first (day, night, or match their device) | `defaultTheme` in `source/site.config.mjs` | `node build.mjs` |
| Rooms and grades in "Where will you use it?" | `spaces` in `source/content.mjs` | `node build.mjs` |
| Product, technology and warranty copy | `source/content.mjs` | `node build.mjs` |
| Page layout and wording | `source/templates/pages.mjs`, `layout.mjs` | `node build.mjs` |
| Colours, type, spacing, animation | `source/styles/main.css` | `node build.mjs` |
| Behaviour (menu, hero animation, forms, warranty) | `source/scripts/*.js` | `node build.mjs` |
| Photos, logos, fonts | `site/assets/…` directly (keep the same file names) | nothing |

```bash
cd source
node build.mjs
```

Needs Node 18 or newer. Don't edit the `.html` files in `/site` by hand; the next build overwrites them.

Contact details left empty in `site.config.mjs` are simply not shown on the site.

### Day and night view

The sun/moon button in the header switches between the two. A first-time visitor gets the view
that matches their phone or computer; their choice is then remembered in that browser.
The red technology band, the product page headers, the photo banners and the footer stay dark in
both views, because the product marks and warranty seals are drawn for a dark background.
All colours for both views are in the first 120 lines of `source/styles/main.css`.

### Photos

Every photo on the site comes from the Duratim brochure: the plant, the plantation and the
interiors. They are stored ready-sized in `site/assets/img/photos/` as
`name-width.avif`, `.webp` and one `.jpg` fallback (the list is in `source/images.json`).

- To swap a photo, export the new one at the same widths and formats with the same file names
  (squoosh.app does this), or hand the photo to Claude and ask for it to be prepared.
- Don't use pictures saved from Google Images: they belong to someone else. Use Duratim's own
  factory and product shots, or free-licence stock (Unsplash, Pexels) for general interiors only.

### Interactive parts

- **Calibration slider** (home): drag it to press the uneven sheet flat.
- **Where will you use it?** (home): pick a room to see its photo and the grades made for it.
- **Seven technologies** (home): each one opens to its full explanation.
- **Product cards and rows**: lift, zoom and highlight on hover; hero photos lean towards the pointer.
All of them work with the keyboard, and the page still reads in full with JavaScript turned off.

## 3. The site is in preview mode until you connect it

Nothing is connected to a server yet, so two pages show a yellow **Preview mode** notice:

- **Enquiry form** (`contact.html`): validates and shows the success state, but sends nothing.
- **Warranty** (`warranty.html`): checks against six sample codes in `source/content.mjs`.
  Registrations are saved only in that browser.

The notices disappear automatically once the settings below are filled in.

### Enquiry form — pick one

In `source/site.config.mjs`:

1. **`enquiryEndpoint`** — any URL that accepts a JSON `POST`. Works with your own
   PHP/Laravel/Node route, a Google Apps Script web app, or a form service.
   The body looks like this; reply with any `2xx` status:

   ```json
   { "name": "…", "phone": "…", "email": "…", "city": "…", "role": "…",
     "product": "…", "message": "…", "source": "website-enquiry",
     "page": "https://…/contact.html", "sentAt": "2026-12-15T06:30:00.000Z" }
   ```
   `enquiryFields` adds fixed extra fields to that body (some services need an access key).
2. **`whatsapp`** — with no endpoint, the enquiry opens in WhatsApp, pre-written, to this number.
3. **`email`** — with neither of the above, it opens in the visitor's mail app.

### Warranty — one endpoint, two calls

Set `warrantyEndpoint`. The page then stops loading the sample data and calls:

**Check** — `GET {warrantyEndpoint}?code=DTDP9C6R1H7N` (letters and digits only, upper case)

```json
{ "found": true, "product": "dura-pro", "batch": "DP-2610-108", "manufactured": "2026-10",
  "status": "unregistered" }
```
```json
{ "found": true, "product": "magnum", "batch": "MG-2611-014", "manufactured": "2026-11",
  "status": "registered",
  "registration": { "name": "R. S.", "city": "Ludhiana", "dealer": "…", "purchaseDate": "2026-11-28" } }
```
```json
{ "found": false }
```
`product` is one of `magnum`, `dura-pro-fr`, `dura-pro`, `elite`, `select-pro`, `select`.
The page shows only initials of `registration.name`, but return as little personal data as you can.

**Register** — `POST {warrantyEndpoint}` with JSON

```json
{ "code": "DTDP9C6R1H7N", "name": "…", "phone": "…", "email": "…", "city": "…",
  "dealer": "…", "purchaseDate": "2026-12-01", "invoice": "…", "source": "website-warranty" }
```
Reply `{ "ok": true, "registration": { "name": "…", "city": "…", "dealer": "…", "purchaseDate": "…" } }`.

If the endpoint is on another domain, it must send CORS headers for the website's origin.
Rate-limit the check so codes can't be guessed in bulk.

### QR codes on the product

Print a QR code that holds this link, with the code in readable text beside it:

```
https://www.duratimply.com/warranty.html?code=YOUR-CODE
```

- Scanned with a phone's own camera, it opens the warranty page and checks the code immediately.
- The **Scan the QR code** button on the page reads the same QR through the browser.
- A code can be any 6 or more letters and digits. Hyphens and spaces are ignored.
- Camera scanning needs the site on **https** (or `localhost`).

Try the scanner with the images in `test-qr/` (show one on another screen).

## 4. Go live

1. Fill in `source/site.config.mjs`, run `node build.mjs`.
2. Upload everything inside `/site` (including the hidden `.htaccess`) to the web root, e.g. `public_html`.
3. Turn on the SSL certificate, then un-comment the three redirect lines in `.htaccess`.
4. Submit `https://www.duratimply.com/sitemap.xml` in Google Search Console.

`.htaccess` (Apache/cPanel) and `_headers` (Netlify, Cloudflare Pages) set compression,
caching and security headers. Any static host works.

### Before launch

- [ ] Phone, WhatsApp, email and pin code in `site.config.mjs`
- [ ] Enquiry form connected and tested
- [ ] Warranty endpoint connected; sample codes no longer in use
- [ ] Warranty terms and conditions added (the site says "subject to Duratim's warranty terms" but has no terms page)
- [ ] Privacy policy page added (both forms collect personal details)
- [ ] Copy points below confirmed with Duratim

### Copy points to confirm with Duratim

The site follows the brochure. A few things in the brochure disagree with each other:

- **Emission class on Magnum** — the text says E0, the key-feature icon says "Pure E1". The site shows both as printed.
- **"FiroGuard" / "FireGuard"** — both spellings appear. The site uses FiroGuard everywhere.
- **"Duartim"** — typo in the QuadPro Cycle paragraph of the brochure (page 8). Fixed on the site.
- **"For years, Duratim has set the standard…"** — left off the site, since the brand was founded in 2022.
- **"Both side calibrated"** — written as "Both sides calibrated" on the site.

## 5. How it's built for speed

- Plain HTML, one stylesheet, about 20 KB of script on most pages. No jQuery, no framework, no auto-playing sliders, no popups.
- The home page headline is text, so it paints first; the hero photo is preloaded in its smallest fitting size.
- Fonts (Jost, Saira) are self-hosted variable files, preloaded, with size-matched fallbacks to prevent layout shift.
- Photos are AVIF with WebP and JPEG fallbacks, in several widths, lazy-loaded with fixed dimensions.
- Logos, product marks, seals and icons are vectors taken straight from the brochure PDF.
- The QR decoder (130 KB) loads only when someone presses **Scan** on a phone without a built-in one.
- Animations use transform, opacity and clip only, and switch off for visitors who ask for reduced motion.
- Pages pre-render on hover in Chrome and cross-fade between each other (View Transitions).

Lighthouse (mobile profile, tested locally): 98 to 100 performance, 100 accessibility, 100 best practices
and 100 SEO on the home, products, product, contact and warranty pages. Re-run it on the live domain, since hosting
affects the result.

## Licences

Fonts: Jost and Saira, SIL Open Font License 1.1. QR decoding: jsQR, Apache-2.0.
See `site/assets/LICENSES.txt`. Photos, logos and copy come from the Duratim brochure.
