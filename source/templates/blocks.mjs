// Home-page sections and the enquiry popup. Used by pages.mjs and layout.mjs.
import { h, icon, svgImg, picture, wordmark, wordmarkIsTall, telHref, ARROW } from "./helpers.mjs";
import { technologies, products, standards, proof, testimonials, spaces, states, featureLabel, banner } from "../content.mjs";

const tech = Object.fromEntries(technologies.map((t) => [t.id, t]));
const byId = Object.fromEntries(products.map((p) => [p.id, p]));

export const enquireHref = (id) => `contact.html${id ? `?product=${id}` : ""}#enquiry`;
/** A link that opens the enquiry popup; without JavaScript it goes to the contact page. */
export const enquireAttrs = (id) => `href="${enquireHref(id)}" data-enquire${id ? ` data-product="${id}"` : ""}`;

const DOWNLOAD =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
const CHECK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7"/></svg>';
const CLOSE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const CHEV = (dir) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${dir === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}"/></svg>`;
const CHAT =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.5-4.4A8.4 8.4 0 1 1 20.5 11.6z"/></svg>';

export function brochureLink(site, cls = "btn btn--line") {
  if (!site.brochure) return "";
  // The button opens the enquiry form first; the download starts once it is filled in.
  return `<a class="${cls}" href="contact.html?brochure=1#enquiry" data-brochure="${h(site.brochure)}">${DOWNLOAD}Download brochure<span class="vh"> (PDF${site.brochureSize ? ", " + h(site.brochureSize) : ""})</span></a>`;
}

/* ---------- Strip of technologies under the hero ---------- */
export function stripBlock() {
  const item = (t) => `<li class="strip__item"><span class="strip__icon">${icon(t.icon)}</span><span class="strip__text"><b>${h(t.name)}</b>${h(t.tag)}</span></li>`;
  const row = technologies.map(item).join("");
  return `<section class="strip" aria-labelledby="strip-h">
  <h2 class="vh" id="strip-h">Seven technologies in Duratim plywood</h2>
  <div class="strip__view">
    <ul class="strip__row" role="list">${row}</ul>
    <ul class="strip__row strip__row--copy" role="list" aria-hidden="true">${row}</ul>
  </div>
</section>`;
}

/* ---------- Banner: real photos first, one short message each ---------- */
export function bannerBlock() {
  const n = banner.length;
  return `<section class="banner" aria-roledescription="carousel" aria-label="Duratim at a glance" data-banner>
  <div class="banner__slides">
    ${banner
      .map(
        (b, i) => `<div class="banner__slide${i === 0 ? " is-on" : ""}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}">
      <div class="banner__media">${picture(b.photo, { sizes: "100vw", lazy: i > 0, alt: "", phone: b.photo + "-phone" })}</div>
      <div class="banner__shade"></div>
      <div class="wrap banner__text">
        <p class="banner__title">${h(b.title)}</p>
        <p class="banner__sub">${h(b.sub)}</p>
        <a class="btn btn--primary" href="${b.href}">${h(b.cta)}</a>
      </div>
    </div>`
      )
      .join("\n    ")}
  </div>
  <div class="wrap banner__ui">
    <button class="banner__arrow" type="button" data-banner-prev aria-label="Previous slide">${CHEV("prev")}</button>
    <div class="banner__dots">
      ${banner.map((b, i) => `<button type="button" data-banner-go="${i}" aria-label="Slide ${i + 1}: ${h(b.title)}"${i === 0 ? ' aria-current="true"' : ""}><span></span></button>`).join("")}
    </div>
    <button class="banner__arrow" type="button" data-banner-next aria-label="Next slide">${CHEV("next")}</button>
  </div>
</section>`;
}

