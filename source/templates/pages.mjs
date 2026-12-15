// Page bodies. Each function returns { file, title, description, body, ... } for layout().
import { h, icon, inlineSvg, svgImg, picture, wordmark, wordmarkIsTall, preloadPhoto, ARROW, QR, TICK, telHref, mapsHref } from "./helpers.mjs";
import { pageHead, band } from "./layout.mjs";
import { technologies, products, process, standards, featureLabel, sampleWarranties, spaces } from "../content.mjs";

const HALF = "(min-width: 54rem) 50vw, 100vw";
const HERO_SIZES = "(min-width: 54rem) 40vw, 100vw";
const tech = Object.fromEntries(technologies.map((t) => [t.id, t]));
const byId = Object.fromEntries(products.map((p) => [p.id, p]));

/* ---------- shared blocks ---------- */

function processBlock(headingId = "process-h") {
  return `<section class="section" aria-labelledby="${headingId}">
  <div class="wrap">
    <div class="head">
      <h2 class="h-section" id="${headingId}">Pressed four times. Calibrated in between.</h2>
      <p>Every sheet passes through the QuadPro Cycle: two cold presses and two hot presses, with TrueCal calibration at the centre of the line.</p>
    </div>
    <ol class="process" role="list" data-reveal>
      ${process
        .map(
          (s, i) => `<li class="process__step${s.key ? " process__step--key" : ""}" style="--i:${i}"><div><h3 class="process__title">${h(s.title)}</h3>${s.note ? `<p class="process__note">${h(s.note)}</p>` : ""}</div></li>`
        )
        .join("\n      ")}
    </ol>
  </div>
</section>`;
}

function rangeBlock() {
  return `<ul class="range" role="list">
      ${products
        .map((p) => {
          const tall = wordmarkIsTall(p.id);
          return `<li><a class="range__row" href="${p.id}.html">
        <span class="range__mark${tall ? " range__mark--tall" : ""}">${wordmark(p.id, p.name)}</span>
        <span class="range__grade">${h(p.line)}</span>
        <span class="range__term">${h(p.warranty)}<small>warranty</small></span>
        <span class="range__back">${p.moneyBack ? `<b>${h(p.moneyBack)}</b> money-back guarantee` : ""}</span>
        ${ARROW}
      </a></li>`;
        })
        .join("\n      ")}
    </ul>`;
}

function actionsBlock() {
  return `<section class="actions" aria-label="Warranty and enquiries">
  <div class="action action--dark">
    ${picture("rings-dark", { sizes: HALF, alt: "" })}
    <span class="action__scan">${QR}</span>
    <h2 class="h-section">Check your warranty</h2>
    <p>Scan the QR code on your Duratim sheet, or type the code, to confirm it is genuine and register your warranty.</p>
    <a class="btn btn--white" href="warranty.html">Check your warranty</a>
  </div>
  <div class="action action--red">
    <h2 class="h-section">Send an enquiry</h2>
    <p>Homeowner, architect, contractor or dealer: tell us what you’re building and our team will get back to you.</p>
    <a class="btn btn--white" href="contact.html#enquiry">Send an enquiry</a>
  </div>
</section>`;
}

function gradeLink(id) {
  const p = byId[id];
  return `<li><a class="grade" href="${p.id}.html">
            <span class="grade__mark${wordmarkIsTall(p.id) ? " grade__mark--tall" : ""}">${wordmark(p.id, p.name)}</span>
            <span class="grade__line">${h(p.line)}</span>
            <span class="grade__term">${h(p.warranty)}</span>
            ${ARROW}
          </a></li>`;
}

/** Pick a room, see its photo and the grades made for it. Works as plain stacked sections without JavaScript. */
function finderBlock() {
  return `<section class="section finder" aria-labelledby="finder-h" data-finder>
  <div class="wrap">
    <div class="head">
      <h2 class="h-section" id="finder-h">Where will you use it?</h2>
      <p>Pick a space to see the grades made for it.</p>
    </div>
    <div class="finder__tabs" role="tablist" aria-labelledby="finder-h">
      ${spaces.map((s, i) => `<button class="finder__tab" type="button" role="tab" id="finder-tab-${s.id}" aria-controls="finder-panel-${s.id}" aria-selected="${i === 0}">${h(s.label)}</button>`).join("\n      ")}
    </div>
    ${spaces
      .map(
        (s) => `<div class="finder__panel" role="tabpanel" id="finder-panel-${s.id}" aria-labelledby="finder-tab-${s.id}">
      <div class="finder__photo">${picture(s.photo, { sizes: "(min-width: 54rem) 36rem, 92vw" })}</div>
      <div class="finder__body">
        <h3 class="finder__title">${h(s.label)}</h3>
        <p>${h(s.text)}</p>
        <ul class="grades" role="list">
          ${s.grades.map(gradeLink).join("\n          ")}
        </ul>
      </div>
    </div>`
      )
      .join("\n    ")}
  </div>
</section>`;
}

