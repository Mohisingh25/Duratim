# Duratim Performance Ply — website

A fast, static website for Duratim: company story, technology, six product pages,
warranty registration (with invoice upload) and an enquiry form, in a day (light)
and a night (dark) view. No framework, no database, no build tools to install.

```
duratim-website/
├── site/        ← the finished website. Upload the CONTENTS of this folder to your hosting.
├── source/      ← where you edit. Run `node build.mjs` here to regenerate /site.
└── README.md
```

## 1. Look at it

Double-click `site/index.html`. Everything works from the file. For a proper preview:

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

- **Banner** (home): three real photos with one short message each. It changes by itself; swipe, use the arrows or the bars.
- **Calibration slider** (home): drag it to press the uneven sheet flat.
- **Technology dial** (home): the seven technologies on a ring. It plays through them; tap a symbol, swipe or use the arrows.
- **Grade showcase** (home): one large card per grade. Swipe, use the arrows or the name buttons.
- **Standards and marks** (home, About): equal tiles cut from the brochure's own mark strip, stamped in on scroll; tap one to stamp it again.
- **Figures** count up once when they come into view; headings, the dial, the proof bars and the
  warranty seals animate in as you scroll, and a thin bar at the top shows how far you have read.
- **Enquiry popup** (every page) and the **phone action bar** ("Enquire now", "Register warranty").
All of them work with the keyboard, respect "reduce motion", and the page still reads in full with JavaScript turned off.

### Home page, section by section

1. Photo banner
2. Headline, one line of text, the calibration slider
3. Seven technologies (dial)
4. Grade showcase, with "Compare all grades" and "Download brochure"
5. The QuadPro process
6. About: plant photo, one line of story, the three-point promise
7. What stands behind every sheet: guarantees, tests, standards and marks
8. Testimonials (only when you add real ones, see below)
9. Register your warranty / Send an enquiry

The banner slides are in `banner` in `source/content.mjs` (photo, title, one line, button).

### Image manager (admin page)

Open `/admin/` on the live site (for example `https://www.duratimply.com/admin/`). It lists
every photo on the site with the size to upload, lets you replace any of them, and saves straight to
this GitHub repository. The site then rebuilds by itself in about a minute.

| Where | Upload size (px) |
| --- | --- |
| Home banner, computer (3 slides) | 2400 × 1100 |
| Home banner, phone (3 slides) | 1080 × 1600 |
| Product photos (6) | 1200 × 1920 |
| The plant | 1600 × 1200 |
| Interior on the About page | 1200 × 1920 |
| Plantation | 1600 × 1280 |
| Dark background behind "Register your warranty" | 1600 × 941 |
| Picture shown when a link is shared | 1200 × 630 |

A larger image in the same shape is fine. The page cuts and resizes it in the browser (drag the preview
to choose what stays in the frame), makes the sizes each screen needs, and never enlarges a small image.
JPG, PNG or WebP. For each photo you can also edit the short description that screen readers and Google use.

**Password.** On Cloudflare, `/admin/` asks for a password before the page is sent (`worker/index.js`).
Set or change it in Workers & Pages > duratim > Settings > Variables and secrets, as a **secret** called
`ADMIN_PASSWORD` (12 characters or more). It is never stored in this repository. Changing it signs
everyone out. A sign-in lasts 12 hours. The GitHub Pages copy of the site has no admin page.

**GitHub token.** After the password, the page asks for a GitHub access token. Create a fine-grained token limited to this
one repository with **Contents: Read and write** (the page has the steps). The token is kept only in
that browser, is sent only to GitHub, and is never stored in these files. Treat it like a password and
give it an expiry date. The page can do nothing without a token.

**Not changed from the admin page:** the logo, product wordmarks, warranty seals, certification marks
and icons (vector artwork in `source/inline-svg/` and `site/assets/img/brand/`), the page texture, and
the brochure PDF (`site/assets/docs/duratim-brochure.pdf`).

**How it works.** The slots are listed in `source/photo-slots.json`; sizes and descriptions of the
current photos are in `source/images.json`. The admin page writes the new files to
`site/assets/img/photos/`, updates `images.json` and removes the old sizes, all in one commit.
Photos replaced this way are WebP with a JPEG fallback (browsers cannot make AVIF).

### Testimonials

The section is built but stays hidden until it has real content. Open `source/content.mjs`, find
`export const testimonials = [];` and add entries in the shape shown in the comment above it, then
rebuild. Use real feedback only, with the person's permission. Do not publish invented reviews.

### Brochure download (after the enquiry form)

"Download brochure" opens the enquiry form first. When the visitor has filled it in, the enquiry is
sent like any other (marked "Wants: Brochure download") and the PDF downloads. The same visitor is not
asked again on that device. The file is `site/assets/docs/duratim-brochure.pdf` (a 2.4 MB screen copy);
replace it to update the brochure, or set `brochure: ""` in `site.config.mjs` to remove the buttons.

Good to know: this is a gate on the buttons, not a lock on the file. Someone who has the direct link
to the PDF can still open it. A real lock needs a server that hands the file out after the form.

### Enquiry popup and direct contact buttons

The popup and the Contact page share one form (`enquiryFields` in `source/templates/blocks.mjs`).
"Talk to us on WhatsApp" and "Call" buttons appear under both forms as soon as `whatsapp` and
`phone` are filled in `site.config.mjs`. Until then they are simply not shown.

### Privacy notice

`privacy.html` describes what the two forms collect, in plain words, based on how this site works.
Have it checked by whoever advises Duratim on legal matters before launch.

## 3. Where the forms go