/* ---------- Seven technologies: a dial that plays through them ---------- */
export function techBlock() {
  const gradesWith = (id) => products.filter((p) => p.features.includes(id));
  return `<section class="section techdial" id="technologies" aria-labelledby="tech-h" data-dial>
  <div class="wrap">
    <div class="head" data-reveal="head">
      <h2 class="h-section" id="tech-h">Seven technologies in one sheet</h2>
      <p>Tap a symbol to see what it does.</p>
    </div>
    <div class="dial">
      <div class="dial__ring" data-reveal="burst">
        <span class="dial__orbit" aria-hidden="true"></span>
        <span class="dial__track" aria-hidden="true"></span>
        <div role="tablist" aria-label="Technologies">
          ${technologies
            .map(
              (t, i) =>
                `<button class="dial__btn" type="button" style="--i:${i}" role="tab" id="dial-tab-${t.id}" aria-controls="dial-panel-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="dial__icon">${icon(t.icon)}</span><span class="vh">${h(t.name)}</span></button>`
            )
            .join("\n          ")}
        </div>
        <div class="dial__core" aria-hidden="true">
          <span class="dial__big" data-dial-big>${icon(technologies[0].icon)}</span>
          <span class="dial__count"><b data-dial-n>1</b> / ${technologies.length}</span>
        </div>
      </div>
      <div class="dial__side">
        ${technologies
          .map((t, i) => {
            const g = gradesWith(t.id);
            return `<div class="dial__panel${i === 0 ? " is-on" : ""}" role="tabpanel" id="dial-panel-${t.id}" aria-labelledby="dial-tab-${t.id}">
          <p class="dial__tag">${h(t.tag)}</p>
          <h3 class="dial__name">${h(t.name)}</h3>
          <p class="dial__short">${h(t.short)}</p>
          <p class="dial__in">${g.length === products.length ? "In every grade" : `In ${g.map((p) => `<a href="${p.id}.html">${h(p.name)}</a>`).join(", ")}`}</p>
        </div>`;
          })
          .join("\n        ")}
        <div class="dial__nav">
          <button class="iconbtn" type="button" data-dial-prev aria-label="Previous technology">${CHEV("prev")}</button>
          <button class="iconbtn" type="button" data-dial-next aria-label="Next technology">${CHEV("next")}</button>
          <span class="dial__bar" aria-hidden="true"><i></i></span>
          <a class="link" href="technology.html">How each one works</a>
        </div>
      </div>
    </div>
  </div>
</section>`;
}

/* ---------- About: plant photo, one line of story, the promise ---------- */
export function aboutBlock(site) {
  return `<section class="section about-home" aria-labelledby="story-h">
  <div class="wrap about-home__grid">
    <figure class="photo-card" data-reveal="sheet">
      ${picture("plant", { sizes: "(min-width: 62rem) 36rem, 92vw" })}
      <figcaption><b>Our own automated plant</b><span>${h(site.address.city)}, ${h(site.address.state)}</span></figcaption>
      <p class="photo-card__badge"><b data-count="3" data-suffix="">3</b><span>generations<br>in plywood</span></p>
    </figure>
    <div class="about-home__text" data-reveal="head">
      <h2 class="h-section" id="story-h">Our name is new. Our roots run deep.</h2>
      <p class="about-home__lead">Founded in ${h(site.founded)}, backed by three generations in plywood.</p>
      <ul class="pledge__list" role="list" data-reveal="list">
        <li style="--i:0">${CHECK}<span><b>Both sides calibrated.</b> No shimming, faster fitting.</span></li>
        <li style="--i:1">${CHECK}<span><b>Made by machines.</b> The same sheet, batch after batch.</span></li>
        <li style="--i:2">${CHECK}<span><b>Tested in our own lab.</b> Before any batch leaves.</span></li>
      </ul>
      <a class="link" href="about.html">Read our story</a>
    </div>
  </div>