/** Products page: one photo card per grade. */
function cardsBlock() {
  return `<ul class="pcards" role="list">
      ${products
        .map(
          (p) => `<li><a class="pcard" href="${p.id}.html">
        <span class="pcard__photo">${picture(p.photo, { sizes: "(min-width: 62rem) 24rem, (min-width: 36rem) 46vw, 92vw", focus: p.focus })}<span class="pcard__term">${h(p.warranty)} warranty</span></span>
        <span class="pcard__body">
          <span class="pcard__mark${wordmarkIsTall(p.id) ? " pcard__mark--tall" : ""}">${wordmark(p.id, p.name)}</span>
          <span class="pcard__line">${h(p.line)}</span>
          <span class="pcard__back">${p.moneyBack ? `<b>${h(p.moneyBack)}</b> money-back guarantee` : "Calibrated on both sides"}</span>
        </span>
      </a></li>`
        )
        .join("\n      ")}
    </ul>`;
}

/* ---------- Home ---------- */

export function home(site) {
  const body = `<section class="hero">
  <div class="hero__rings" aria-hidden="true">${inlineSvg("rings-a.svg")}</div>
  <div class="hero__grid">
    <div class="hero__text">
      <h1 class="h-display hero__title">India’s truly <br>calibrated <br>plywood brand</h1>
      <p class="lede">Every Duratim sheet is calibrated on both sides to one uniform thickness, made in a fully automated plant and tested in-house, batch by batch.</p>
      <div class="btn-row">
        <a class="btn btn--primary" href="contact.html#enquiry">Send an enquiry</a>
        <a class="btn btn--line" href="warranty.html">Check your warranty</a>
      </div>
    </div>
    <div class="hero__photos" data-tilt>
      <div class="hero__main">${picture("interior-doorway", { sizes: HERO_SIZES, lazy: false })}</div>
      <figure class="hero__inset">
        <div class="hero__inset-in">
          ${picture("plant-press", { sizes: "(min-width: 54rem) 19rem, 46vw", lazy: false })}
          <figcaption>Our plant in ${h(site.address.city)}, ${h(site.address.state)}</figcaption>
        </div>
      </figure>
    </div>
  </div>
  <div class="ply" data-ply>
    <div class="ply__stage">
      <div class="ply__fallback"></div>
      <svg class="ply__svg" role="img" aria-label="A plywood sheet seen from the edge: uneven at first, then pressed from above and below until both faces are flat"></svg>
    </div>
    <div class="wrap ply__caption">
      <p data-ply-caption data-state="after"><b>After TrueCal</b> <span>One uniform thickness, on both faces</span></p>
      <label class="ply__control">
        <span>Drag to calibrate</span>
        <input class="ply__range" type="range" min="0" max="100" step="1" value="100" data-ply-range aria-label="Calibration: drag from uneven to calibrated">
      </label>
    </div>
  </div>
</section>

<section aria-labelledby="promise-h">
  <div class="wrap">
    <h2 class="vh" id="promise-h">The Duratim promise</h2>
    <div class="promise">
      <div class="promise__item" data-reveal="rise" style="--i:0">
        <div class="promise__icon">${icon("truecal")}</div>
        <h3 class="promise__title">Every sheet. Both sides calibrated.</h3>
        <p>Uniform thickness and a flawless surface finish. No shimming, faster installation.</p>
      </div>
      <div class="promise__item" data-reveal="rise" style="--i:1">
        <div class="promise__icon">${icon("plant")}</div>
        <h3 class="promise__title">Fully automated plant</h3>
        <p>Precision machinery controls every aspect of production, ensuring consistency across large batches.</p>
      </div>
      <div class="promise__item" data-reveal="rise" style="--i:2">
        <div class="promise__icon">${icon("air")}</div>
        <h3 class="promise__title">Tested in-house, every batch</h3>
        <p>Every batch is tested in our own lab for bonding strength, thickness and boiling water resistance.</p>
      </div>
    </div>
  </div>
</section>

<section class="split" aria-labelledby="story-h">
  <div class="split__media" data-reveal="sheet">${picture("plant-press", { sizes: HALF })}</div>
  <div class="split__body">
    <h2 class="h-section" id="story-h">Our name is new. Our roots run deep.</h2>
    <div class="prose">
      <p>Duratim was born in the fertile land of Punjab, home to the agro-forestry timber that goes into every sheet we make.</p>
      <p>Founded in ${h(site.founded)}, we are backed by three generations of experience in the plywood industry. We began as specialists in core veneers, the layers at the very heart of every sheet. That’s why we know, better than most, that great plywood is only as strong as its core.</p>
    </div>
    <dl class="facts">
      <div><dt>Founded</dt><dd>${h(site.founded)}</dd></div>
      <div><dt>Experience</dt><dd>Three generations in plywood</dd></div>
      <div><dt>Made in</dt><dd>${h(site.address.city)}, ${h(site.address.state)}</dd></div>
    </dl>
    <a class="link" href="about.html">Read our story</a>
  </div>
</section>

${processBlock()}

<section class="section tech" aria-labelledby="tech-h">
  <div class="wrap">
    <div class="head">
      <h2 class="h-section" id="tech-h">Seven technologies. One promise.</h2>
      <p>Each one answers a problem carpenters and homeowners know well: uneven thickness, weak bonding, termites, fire, moisture and indoor air. Open any of them to see how it works.</p>
    </div>
    <ol class="tech__list" role="list">
      ${technologies
        .map(
          (t) => `<li class="tech__item"><details name="tech"><summary><span class="tech__icon">${icon(t.icon)}</span><span><span class="tech__name">${h(t.name)}</span><span class="tech__short">${h(t.short)}</span></span><span class="tech__plus" aria-hidden="true"></span></summary><p>${h(t.body)}</p></details></li>`
        )
        .join("\n      ")}
    </ol>
    <p class="tech__more"><a class="btn btn--white" href="technology.html">See the full technology page</a></p>
  </div>
</section>

${finderBlock()}

<section class="section section--flush-top" aria-labelledby="range-h">
  <div class="wrap">
    <div class="head">
      <h2 class="h-section" id="range-h">Six grades, from 11 years to a lifetime.</h2>
      <p>Every grade is built on MattCore, pressed through the QuadPro Cycle and calibrated on both sides. Choose by where the plywood will be used.</p>
    </div>
    ${rangeBlock()}
  </div>
</section>

<section class="split split--flip" aria-labelledby="green-h">
  <div class="split__media" data-reveal="sheet">${picture("plantation", { sizes: HALF })}</div>
  <div class="split__body">
    <h2 class="h-section" id="green-h">Rooted in responsibility</h2>
    <div class="prose">
      <p>Good plywood starts long before it reaches the factory. Our timber comes from agro-forestry plantations in Punjab: trees grown on farmland as a crop, then harvested and replanted in cycles.</p>
      <p>Every sheet is bonded with resin developed in-house for low formaldehyde emissions, meeting E1 emission standards.</p>
    </div>
    <a class="link" href="about.html#sustainability">How we source and bond</a>
  </div>
</section>

${actionsBlock()}`;

  const a = site.address;
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.brandLong,
    alternateName: site.brand,
    url: site.baseUrl + "/",
    logo: site.baseUrl + "/assets/img/brand/logo-512.png",
    slogan: site.tagline,
    foundingDate: site.founded,
    description: "Duratim makes calibrated, high-performance plywood in a fully automated plant in Hoshiarpur, Punjab.",
    address: { "@type": "PostalAddress", streetAddress: a.line1, addressLocality: a.city, addressRegion: a.state, addressCountry: "IN", ...(a.postalCode ? { postalCode: a.postalCode } : {}) },
    ...(site.phone ? { telephone: site.phone } : {}),
    ...(site.email ? { email: site.email } : {}),
    sameAs: Object.values(site.social || {}).filter(Boolean),
  };
  const web = { "@context": "https://schema.org", "@type": "WebSite", name: site.brandLong, url: site.baseUrl + "/" };

  return {
    file: "index.html",
    title: "Duratim Performance Ply | India’s Truly Calibrated Plywood Brand",
    description:
      "Duratim makes plywood calibrated on both sides to one uniform thickness. Six grades with warranties from 11 years to lifetime. Check your warranty or send an enquiry.",
    body,
    preload: preloadPhoto("interior-doorway", HERO_SIZES),
    jsonLd: [org, web],
  };
}

