// Home-page sections and the enquiry popup. Used by pages.mjs and layout.mjs.
import { h, icon, svgImg, picture, wordmark, wordmarkIsTall, telHref, ARROW } from "./helpers.mjs";
import { technologies, products, standards, proof, testimonials, spaces, states, featureLabel } from "../content.mjs";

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
  return `<a class="${cls}" href="${h(site.brochure)}" download>${DOWNLOAD}Download brochure<span class="vh"> (PDF${site.brochureSize ? ", " + h(site.brochureSize) : ""})</span></a>`;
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

/* ---------- About: story, plant photo, promise ---------- */
export function aboutBlock(site) {
  return `<section class="section about-home" aria-labelledby="story-h">
  <div class="wrap about-home__grid">
    <div class="about-home__text">
      <h2 class="h-section" id="story-h">Our name is new. Our roots run deep.</h2>
      <p class="about-home__lead">Founded in ${h(site.founded)} and backed by three generations in the plywood industry, we began as specialists in core veneers, the layers at the very heart of every sheet.</p>
      <div class="prose">
        <p>That’s why we know, better than most, that great plywood is only as strong as its core. Duratim was born in the fertile land of Punjab, home to the agro-forestry timber that goes into every sheet we make.</p>
        <p>Today every sheet is made in our own fully automated plant in ${h(site.address.city)}, pressed four times and calibrated on both sides before it leaves.</p>
      </div>
      <a class="link" href="about.html">Read our story</a>
    </div>
    <div class="about-home__side">
      <figure class="photo-card" data-reveal="sheet">
        ${picture("plantation", { sizes: "(min-width: 62rem) 34rem, 92vw" })}
        <figcaption><b>Agro-forestry timber</b><span>Grown as a crop on farmland in ${h(site.address.state)}, then replanted</span></figcaption>
        <p class="photo-card__badge"><b>3</b><span>generations<br>in plywood</span></p>
      </figure>
      <div class="pledge">
        <h3 class="pledge__title">The Duratim promise</h3>
        <ul class="pledge__list" role="list">
          <li>${CHECK}<span><b>Both sides calibrated.</b> One uniform thickness, so there is no shimming and installation is faster.</span></li>
          <li>${CHECK}<span><b>Made by machines, not by chance.</b> Precision machinery controls every stage for consistency across large batches.</span></li>
          <li>${CHECK}<span><b>Tested before it leaves.</b> Every batch is checked in our own lab for bonding, thickness and boiling water resistance.</span></li>
        </ul>
      </div>
    </div>
  </div>
</section>`;
}

/* ---------- Product showcase: one large card per grade, swipe or use the arrows ---------- */
function gradeCard(p, i, site) {
  const feats = p.features.map((id) => `<li><span class="gcard__ficon">${icon(tech[id].icon)}</span>${h(featureLabel[id] && id === "pure" ? featureLabel[id] : tech[id].name)}</li>`).join("");
  return `<li class="gcard" id="grade-${p.id}" data-slide>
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
    <div class="head">
      <h2 class="h-section" id="range-h">Six grades, from 11 years to a lifetime</h2>
      <p>Every grade is calibrated on both sides. They differ in construction, bonding and how long they are covered. Swipe through them, or pick one.</p>
    </div>
    <nav class="showcase__tabs" aria-label="Grades">
      ${products.map((p, i) => `<a class="showcase__tab" href="#grade-${p.id}" data-go="${i}"${i === 0 ? ' aria-current="true"' : ""}>${h(p.name)}</a>`).join("\n      ")}
    </nav>
  </div>
  <ul class="showcase__track" role="list" tabindex="0" aria-label="Duratim grades">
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

/* ---------- Proof: guarantees, tests and standards ---------- */
export function proofBlock() {
  const groups = [...new Set(standards.map((s) => s.group))];
  return `<section class="section proof" aria-labelledby="proof-h">
  <div class="wrap">
    <div class="head">
      <h2 class="h-section" id="proof-h">What stands behind every sheet</h2>
      <p>A promise is only worth what backs it. These are the guarantees, tests and standards behind ours.</p>
    </div>
    <ul class="proof__grid" role="list">
      ${proof.map((f) => `<li class="proof__item"><h3><b>${h(f.figure)}</b> ${h(f.label)}</h3><p>${h(f.text)}</p></li>`).join("\n      ")}
    </ul>
    <div class="certs">
      <h3 class="certs__title">Standards and marks</h3>
      ${groups
        .map(
          (g) => `<div class="certs__group">
        <h4>${h(g)}</h4>
        <ul class="chips" role="list">${standards.filter((s) => s.group === g).map((s) => `<li><b>${h(s.code)}</b>${h(s.what)}</li>`).join("")}${g === groups[groups.length - 1] ? "<li><b>Make in India</b>Made in Hoshiarpur, Punjab</li>" : ""}</ul>
      </div>`
        )
        .join("\n      ")}
      <p class="certs__note">Have a sheet in front of you? <a class="link" href="warranty.html">Check that it is genuine</a></p>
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
    <div class="head">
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
          ${select("state", "State", "Choose a state", states.map((s) => `<option>${h(s)}</option>`).join(""))}
          ${compact ? "" : select("role", "I am a", "Choose one", ["Homeowner", "Architect or interior designer", "Contractor or carpenter", "Dealer or distributor", "Other"].map((r) => `<option>${r}</option>`).join(""))}
          ${select("product", "Grade you’re interested in", "Not sure yet", products.map((p) => `<option data-id="${p.id}">${h(p.name)}</option>`).join(""))}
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
        <h2 class="h-sub" id="enq-pop-h">Send an enquiry</h2>
        <p class="enq__sub">Tell us what you need. Our team will call you back.</p>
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
  <a class="quickbar__btn" href="warranty.html">Check warranty</a>
</div>`;
}

export { ARROW };