</section>`;
}

/* ---------- Product showcase: one large card per grade, swipe or use the arrows ---------- */
function gradeCard(p, i, site) {
  const feats = p.features.map((id, k) => `<li style="--k:${k}"><span class="gcard__ficon">${icon(tech[id].icon)}</span>${h(featureLabel[id] && id === "pure" ? featureLabel[id] : tech[id].name)}</li>`).join("");
  return `<li class="gcard" id="grade-${p.id}" style="--i:${i}" data-slide>
      <div class="gcard__photo">
        ${picture(p.photo, { sizes: "(min-width: 62rem) 26rem, 86vw", focus: p.focus, lazy: i > 0 })}
        ${svgImg(`products/${p.id}-warranty-seal.svg`, `${p.warranty} warranty${p.moneyBack ? `, ${p.moneyBack} money-back guarantee` : ""}`, { cls: "gcard__seal" })}
      </div>
      <div class="gcard__body">
        <ul class="gcard__tags" role="list">${p.tags.map((t) => `<li>${h(t)}</li>`).join("")}</ul>
        <h3 class="gcard__mark${wordmarkIsTall(p.id) ? " gcard__mark--tall" : ""}">${wordmark(p.id, p.name)}</h3>
        <p class="gcard__line">${h(p.line)}</p>
        <p class="gcard__sum">${h(p.summary)}</p>
        <dl class="gcard__terms">
          <div><dt>Warranty</dt><dd>${h(p.warranty)}</dd></div>
          <div><dt>Money-back guarantee</dt><dd>${p.moneyBack ? h(p.moneyBack) : "–"}</dd></div>
          <div><dt>Best for</dt><dd class="gcard__best">${h(p.bestFor)}</dd></div>
        </dl>
        <ul class="gcard__feats" role="list" aria-label="Technologies in ${h(p.name)}">${feats}</ul>
        <div class="gcard__foot">
          <a class="btn btn--line" href="${p.id}.html">Know more<span class="vh"> about ${h(p.name)}</span></a>
          <a class="btn btn--primary" ${enquireAttrs(p.id)}>Enquire now<span class="vh"> about ${h(p.name)}</span></a>
        </div>
      </div>
    </li>`;
}

export function showcaseBlock(site) {
  return `<section class="section showcase" id="grades" aria-labelledby="range-h" data-showcase>
  <div class="wrap">
    <div class="head" data-reveal="head">
      <h2 class="h-section" id="range-h">Six grades, from 11 years to a lifetime</h2>
      <p>All calibrated on both sides. Swipe to compare.</p>
    </div>
    <nav class="showcase__tabs" aria-label="Grades">
      ${products.map((p, i) => `<a class="showcase__tab" href="#grade-${p.id}" data-go="${i}"${i === 0 ? ' aria-current="true"' : ""}>${h(p.name)}</a>`).join("\n      ")}
    </nav>
  </div>
  <ul class="showcase__track" role="list" tabindex="0" aria-label="Duratim grades" data-reveal="deal">
    ${products.map((p, i) => gradeCard(p, i, site)).join("\n    ")}
  </ul>
  <div class="wrap showcase__foot">
    <div class="showcase__arrows">
      <button class="iconbtn" type="button" data-prev aria-label="Previous grade">${CHEV("prev")}</button>
      <button class="iconbtn" type="button" data-next aria-label="Next grade">${CHEV("next")}</button>
    </div>
    <div class="btn-row">
      <a class="btn btn--line" href="products.html#compare-h">Compare all grades</a>
      ${brochureLink(site)}
    </div>
  </div>
</section>`;
}

/* ---------- Where it is used: photo tiles that open the grade finder ---------- */
export function spacesBlock() {
  return `<section class="section section--flush-top" aria-labelledby="spaces-h">
  <div class="wrap">
    <div class="head">
      <h2 class="h-section" id="spaces-h">Where will you use it?</h2>
      <p>Pick a space to see the grades made for it.</p>
    </div>
    <ul class="tiles" role="list">
      ${spaces
        .map(
          (s) => `<li><a class="tile" href="products.html?space=${s.id}#finder">
        ${picture(s.tilePhoto || s.photo, { sizes: "(min-width: 62rem) 15rem, (min-width: 36rem) 31vw, 46vw", alt: "" })}
        <span class="tile__text"><b>${h(s.tile)}</b><span>${s.grades.length === 1 ? h(byId[s.grades[0]].name) : `${s.grades.length} grades`}</span></span>
      </a></li>`
        )
        .join("\n      ")}
    </ul>
  </div>