/* ---------- About ---------- */

export function about(site) {
  const a = site.address;
  const body = `${pageHead({
    crumbs: [["index.html", "Home"], [null, "About"]],
    title: "Our story",
    lede: "We’re Duratim, India’s truly calibrated plywood brand.",
  })}

<section class="split" aria-labelledby="roots-h">
  <div class="split__media" data-reveal="sheet">${picture("plant-press", { sizes: HALF })}</div>
  <div class="split__body">
    <h2 class="h-section" id="roots-h">Born in Punjab. Built on the core.</h2>
    <div class="prose">
      <p>Duratim was born in the fertile land of Punjab, home to the agro-forestry timber that goes into every sheet we make.</p>
      <p>Our name is new, but our roots run deep. Founded in ${h(site.founded)}, Duratim is backed by three generations of experience in the plywood industry. We began as specialists in core veneers, the layers at the very heart of every sheet. That’s why we know, better than most, that great plywood is only as strong as its core.</p>
      <p>Today, with a fully automated plant and advanced technology, we’ve grown into a complete range of calibrated, high-performance plywood, built for every home, every project and every need.</p>
      <p><strong>Duratim. Calibrated with Trust.</strong></p>
    </div>
  </div>
</section>

<section class="split split--flip" aria-label="Vision and mission">
  <div class="split__media split__media--shade" data-reveal="sheet">${picture("interior-corridor", { sizes: HALF })}</div>
  <div class="split__body">
    <h2 class="h-section">Our vision</h2>
    <div class="prose">
      <p>One thing we’re not good at is building transactional relationships that end at purchase and sale. We’re here to build a community that believes in curating aesthetic spaces with a sustainable touch.</p>
      <p>We might not be the loudest in the market, but our cutting-edge technology, advanced research and development, economical pricing and access to the finest quality timber allow us to manufacture ethically sourced plywood and wood panel solutions.</p>
    </div>
    <h2 class="h-section" style="margin-top:3rem">Our mission</h2>
    <div class="prose">
      <p>Our mission is twofold: to give back more than what we take, be it from nature or the customer.</p>
      <p>We’ve invested in R&amp;D that has allowed us to develop a sustainable ecosystem. Our resin is produced in-house and emits bare minimum formaldehyde when compared to European emission standards. We use agro-forestry timber that is ethically sourced from nearby districts, with zero dependency on natural green cover.</p>
      <p>As for the customer, we’ve kept our pricing pocket-friendly, without compromising on the quality and durability of our offerings.</p>
      <p><strong>We’re Duratim, and we’ve only just begun.</strong></p>
    </div>
  </div>
</section>

<section class="section" id="sustainability" aria-labelledby="sus-h">
  <div class="wrap">
    <div class="head">
      <h2 class="h-section" id="sus-h">Rooted in responsibility</h2>
      <p>Good plywood starts long before it reaches the factory. Being true to the core means caring about where our wood comes from and the air in the homes it goes into.</p>
    </div>
    <div class="pair">
      <div class="pair__item" data-reveal="rise" style="--i:0">
        <div class="pair__icon">${icon("timber")}</div>
        <h3 class="h-sub">Responsibly sourced timber</h3>
        <p>Our timber comes from agro-forestry plantations in Punjab: trees grown on farmland as a crop, then harvested and replanted in cycles. Sourcing this way helps protect natural forests and supports the local farmers who grow our wood.</p>
      </div>
      <div class="pair__item" data-reveal="rise" style="--i:1">
        <div class="pair__icon">${icon("air")}</div>
        <h3 class="h-sub">Healthier air at home</h3>
        <p>Every Duratim sheet is bonded with resin developed in-house for low formaldehyde emissions, meeting E1 emission standards. Lower emissions mean cleaner indoor air for your family, in every room you build.</p>
      </div>
    </div>
    <figure class="wide-photo" data-reveal="sheet">${picture("plantation", { sizes: "(min-width: 80rem) 76rem, 92vw" })}</figure>
    <p class="quote-line">From responsibly grown timber to a sheet you can trust.</p>
  </div>
</section>

<section class="section section--flush-top" aria-labelledby="unit-h">
  <div class="wrap unit">
    <div>
      <h2 class="h-section" id="unit-h">Where Duratim is made</h2>
      ${svgImg("brand/talwar-plywood-industries.svg", site.manufacturer, { cls: "unit__logo mono" })}
      <address>
        <strong>${h(site.manufacturer)}</strong><br>
        ${h(a.line1)}<br>${h(a.city)}, ${h(a.state)}${a.postalCode ? " " + h(a.postalCode) : ""}, ${h(a.country)}
      </address>
      <a class="link" href="${mapsHref(site.mapsQuery)}" rel="noopener">Open in Google Maps</a>
    </div>
    <div>
      <h3 class="h-sub">Standards and marks on our sheets</h3>
      <ul class="standards" role="list">
        ${standards.map((s) => `<li><b>${h(s.code)}</b><span>${h(s.what)}</span></li>`).join("\n        ")}
      </ul>
      ${svgImg("brand/certifications.svg", "ISI marks for IS 710, IS 1659, IS 2202, IS 303 and IS 5509, with the E1, CE and Make in India marks", { cls: "standards-strip mono" })}
    </div>
  </div>
</section>

${actionsBlock()}`;

  return {
    file: "about.html",
    title: "About Duratim: Our Story, Vision and Sustainability",
    description:
      "Founded in 2022 in Hoshiarpur, Punjab and backed by three generations in plywood, Duratim makes calibrated plywood from responsibly grown agro-forestry timber.",
    body,
  };
}