Both forms save to a Google Sheet through a Google Apps Script web app. Its address is in
`enquiryEndpoint` and `warrantyEndpoint` in `source/site.config.mjs`. If those are emptied, the forms
show a yellow **Preview mode** notice and send nothing.

### Connect the Google Sheet (both forms)

1. Open the Google Sheet that should receive the data, then **Extensions > Apps Script**.
2. Delete what is there, paste all of `source/google-sheet/Code.gs`, and save.
3. Choose `setup` in the toolbar and press **Run**. Allow access. It makes the two tabs
   (Enquiries, Warranty registrations) and a Drive folder, "Duratim warranty invoices".
4. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**.
5. Put the address (it ends in `/exec`) in `enquiryEndpoint` and `warrantyEndpoint` in `source/site.config.mjs` and commit.

The Sheet and invoices belong to the Google account that does this and stay private to it. "Anyone"
only lets visitors submit; it does not let them read the Sheet. The web app address is visible in the
site's code, so junk entries are possible. If you add columns, add them on the right.

The two sections below are only for using another service instead.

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

### Warranty registration — one endpoint

The warranty page is a registration form: the customer fills in their details, picks the product and
uploads the invoice. Set `warrantyEndpoint` in `site.config.mjs` to a URL that accepts a
`multipart/form-data` POST and answers with any 2xx status. Fields sent:

`name`, `phone`, `whatsapp`, `email`, `company`, `city`, `state`, `pincode`, `product`, `grade`,
`invoiceNo`, `invoice` (the file: photo or PDF, up to
5 MB), `consent`, `source`, `sentAt`.

Required on the page: name, mobile, city, state, PIN code, product, invoice file
and the consent box. Until an endpoint is set, the page says "Preview mode" and sends nothing.
Because a file is attached, WhatsApp or email links cannot carry a registration; it needs a form
service or your own server.

### QR codes on samples and printed material

Point a QR code at `https://YOUR-SITE/warranty.html` to open the registration form directly.

## 4. Go live

1. Fill in `source/site.config.mjs`, run `node build.mjs`.
2. Upload everything inside `/site` (including the hidden `.htaccess`) to the web root, e.g. `public_html`.
3. Turn on the SSL certificate, then un-comment the three redirect lines in `.htaccess`.
4. Submit `https://www.duratimply.com/sitemap.xml` in Google Search Console.

`.htaccess` (Apache/cPanel) and `_headers` (Netlify, Cloudflare Pages) set compression,
caching and security headers. Any static host works.

### Cloudflare Workers (connected to this repository)

In Workers & Pages > duratim > Settings > Builds, the **Build command** must be `node source/build.mjs`
and the deploy command `npx wrangler deploy`. Without the build command Cloudflare publishes the old
files in `/site` and changes made in `/source` don't appear. Every commit to `main` starts a new build.

### Go live on GitHub Pages (free)

The folder is ready for it: `.github/workflows/main.yml` publishes `/site` on every push.

1. On github.com, create a new **public** repository called `duratim-website`. Leave it empty (no README).
2. In Terminal:
   ```bash
   cd ~/Documents/duratim-website
   git init -b main
   git add .
   git commit -m "Duratim website"
   git remote add origin https://github.com/YOUR-USERNAME/duratim-website.git
   git push -u origin main
   ```
3. In the repository: **Settings → Pages → Source → GitHub Actions**.
4. **Actions** tab → "Deploy website to GitHub Pages" → **Run workflow**. After about a minute the site is at
   `https://YOUR-USERNAME.github.io/duratim-website/`.
5. Nothing else to set: the workflow tells the build the address the site is published at, so sharing
   previews, the sitemap and the "page not found" page are correct on GitHub Pages by themselves.

To use **www.duratimply.com**: Settings → Pages → Custom domain → `www.duratimply.com`. At the domain
registrar add a `CNAME` record `www` → `YOUR-USERNAME.github.io`, and for the bare domain four `A` records:
`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`. When GitHub shows the domain as
verified, tick **Enforce HTTPS**. The next deploy picks the new address up by itself.

Good to know: free GitHub accounts can only publish Pages from a public repository, so the code is visible.
GitHub Pages serves files only; the enquiry form and warranty check still need the endpoints in section 3.
Every later change is: edit, `node build.mjs`, `git add . && git commit -m "…" && git push`.

### Before launch

- [ ] Phone, WhatsApp, email and pin code in `site.config.mjs`
- [ ] Enquiry form connected and tested
- [ ] Warranty endpoint connected and tested with a real invoice upload
- [ ] Warranty terms and conditions added (the site says "subject to Duratim's warranty terms" but has no terms page)
- [ ] Privacy notice (`privacy.html`) reviewed
- [ ] Real testimonials added, or the section left hidden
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
- Everything that moves uses transform or opacity, so the browser can run it off the main thread
  (Lighthouse flags no non-composited animations). The header is solid, not blurred, because a blurred
  header has to re-blur whatever moves under it on every frame.
- The banner timer, its slow zoom and the dial's motion stop while they are off screen.
- Animations switch off for visitors who ask for reduced motion.
- Pages pre-render on hover in Chrome and cross-fade between each other (View Transitions).

Lighthouse (mobile profile, tested locally): 98 to 100 performance, 100 accessibility, 100 best practices
and 100 SEO on the home, products, product, contact and warranty pages. Re-run it on the live domain, since hosting
affects the result.

## Licences

Fonts: Jost and Saira, SIL Open Font License 1.1.
See `site/assets/LICENSES.txt`. Photos, logos and copy come from the Duratim brochure.