</section>`;
}

/* ---------- Standards and marks: one tile per mark, cut from the brochure's own strip ---------- */
const STRIP_W = 240.84;
const STRIP_H = 24.33;
export function standardsTiles() {
  return `<ul class="marks" role="list" data-marks>
      ${standards
        .map((s, i) => {
          const [x, w] = s.mark;
          const pos = STRIP_W - w > 0.01 ? ((x / (STRIP_W - w)) * 100).toFixed(3) : "0";
          return `<li class="mark" style="--n:${i}"><button class="mark__in" type="button" aria-pressed="false">
        <span class="mark__icon mono" role="img" aria-label="${h(s.code)} mark" style="--ratio:${(w / STRIP_H).toFixed(4)};--pos:${pos}%"></span>
        <span class="mark__code">${h(s.code)}</span>
        <span class="mark__what">${h(s.what)}</span>
      </button></li>`;
        })
        .join("\n      ")}
    </ul>`;
}

/* ---------- Proof: guarantees, tests and standards ---------- */
export function proofBlock() {
  return `<section class="section proof" aria-labelledby="proof-h">
  <div class="wrap">
    <div class="head" data-reveal="head">
      <h2 class="h-section" id="proof-h">What stands behind every sheet</h2>
      <p>Guarantees, tests and standards.</p>
    </div>
    <ul class="proof__grid" role="list" data-reveal="bars">
      ${proof.map((f, i) => `<li class="proof__item" style="--i:${i}"><h3><b${f.count ? ` data-count="${f.count}" data-suffix="${h(f.suffix)}"` : ""}>${h(f.figure)}</b> ${h(f.label)}</h3><p>${h(f.text)}</p></li>`).join("\n      ")}
    </ul>
    <div class="certs">
      <h3 class="certs__title">Standards and marks</h3>
      ${standardsTiles()}
      <p class="certs__note">Bought Duratim? <a class="link" href="warranty.html">Register your warranty</a></p>
    </div>
  </div>
</section>`;
}

/* ---------- Testimonials: shown only when content.mjs has real ones ---------- */
export function testimonialsBlock() {
  if (!testimonials.length) return "";
  const card = (t) => `<li class="quote">
        <blockquote><p>${h(t.quote)}</p></blockquote>
        <p class="quote__who"><b>${h(t.name)}</b><span>${[t.role, t.city].filter(Boolean).map(h).join(", ")}</span>${t.grade && byId[t.grade] ? `<a href="${t.grade}.html">Used ${h(byId[t.grade].name)}</a>` : ""}</p>
      </li>`;
  return `<section class="section section--flush-top" aria-labelledby="quotes-h">
  <div class="wrap">
    <div class="head" data-reveal="head">
      <h2 class="h-section" id="quotes-h">In their words</h2>
      <p>From the people who build with Duratim.</p>
    </div>
    <ul class="quotes" role="list">
      ${testimonials.map(card).join("\n      ")}
    </ul>
  </div>
