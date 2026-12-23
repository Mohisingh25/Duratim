// Small helpers shared by the templates.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
export const SRC = join(here, "..");
const INLINE = join(SRC, "inline-svg"); // SVGs placed straight into the HTML
const IMG = join(SRC, "..", "site", "assets", "img"); // image files served by the website
const images = JSON.parse(readFileSync(join(SRC, "images.json"), "utf8"));

export const h = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const svgCache = new Map();
function rawSvg(root, rel) {
  const file = join(root, rel);
  if (!svgCache.has(file)) svgCache.set(file, readFileSync(file, "utf8").trim());
  return svgCache.get(file);
}

/** Inline an SVG file (so it can take the text colour and costs no extra request). */
export function inlineSvg(rel, attrs = 'aria-hidden="true" focusable="false"') {
  return rawSvg(INLINE, rel).replace("<svg ", `<svg ${attrs} `);
}
export const icon = (name) => inlineSvg(`icons/${name}.svg`);

/** Width and height of an SVG file, read from its viewBox. */
export function svgSize(rel) {
  const m = rawSvg(IMG, rel).match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  return { w: Math.round(+m[1]), h: Math.round(+m[2]), ratio: +m[1] / +m[2] };
}
export function svgImg(rel, alt, { cls = "", lazy = true } = {}) {
  const { w, h: hh } = svgSize(rel);
  return `<img src="assets/img/${rel}" alt="${h(alt)}" width="${w}" height="${hh}"${cls ? ` class="${cls}"` : ""}${lazy ? ' loading="lazy"' : ""} decoding="async">`;
}

const PHONE = "(max-width: 47.99rem)";
const photoSet = (name, im, ext) => im.widths.map((w) => `assets/img/photos/${name}-${w}.${ext} ${w}w`).join(", ");
/** The modern formats a photo exists in. Photos replaced in the admin page have no AVIF. */
const photoFormats = (im) => (im.formats || ["avif", "webp"]).filter((f) => f !== "jpg");
const photoSources = (name, im, sizes, media = "") => {
  const m = media ? ` media="${media}"` : "";
  const modern = photoFormats(im).map((f) => `<source${m} type="image/${f}" srcset="${photoSet(name, im, f)}" sizes="${sizes}">`);
  // a phone picture needs a last source of its own, or old browsers would show the computer one
  const last = media || !modern.length ? [`<source${m} type="image/jpeg" srcset="${modern.length ? `assets/img/photos/${name}-${im.jpg}.jpg ${im.jpg}w` : photoSet(name, im, "jpg")}" sizes="${sizes}">`] : [];
  return modern.concat(media || !modern.length ? last : []).join("");
};

/**
 * Responsive photo: AVIF, then WebP, then a JPEG for very old browsers.
 * `phone` names a second photo that phones get instead (used by the home page banner).
 */
export function picture(name, { sizes = "100vw", lazy = true, alt, focus, phone } = {}) {
  const im = images[name];
  if (!im) throw new Error(`Unknown photo "${name}"`);
  if (phone && !images[phone]) throw new Error(`Unknown photo "${phone}"`);
  const style = focus ? ` style="object-position:${focus}"` : "";
  return (
    `<picture>${phone ? photoSources(phone, images[phone], sizes, PHONE) : ""}${photoSources(name, im, sizes)}` +
    `<img src="assets/img/photos/${name}-${im.jpg}.jpg" width="${im.w}" height="${im.h}" alt="${h(alt ?? im.alt)}"${style}` +
    `${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"></picture>`
  );
}

/** A product wordmark placed in the page so it follows the day/night text colour. */
export function wordmark(id, name) {
  return inlineSvg(`wordmarks/${id}.svg`, `role="img" aria-label="${h(name)}" focusable="false"`);
}
export function wordmarkIsTall(id) {
  const m = rawSvg(INLINE, `wordmarks/${id}.svg`).match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  return +m[1] / +m[2] < 4.5;
}
/** Path of a photo's JPEG, for places that need one plain address (search engines, sharing). */
export function photoUrl(name) {
  return `assets/img/photos/${name}-${images[name].jpg}.jpg`;
}
/** <link rel="preload"> for the first photo on a page (and its phone version, if it has one). */
export function preloadPhoto(name, sizes, phone) {
  const link = (n, media) => {
    const im = images[n];
    const f = photoFormats(im)[0] || "jpg";
    return `<link rel="preload" as="image" type="image/${f === "jpg" ? "jpeg" : f}" imagesrcset="${photoSet(n, im, f)}" imagesizes="${sizes}"${media ? ` media="${media}"` : ""} fetchpriority="high">`;
  };
  return phone ? link(phone, PHONE) + "\n" + link(name, "(min-width: 48rem)") : link(name);
}

export const SUN =
  '<svg class="theme-toggle__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/></svg>';
export const MOON =
  '<svg class="theme-toggle__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z"/></svg>';
export const ARROW =
  '<svg class="range__go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7"/></svg>';
export const QR =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4"/><path d="M8 8h3v3H8zM13 8h3v3h-3zM8 13h3v3H8zM14 14h2v2h-2z"/></svg>';
export const REPLAY =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>';
export const TICK =
  '<svg class="yes" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Yes"><path d="m5 12.5 4.5 4.5L19 7"/></svg>';

export const telHref = (phone) => "tel:" + String(phone).replace(/[^\d+]/g, "");
export const mapsHref = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