/* ---------- Technology ---------- */

export function technology(site) {
  const usedIn = (id) => products.filter((p) => p.features.includes(id));
  const body = `${pageHead({
    crumbs: [["index.html", "Home"], [null, "Technology"]],
    title: "Seven technologies. One promise.",
    lede: "How a Duratim sheet is built, pressed, calibrated and protected.",
  })}

<section class="section" aria-labelledby="cal-h">
  <div class="wrap cal">
    <div class="cal__fig" data-reveal="rise">${inlineSvg("calibrated-sheet.svg", 'role="img" aria-label="A flat sheet with red arrows pressing on it from above and below" focusable="false"')}</div>
    <div>
      <h2 class="h-section" id="cal-h">Every sheet. Both sides calibrated.</h2>
      <div class="prose">
        <p class="lede">Calibration brings every sheet to one uniform thickness with a flawless surface finish.</p>
        <p>For the carpenter, that means no packing or shimming, clean joints, neat edge banding and faster installation. For the home, it means furniture that sits flat and stays that way.</p>
        <p>Trust is built into every sheet we produce.</p>
      </div>
    </div>
  </div>
</section>

${processBlock()}

<section class="section section--flush-top" aria-labelledby="seven-h">
  <div class="wrap">
    <div class="head head--stack">
      <h2 class="h-section" id="seven-h">The seven, one by one</h2>
    </div>
    <ol class="techlong" role="list">
      ${technologies
        .map((t) => {
          const used = usedIn(t.id);
          const where =
            used.length === products.length
              ? "In every Duratim grade."
              : "In " + used.map((p) => `<a href="${p.id}.html">${h(p.name)}</a>`).join(", ").replace(/, ([^,]*)$/, " and $1") + ".";
          return `<li class="techlong__item" id="${t.id}">
        <div class="techlong__head"><span class="techlong__icon">${icon(t.icon)}</span><h3 class="techlong__name">${h(t.name)}</h3></div>
        <div><p>${h(t.body)}</p><p class="techlong__in">${where}</p></div>
      </li>`;
        })
        .join("\n      ")}
    </ol>
  </div>
</section>

${band("See which grade fits your project", "Six grades, each with its own mix of these technologies.", "products.html", "Compare the grades")}`;

  return {
    file: "technology.html",
    title: "Plywood Technology: TrueCal Calibration, MattCore, BoilGuard 144",
    description:
      "The seven Duratim technologies explained: MattCore, QuadPro Cycle, TrueCal calibration, TermiGuard, FiroGuard, BoilGuard 144 and Pure E0/E1 low emission.",
    body,
  };
}

