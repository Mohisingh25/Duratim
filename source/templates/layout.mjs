// Page shell: <head>, header, footer. Every page goes through layout().
import { h, inlineSvg, svgImg, telHref, picture, SUN, MOON } from "./helpers.mjs";
import { standards } from "../content.mjs";
import { enquiryDialog, quickbar, enquireAttrs, brochureLink } from "./blocks.mjs";

const NAV = [
  ["about.html", "About"],
  ["technology.html", "Technology"],
  ["products.html", "Products"],
  ["warranty.html", "Warranty"],
  ["contact.html", "Contact"],
];

export function layout(site, page, ver) {
  const url = site.baseUrl.replace(/\/$/, "") + "/" + (page.file === "index.html" ? "" : page.file.replace(/\.html$/, ""));
  const ogImage = site.baseUrl.replace(/\/$/, "") + "/assets/img/brand/og.jpg";
  const title = page.file === "index.html" ? page.title : `${page.title} | ${site.brandShort}`;
  const ld = (page.jsonLd || []).map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n");
  const active = page.nav || page.file;
  const theme = ["light", "dark"].includes(site.defaultTheme) ? site.defaultTheme : "auto";

  return `<!doctype html>
<html lang="en-IN" class="no-js">
<head>
<meta charset="utf-8">
${page.base ? `<base href="${page.base}">\n` : ""}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(title)}</title>
<meta name="description" content="${h(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${h(url)}">`}
<meta name="theme-color" content="#2f2b28">
<meta name="color-scheme" content="dark light">
<script>(function(){var d=document.documentElement,t=null,f="${theme}";try{t=localStorage.getItem("duratim-theme")}catch(e){}if(t!=="light"&&t!=="dark"){t=f==="auto"?(window.matchMedia&&matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):f}d.setAttribute("data-theme",t);d.className="js";addEventListener("load",function(){if(!window.DT_READY)d.className="no-js"})})()</script>
<link rel="preload" href="assets/fonts/jost-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/saira-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/main.css?v=${ver.css}">${page.preload ? "\n" + page.preload : ""}
<link rel="icon" href="favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="assets/img/brand/icon-192.png" type="image/png" sizes="192x192">
<link rel="icon" href="assets/img/brand/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/brand/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${h(site.brandLong)}">
<meta property="og:title" content="${h(title)}">
<meta property="og:description" content="${h(page.description)}">
<meta property="og:url" content="${h(url)}">
<meta property="og:image" content="${h(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
${ld}
<script type="speculationrules">{"prerender":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap site-header__in">
    <a class="logo" href="index.html" aria-label="${h(site.brandLong)}, home">${inlineSvg("logo.svg")}</a>
    <div class="header-actions">
      <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch between day and night view" title="Day / night view">${SUN}${MOON}</button>
      <a class="btn btn--line btn--small header-quick" href="warranty.html">Warranty</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav" aria-label="Open menu"><span class="nav-toggle__bars"></span></button>
    </div>
    <nav class="nav" id="nav" aria-label="Main">
      <ul class="nav__list">
        ${NAV.map(([href, label]) => `<li><a class="nav__link" href="${href}"${active === href ? ' aria-current="page"' : ""}>${label}</a></li>`).join("\n        ")}
        <li class="nav__cta"><a class="btn btn--primary btn--small" ${enquireAttrs("")}>Enquire now</a></li>
      </ul>
    </nav>
  </div>
</header>
<main id="main">
${page.body}
</main>
${footer(site)}
${page.noDialog ? "" : enquiryDialog(site)}
${page.noQuickbar ? "" : quickbar()}
<script src="assets/js/config.js?v=${ver.config}" defer></script>
<script src="assets/js/main.js?v=${ver.main}" defer></script>
<script src="assets/js/forms.js?v=${ver["forms.js"]}" defer></script>
${(page.scripts || []).map((s) => `<script src="assets/js/${s}?v=${ver[s] || ver.main}" defer></script>`).join("\n")}
</body>
</html>
`;
}

function footer(site) {
  const a = site.address;
  const contact = [
    site.phone ? `<a href="${telHref(site.phone)}">${h(site.phone)}</a>` : "",
    site.email ? `<a href="mailto:${h(site.email)}">${h(site.email)}</a>` : "",
  ].filter(Boolean);
  const social = Object.entries(site.social || {}).filter(([, v]) => v);
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="site-footer__top">
      <div>
        ${svgImg("brand/duratim-logo.svg", site.brandLong, { cls: "site-footer__logo" })}
        <p>${h(site.tagline)}. Every sheet calibrated on both sides.</p>
      </div>
      <nav aria-label="Company">
        <h2>Company</h2>
        <ul role="list">
          <li><a href="about.html">About Duratim</a></li>
          <li><a href="technology.html">Technology</a></li>
          <li><a href="products.html">Products</a></li>
        </ul>
      </nav>
      <nav aria-label="Support">
        <h2>Support</h2>
        <ul role="list">
          <li><a href="warranty.html">Register your warranty</a></li>
          <li><a ${enquireAttrs("")}>Send an enquiry</a></li>
          ${site.brochure ? `<li>${brochureLink(site, "")}</li>` : ""}
          <li><a href="privacy.html">Privacy notice</a></li>
          ${social.map(([k, v]) => `<li><a href="${h(v)}" rel="noopener">${k.charAt(0).toUpperCase() + k.slice(1)}</a></li>`).join("\n          ")}
        </ul>
      </nav>
      <div class="site-footer__mfg">
        <h2>Manufactured by</h2>
        ${svgImg("brand/talwar-plywood-industries.svg", site.manufacturer)}
        <address>${h(a.line1)}<br>${h(a.city)}, ${h(a.state)}${a.postalCode ? " " + h(a.postalCode) : ""}, ${h(a.country)}</address>
        ${contact.length ? `<ul role="list" style="margin-top:.75rem">${contact.map((c) => `<li>${c}</li>`).join("")}</ul>` : ""}
      </div>
    </div>
    <div class="site-footer__base">
      <p>© ${new Date().getFullYear()} ${h(site.brand)}. Manufactured by ${h(site.manufacturer)}.</p>
      <ul class="site-footer__std" role="list" aria-label="Standards and marks">
        ${standards.map((s) => `<li>${h(s.code)}</li>`).join("")}
      </ul>
    </div>
  </div>
</footer>`;
}

/** Dark banner used at the top of inner pages (the brochure's ring-texture divider). */
export function pageHead({ crumbs, title, lede, bg = "rings-dark" }) {
  return `<section class="page-head">
  <div class="page-head__bg" aria-hidden="true">${picture(bg, { sizes: "100vw", lazy: false, alt: "" })}</div>
  <div class="wrap">
    <nav aria-label="Breadcrumb"><ol class="crumbs" role="list">
      ${crumbs.map(([href, label]) => (href ? `<li><a href="${href}">${h(label)}</a></li>` : `<li aria-current="page">${h(label)}</li>`)).join("")}
    </ol></nav>
    <h1 class="h-display">${title}</h1>
    ${lede ? `<p class="lede">${lede}</p>` : ""}
  </div>
</section>`;
}

/** Red call-to-action strip at the foot of inner pages. */
export function band(title, text, href, label, attrs = "") {
  return `<section class="section section--tight">
  <div class="wrap">
    <div class="band">
      <div><h2 class="h-section">${title}</h2><p>${text}</p></div>
      <a class="btn btn--white" href="${href}"${attrs ? " " + attrs : ""}>${label}</a>
    </div>
  </div>
</section>`;
}