</section>`;
}

/* ---------- Enquiry form fields (contact page and popup share them) ---------- */
export function enquiryFields(prefix, { compact = false } = {}) {
  const field = (id, label, attrs, { optional = false, wide = false } = {}) => `<div class="field${wide ? " field--wide" : ""}">
            <label for="${prefix}-${id}">${label}${optional ? ' <span class="opt">(optional)</span>' : ""}</label>
            <input class="input" id="${prefix}-${id}" name="${id}" ${attrs}${optional ? "" : " required"} aria-describedby="${prefix}-${id}-err">
            <p class="field__error" id="${prefix}-${id}-err" hidden></p>
          </div>`;
  const select = (id, label, first, options) => `<div class="field">
            <label for="${prefix}-${id}">${label} <span class="opt">(optional)</span></label>
            <select class="input" id="${prefix}-${id}" name="${id}"${id === "state" ? ' autocomplete="address-level1"' : ""}>
              <option value="">${first}</option>
              ${options}
            </select>
            <p class="field__error" hidden></p>
          </div>`;
  return `<div class="form__grid">
          ${field("name", "Your name", 'autocomplete="name" data-label="your name"')}
          ${field("phone", "Phone number", 'type="tel" inputmode="tel" autocomplete="tel" data-label="your phone number"')}
          ${field("email", "Email", 'type="email" autocomplete="email" data-label="your email"', { optional: true })}
          ${field("city", "City", 'autocomplete="address-level2" data-label="your city"')}
          ${field("pincode", "PIN code", 'inputmode="numeric" autocomplete="postal-code" maxlength="6" data-type="pin" data-label="your 6-digit PIN code"')}
          ${select("state", "State", "Choose a state", states.map((s) => `<option>${h(s)}</option>`).join(""))}
          ${compact ? "" : select("role", "I am a", "Choose one", ["Homeowner", "Architect or interior designer", "Contractor or carpenter", "Dealer or distributor", "Other"].map((r) => `<option>${r}</option>`).join(""))}
          <div class="field field--wide">
            <label for="${prefix}-message">What are you building? <span class="opt">(optional)</span></label>
            <textarea class="input" id="${prefix}-message" name="message" rows="${compact ? 3 : 4}"></textarea>
            <p class="field__error" hidden></p>
          </div>
          <div class="field field--wide field--check">
            <label class="agree" for="${prefix}-consent"><input type="checkbox" id="${prefix}-consent" name="consent" value="yes" required data-label="the box to agree" aria-describedby="${prefix}-consent-err"><span>I agree that Duratim may contact me about this enquiry. <a href="privacy.html">Privacy notice</a></span></label>
            <p class="field__error" id="${prefix}-consent-err" hidden></p>
          </div>
        </div>
        <input type="hidden" name="product" value="">
        <p class="hp" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></p>`;
}

/* ---------- Warranty registration fields ---------- */
export function registerFields() {
  const f = (id, label, attrs, { optional = false, wide = false, hint = "" } = {}) => `<div class="field${wide ? " field--wide" : ""}">
            <label for="r-${id}">${label}${optional ? ' <span class="opt">(optional)</span>' : ""}</label>
            <input class="input" id="r-${id}" name="${id}" ${attrs}${optional ? "" : " required"} aria-describedby="r-${id}-err">
            ${hint ? `<p class="field__hint">${hint}</p>` : ""}
            <p class="field__error" id="r-${id}-err" hidden></p>
          </div>`;
  const sel = (id, label, first, options, { optional = false, pick = "" } = {}) => `<div class="field">
            <label for="r-${id}">${label}${optional ? ' <span class="opt">(optional)</span>' : ""}</label>
            <select class="input" id="r-${id}" name="${id}"${optional ? "" : ` required data-label="${pick}"`} aria-describedby="r-${id}-err">
              <option value="">${first}</option>
              ${options.map((o) => `<option>${h(o)}</option>`).join("")}
            </select>
            <p class="field__error" id="r-${id}-err" hidden></p>
          </div>`;
  return `<fieldset class="form__set">
          <legend>Your details</legend>
          <div class="form__grid">
            ${f("name", "Full name", 'autocomplete="name" data-label="your full name"')}
            ${f("phone", "Mobile number", 'type="tel" inputmode="tel" autocomplete="tel" data-label="your mobile number"')}
            ${f("whatsapp", "WhatsApp number", 'type="tel" inputmode="tel" data-label="your WhatsApp number"', { optional: true })}
            ${f("email", "Email", 'type="email" autocomplete="email" data-label="your email"', { optional: true })}
            ${f("company", "Company name", 'autocomplete="organization"', { optional: true })}
            ${f("city", "City", 'autocomplete="address-level2" data-label="your city"')}
            ${sel("state", "State", "Choose a state", states, { pick: "your state" })}
            ${f("pincode", "PIN code", 'inputmode="numeric" autocomplete="postal-code" maxlength="6" data-type="pin" data-label="your 6-digit PIN code"')}
          </div>
        </fieldset>
        <fieldset class="form__set">
          <legend>Your purchase</legend>
          <div class="form__grid">
            ${sel("product", "Product", "Choose the product", products.map((p) => p.name), { pick: "the product you bought" })}
            ${sel("grade", "Grade", "Choose the grade", ["BWR", "BWP"], { optional: true })}
            ${f("dealer", "Dealer or shop name", 'data-label="the dealer or shop you bought from"')}
            ${f("purchased", "Invoice date", 'type="date" data-label="the invoice date"')}
            ${f("invoiceNo", "Invoice number", "", { optional: true })}
            <div class="field field--wide">
              <label for="r-invoice">Upload your invoice</label>
              <input class="input input--file" id="r-invoice" name="invoice" type="file" accept="image/*,application/pdf" required data-label="a photo or PDF of your invoice" aria-describedby="r-invoice-hint r-invoice-err">
              <p class="field__hint" id="r-invoice-hint">A clear photo or a PDF, up to 5 MB.</p>
              <p class="field__error" id="r-invoice-err" hidden></p>
            </div>
            <div class="field field--wide field--check">
              <label class="agree" for="r-consent"><input type="checkbox" id="r-consent" name="consent" value="yes" required data-label="the box to agree" aria-describedby="r-consent-err"><span>I confirm these details are correct and agree that Duratim may contact me about this warranty. <a href="privacy.html">Privacy notice</a></span></label>
              <p class="field__error" id="r-consent-err" hidden></p>
            </div>
          </div>
        </fieldset>
        <p class="hp" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></p>`;
}

/** Direct ways to reach the team, shown only for the details set in site.config.mjs. */
export function reachButtons(site) {
  const wa = String(site.whatsapp || "").replace(/\D/g, "");
  const items = [
    wa ? `<a class="btn btn--line btn--small reach__wa" href="https://wa.me/${wa}" rel="noopener">${CHAT}Talk to us on WhatsApp</a>` : "",
    site.phone ? `<a class="btn btn--line btn--small" href="${telHref(site.phone)}">Call ${h(site.phone)}</a>` : "",
  ].filter(Boolean);
  return items.length ? `<div class="reach">${items.join("")}</div>` : "";
}

/* ---------- Enquiry popup (every page except the contact page) ---------- */
export function enquiryDialog(site) {
  const connected = site.enquiryEndpoint || site.whatsapp || site.email;
  return `<dialog class="enq" id="enquiry-dialog" aria-labelledby="enq-pop-h">
  <div class="enq__in">
    <div class="enq__head">
      <div>
        <h2 class="h-sub" id="enq-pop-h" data-enquiry-title>Send an enquiry</h2>
        <p class="enq__sub" data-enquiry-sub>Tell us what you need. Our team will call you back.</p>
        <p class="enq__about" data-enquiry-about hidden></p>
      </div>
      <button class="iconbtn enq__close" type="button" data-enquire-close aria-label="Close the enquiry form">${CLOSE}</button>
    </div>
    ${connected ? "" : `<p class="notice enq__notice"><span><b>Preview mode.</b> This form isn’t connected to an inbox yet, so nothing is sent.</span></p>`}
    <form class="form" data-enquiry-form novalidate>
        ${enquiryFields("p", { compact: true })}
        <p class="notice notice--error" data-enquiry-error hidden></p>
        <div class="form__foot">
          <button class="btn btn--primary" type="submit">Send enquiry</button>
        </div>
    </form>
    <div data-enquiry-result aria-live="polite"></div>
    ${reachButtons(site)}
  </div>
</dialog>`;
}

/* ---------- Two always-reachable actions on phones ---------- */
export function quickbar() {
  return `<div class="quickbar" data-quickbar>
  <a class="quickbar__btn quickbar__btn--red" ${enquireAttrs("")}>Enquire now</a>
  <a class="quickbar__btn" href="warranty.html">Register warranty</a>
</div>`;
}

export { ARROW };