/* ---------- Products overview ---------- */

export function productsPage(site) {
  const cell = (p, id) => (p.features.includes(id) ? `<td>${TICK}</td>` : `<td class="no"><span aria-label="No">–</span></td>`);
  const body = `${pageHead({
    crumbs: [["index.html", "Home"], [null, "Products"]],
    title: "Six grades of calibrated plywood",
    lede: "Every Duratim grade is built on MattCore, pressed through the QuadPro Cycle and calibrated on both sides. They differ in construction, bonding and how long they’re covered.",
  })}

<section class="section" aria-labelledby="range-h">
  <div class="wrap">
    <h2 class="vh" id="range-h">The range</h2>
    ${cardsBlock()}
  </div>
</section>

<section class="section section--flush-top" aria-labelledby="compare-h">
  <div class="wrap">
    <div class="head">
      <h2 class="h-section" id="compare-h">Compare the grades</h2>
      <p>Which technologies each grade carries, and what it’s covered for.</p>
    </div>
    <div class="table-wrap" tabindex="0" role="region" aria-labelledby="compare-h">
      <table class="matrix">
        <thead>
          <tr><th scope="col">Technology</th>${products.map((p) => `<th scope="col"><a href="${p.id}.html">${h(p.name)}</a></th>`).join("")}</tr>
        </thead>
        <tbody>
          ${technologies.map((t) => `<tr><th scope="row"><a href="technology.html#${t.id}" style="color:inherit;text-decoration:none">${h(t.name)}</a></th>${products.map((p) => cell(p, t.id)).join("")}</tr>`).join("\n          ")}
          <tr class="row-strong"><th scope="row">Warranty</th>${products.map((p) => `<td>${h(p.warranty)}</td>`).join("")}</tr>
          <tr class="row-strong"><th scope="row">Money-back guarantee</th>${products.map((p) => (p.moneyBack ? `<td>${h(p.moneyBack)}</td>` : `<td class="no"><span aria-label="None">–</span></td>`)).join("")}</tr>
        </tbody>
      </table>
    </div>
    <p class="table-note">Warranty and money-back guarantee are subject to Duratim’s warranty terms.</p>
  </div>
</section>

${band("Not sure which grade you need?", "Tell us where the plywood will be used and we’ll point you to the right one.", "contact.html#enquiry", "Send an enquiry")}`;

  return {
    file: "products.html",
    title: "Plywood Range: Magnum, Dura Pro FR, Dura Pro, Elite, Select Pro, Select",
    description:
      "Compare six grades of Duratim calibrated plywood, from Select with an 11-year warranty to Magnum with a lifetime warranty and 500% money-back guarantee.",
    body,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: `Duratim ${p.name}`, url: `${site.baseUrl}/${p.id}.html` })),
      },
    ],
  };
}

/* ---------- Product detail ---------- */

