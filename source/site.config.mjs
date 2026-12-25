// ─────────────────────────────────────────────────────────────────────────────
//  Duratim website settings
//  Edit the values below, then run:   node build.mjs
//  Everything in /site is regenerated from this file, content.mjs and templates/.
// ─────────────────────────────────────────────────────────────────────────────

export default {
  // Final address of the website (used for canonical links, sitemap and sharing previews).
  baseUrl: "https://www.duratimply.com",

  brand: "Duratim",
  brandLong: "Duratim Performance Ply",
  brandShort: "Duratim Ply", // what people type into Google; used in page titles
  tagline: "India’s truly calibrated plywood brand",
  founded: "2022",

  // Manufacturing unit, exactly as printed on the brochure.
  manufacturer: "Talwar Plywood Industries",
  address: {
    line1: "Vill. Sataur, Dasuya Road",
    city: "Hoshiarpur",
    state: "Punjab",
    country: "India",
    postalCode: "", // e.g. "146001"
  },
  mapsQuery: "Talwar Plywood Industries, Sataur, Dasuya Road, Hoshiarpur, Punjab, India",

  // ── Contact details ───────────────────────────────────────────────────────
  // Leave a value empty ("") and the website simply does not show that line.
  phone: "",     // e.g. "+91 98765 43210"
  whatsapp: "",  // digits only, with country code, e.g. "919876543210"
  email: "",     // e.g. "info@duratimply.com"
  hours: "",     // e.g. "Monday to Saturday, 9:30 am to 6:30 pm"
  social: {
    instagram: "", // full links, e.g. "https://www.instagram.com/duratimply"
    facebook: "",
    linkedin: "",
    youtube: "",
  },

  // ── Brochure download ─────────────────────────────────────────────────────
  // The PDF behind the "Download brochure" buttons. Replace the file to update it.
  // Leave empty ("") to remove the buttons.
  brochure: "assets/docs/duratim-brochure.pdf",

  // ── Image manager (/admin/) ───────────────────────────────────────────────
  // The GitHub repository the image manager saves to. It asks the admin for an
  // access token in the browser; no token is ever stored in these files.
  github: { owner: "duratimply", repo: "Duratim", branch: "main" },

  // ── Day / night view ──────────────────────────────────────────────────────
  // What a visitor sees before they use the switch in the header:
  //   "auto"  follow their phone or computer setting (day = light, night = dark)
  //   "dark"  always start in the night view      "light"  always start in the day view
  defaultTheme: "auto",

  // ── Where form data goes ──────────────────────────────────────────────────
  // Both forms save to the Google Sheet through this web app address (from Apps
  // Script, ends in /exec). Steps: README, "Connect the Google Sheet".
  // Left empty, the forms run in PREVIEW MODE and send nothing.
  enquiryEndpoint: "https://script.google.com/macros/s/AKfycbw6T9nK5Izfu9PtWXgZKr_Km06Obc3gGQMkSJhaPkXjzc4_oBkTS2OTizBgqqm68Vco/exec",
  warrantyEndpoint: "https://script.google.com/macros/s/AKfycbw6T9nK5Izfu9PtWXgZKr_Km06Obc3gGQMkSJhaPkXjzc4_oBkTS2OTizBgqqm68Vco/exec",

  // Extra fields added to every enquiry sent to enquiryEndpoint.
  // Some form services need an access key here, e.g. { access_key: "…" }.
  enquiryFields: {},
};