export function productPage(site, p, i) {
  const prev = products[(i - 1 + products.length) % products.length];
  const next = products[(i + 1) % products.length];
  const body = `<section class="product-hero">
  <div class="product-hero__media">${picture(p.photo, { sizes: HALF, lazy: false, focus: p.focus })}</div>
  <div class="product-hero__body">
    <nav aria-label="Breadcrumb"><ol class="crumbs" role="list"><li><a href="index.html">Home</a></li><li><a href="products.html">Products</a></li><li aria-current="page">${h(p.name)}</li></ol></nav>
    <div class="product-hero__top">
      <div>
        <h1 class="product-hero__mark">${svgImg(`products/${p.id}-wordmark.svg`, `Duratim ${p.name} plywood`, { lazy: false })}</h1>
        <p class="product-hero__line">${h(p.line)}</p>
      </div>
      ${svgImg(`products/${p.id}-warranty-seal.svg`, `${p.warranty} warranty${p.moneyBack ? `, ${p.moneyBack} money-back guarantee` : ""}`, { cls: "product-hero__seal", lazy: false })}
    </div>
    <p class="lede">${h(p.summary)}</p>
    <div class="btn-row">
      <a class="btn btn--primary" href="contact.html?product=${p.id}#enquiry">Enquire about ${h(p.name)}</a>
      <a class="btn btn--line" href="warranty.html">Check your warranty</a>
    </div>
  </div>
</section>

<section class="section" aria-label="About ${h(p.name)}">
  <div class="wrap product-main">
    <div class="prose">
      ${p.body.map((para, k) => `<p${k === 0 ? ' class="lede"' : ""}>${h(para)}</p>`).join("\n      ")}
    </div>
    <dl class="spec">
      <div class="spec__row"><dt>Grade</dt><dd>${h(p.grade)}</dd></div>
      <div class="spec__row"><dt>Warranty</dt><dd>${h(p.warranty)}</dd></div>
      ${p.moneyBack ? `<div class="spec__row"><dt>Money-back guarantee</dt><dd>${h(p.moneyBack)}</dd></div>` : ""}
      <div class="spec__row"><dt>Calibration</dt><dd>Both sides, with TrueCal</dd></div>
      <div class="spec__row"><dt>Best for</dt><dd>${h(p.bestFor)}</dd></div>
    </dl>
  </div>
</section>

<section class="section section--flush-top" aria-labelledby="feat-h">
  <div class="wrap">
    <div class="head head--stack"><h2 class="h-section" id="feat-h">Key features</h2></div>
    <div class="features">
      ${p.features.map((id) => `<a class="feature" href="technology.html#${id}">${icon(tech[id].icon)}<span>${h(featureLabel[id] || tech[id].name)}</span></a>`).join("\n      ")}
    </div>
  </div>
</section>

<nav class="pager" aria-label="Other grades">
  <a href="${prev.id}.html"><small>Previous grade</small><b>${h(prev.name)}</b></a>
  <a href="${next.id}.html"><small>Next grade</small><b>${h(next.name)}</b></a>
</nav>`;

  return {
    file: `${p.id}.html`,
    nav: "products.html",
    title: `${p.name} Plywood: ${p.line}`,
    description: `${p.summary} Calibrated on both sides. ${p.warranty} warranty${p.moneyBack ? ` and ${p.moneyBack} money-back guarantee` : ""}.`,
    body,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Product",
        name: `Duratim ${p.name}`,
        category: "Plywood",
        description: p.body[0] + " " + p.body[1],
        image: `${site.baseUrl}/assets/img/photos/${p.photo}-${p.photo === "living-room" ? 541 : 917}.jpg`,
        brand: { "@type": "Brand", name: site.brand },
        manufacturer: { "@type": "Organization", name: site.manufacturer },
        url: `${site.baseUrl}/${p.id}.html`,
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site.baseUrl + "/" },
          { "@type": "ListItem", position: 2, name: "Products", item: site.baseUrl + "/products.html" },
          { "@type": "ListItem", position: 3, name: p.name },
        ],
      },
    ],
  };
}

/* ---------- Warranty ---------- */

export function warranty(site) {
  const preview = !site.warrantyEndpoint;
  const body = `${pageHead({
    crumbs: [["index.html", "Home"], [null, "Warranty"]],
    title: "Check or register your warranty",
    lede: "Scan the QR code on your Duratim sheet or type the code. You’ll see the product, what it’s covered for and whether the warranty has been registered.",
  })}

<section class="section" aria-label="Warranty check">
  <div class="wrap check">
    <div>
      <div class="check__panel">
        <h2 class="h-sub">Enter your warranty code</h2>
        <form id="warranty-form" novalidate>
          <div class="field">
            <label for="w-code">Warranty code</label>
            <div class="codebar">
              <input class="input" id="w-code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="80" placeholder="DTXX-XXXX-XXXX" aria-describedby="w-code-hint w-code-err">
              <button class="btn btn--primary" type="submit">Check warranty</button>
            </div>
            <p class="field__hint" id="w-code-hint">The code is printed with the QR code on your Duratim sheet or warranty card.</p>
            <p class="field__error" id="w-code-err" hidden></p>
          </div>
        </form>
        <p class="or">or</p>
        <button class="btn btn--line scan-btn" type="button" id="scan-start">${QR}Scan the QR code</button>
        <div class="scanner" id="scanner" data-decoder="assets/vendor/jsqr.min.js" hidden>
          <div class="scanner__view"><video playsinline muted aria-label="Camera preview"></video><div class="scanner__frame"></div></div>
          <div class="scanner__foot"><span id="scan-status" role="status">Point the camera at the QR code</span><button class="btn btn--line btn--small" type="button" id="scan-stop">Stop scanning</button></div>
        </div>
        <p class="notice notice--error" id="scan-error" style="margin-top:1.25rem" hidden></p>
        ${
          preview
            ? `<div class="samples">
          <p class="notice"><span><b>Preview mode.</b> The warranty service isn’t connected yet, so this page checks against sample codes only. Try one:</span></p>
          <div class="samples__list">${sampleWarranties.map((w) => `<button type="button" data-sample-code="${h(w.code)}">${h(w.code)}</button>`).join("")}</div>
        </div>`
            : ""
        }
      </div>
      <div class="result" id="warranty-result" aria-live="polite"></div>
      <noscript><p class="notice" style="margin-top:1.5rem"><span>Checking a warranty needs JavaScript. Turn it on in your browser, or <a class="link" href="contact.html">contact us</a> with your code.</span></p></noscript>
    </div>
    <aside aria-labelledby="how-h">
      <h2 class="h-sub" id="how-h">How it works</h2>
      <ol class="steps" role="list">
        <li><div><b>Scan or type the code</b><span>Use your phone camera on the QR code, or enter the code printed beside it.</span></div></li>
        <li><div><b>See what you bought</b><span>We confirm the sheet is a genuine Duratim product and show its grade, batch and warranty.</span></div></li>
        <li><div><b>Register the warranty</b><span>Add your name, dealer and purchase date once. After that, the same code shows your warranty as active.</span></div></li>
      </ol>
    </aside>
  </div>
</section>

<section class="section section--flush-top" aria-labelledby="cover-h">
  <div class="wrap">
    <div class="head">
      <h2 class="h-section" id="cover-h">What each grade is covered for</h2>
      <p>Warranty period and money-back guarantee, grade by grade.</p>
    </div>
    <table class="cover">
      <thead><tr><th scope="col">Product</th><th scope="col">Grade</th><th scope="col">Warranty</th><th scope="col">Money-back guarantee</th></tr></thead>
      <tbody>
        ${products.map((p) => `<tr><th scope="row"><a href="${p.id}.html">${h(p.name)}</a></th><td>${h(p.grade)}</td><td>${h(p.warranty)}</td>${p.moneyBack ? `<td>${h(p.moneyBack)}</td>` : `<td class="no"><span aria-label="None">–</span></td>`}</tr>`).join("\n        ")}
      </tbody>
    </table>
    <p class="table-note">Warranty and money-back guarantee are subject to Duratim’s warranty terms. Ask your dealer for the full terms, or <a class="link" href="contact.html#enquiry">send us an enquiry</a>.</p>
  </div>
</section>`;

  return {
    file: "warranty.html",
    title: "Check or Register Your Duratim Plywood Warranty",
    description: "Scan the QR code on your Duratim plywood or enter the warranty code to confirm it is genuine, see its warranty and register it.",
    body,
    scripts: preview ? ["warranty-sample-data.js", "forms.js", "warranty.js"] : ["forms.js", "warranty.js"],
  };
}

/* ---------- Contact ---------- */

export function contact(site) {
  const a = site.address;
  const connected = site.enquiryEndpoint || site.whatsapp || site.email;
  const details = [
    site.phone ? `<div><dt>Phone</dt><dd><a href="${telHref(site.phone)}">${h(site.phone)}</a></dd></div>` : "",
    site.whatsapp ? `<div><dt>WhatsApp</dt><dd><a href="https://wa.me/${h(String(site.whatsapp).replace(/\D/g, ""))}" rel="noopener">Message us on WhatsApp</a></dd></div>` : "",
    site.email ? `<div><dt>Email</dt><dd><a href="mailto:${h(site.email)}">${h(site.email)}</a></dd></div>` : "",
    site.hours ? `<div><dt>Hours</dt><dd style="font:600 1.05rem var(--display);color:#fff">${h(site.hours)}</dd></div>` : "",
  ].filter(Boolean);

  const field = (id, label, attrs, { optional = false, wide = false } = {}) => `<div class="field${wide ? " field--wide" : ""}">
            <label for="e-${id}">${label}${optional ? ' <span class="opt">(optional)</span>' : ""}</label>
            <input class="input" id="e-${id}" name="${id}" ${attrs}${optional ? "" : " required"} aria-describedby="e-${id}-err">
            <p class="field__error" id="e-${id}-err" hidden></p>
          </div>`;

  const body = `${pageHead({
    crumbs: [["index.html", "Home"], [null, "Contact"]],
    title: "Contact and enquiries",
    lede: "Tell us what you’re building and our team will get back to you.",
  })}

<section class="section" id="enquiry" aria-labelledby="enq-h">
  <div class="wrap contact">
    <div>
      <h2 class="h-section" id="enq-h">Send an enquiry</h2>
      <p class="contact__intro">For product questions, dealership, project supply or anything else about Duratim plywood.</p>
      ${connected ? "" : `<p class="notice" style="margin-bottom:1.75rem"><span><b>Preview mode.</b> This form isn’t connected to an inbox yet, so nothing is sent. Add an endpoint, WhatsApp number or email in <code>source/site.config.mjs</code> and rebuild.</span></p>`}
      <form class="form" id="enquiry-form" novalidate>
        <div class="form__grid">
          ${field("name", "Your name", 'autocomplete="name" data-label="your name"')}
          ${field("phone", "Phone number", 'type="tel" inputmode="tel" autocomplete="tel" data-label="your phone number"')}
          ${field("email", "Email", 'type="email" autocomplete="email" data-label="your email"', { optional: true })}
          ${field("city", "City", 'autocomplete="address-level2" data-label="your city"')}
          <div class="field">
            <label for="e-role">I am a <span class="opt">(optional)</span></label>
            <select class="input" id="e-role" name="role">
              <option value="">Choose one</option>
              <option>Homeowner</option>
              <option>Architect or interior designer</option>
              <option>Contractor or carpenter</option>
              <option>Dealer or distributor</option>
              <option>Other</option>
            </select>
            <p class="field__error" hidden></p>
          </div>
          <div class="field">
            <label for="e-product">Grade you’re interested in <span class="opt">(optional)</span></label>
            <select class="input" id="e-product" name="product">
              <option value="">Not sure yet</option>
              ${products.map((p) => `<option data-id="${p.id}">${h(p.name)}</option>`).join("\n              ")}
            </select>
            <p class="field__error" hidden></p>
          </div>
          <div class="field field--wide">
            <label for="e-message">What are you building? <span class="opt">(optional)</span></label>
            <textarea class="input" id="e-message" name="message" rows="4"></textarea>
            <p class="field__error" hidden></p>
          </div>
        </div>
        <p class="hp" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></p>
        <p class="notice notice--error" id="enquiry-error" hidden></p>
        <div class="form__foot">
          <button class="btn btn--primary" type="submit">Send enquiry</button>
          <p>By sending this form you agree that Duratim may contact you about your enquiry.</p>
        </div>
      </form>
      <div id="enquiry-result" aria-live="polite"></div>
      <noscript><p class="notice" style="margin-top:1.5rem"><span>The enquiry form needs JavaScript. Turn it on in your browser to send an enquiry.</span></p></noscript>
    </div>
    <aside>
      <div class="card">
        <h2 class="h-sub">Manufacturing unit</h2>
        <address><strong>${h(site.manufacturer)}</strong><br>${h(a.line1)}<br>${h(a.city)}, ${h(a.state)}${a.postalCode ? " " + h(a.postalCode) : ""}, ${h(a.country)}</address>
        <a class="link" href="${mapsHref(site.mapsQuery)}" rel="noopener">Open in Google Maps</a>
        ${details.length ? `<dl class="contact-list">${details.join("")}</dl>` : ""}
      </div>
      <div class="card">
        <h2 class="h-sub">Already bought Duratim?</h2>
        <p class="mute">Confirm your sheet is genuine and register its warranty with the QR code.</p>
        <a class="link" href="warranty.html">Check your warranty</a>
      </div>
    </aside>
  </div>
</section>`;

  return {
    file: "contact.html",
    title: "Contact Duratim: Plywood Enquiries and Dealership",
    description: `Send an enquiry to Duratim Performance Ply. Manufacturing unit: ${site.manufacturer}, ${a.line1}, ${a.city}, ${a.state}, ${a.country}.`,
    body,
    scripts: ["forms.js"],
  };
}

/* ---------- 404 ---------- */

export function notFound() {
  return {
    file: "404.html",
    title: "Page not found",
    description: "This page isn’t on the Duratim website.",
    noindex: true,
    base: "/", // so styles load when the server shows this page for any missing address
    body: `<section class="section">
  <div class="wrap lost">
    <h1 class="h-display" style="font-size:clamp(2.4rem,1rem + 5.6vw,5.25rem);max-width:14ch">This page isn’t here</h1>
    <p class="lede">The link may be old or mistyped. These will get you back on track.</p>
    <div class="btn-row">
      <a class="btn btn--primary" href="index.html">Go to the home page</a>
      <a class="btn btn--line" href="products.html">See the products</a>
      <a class="btn btn--line" href="warranty.html">Check your warranty</a>
    </div>
  </div>
</section>`,
  };
}
