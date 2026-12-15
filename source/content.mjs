// All product and technology copy, taken from the Duratim brochure.
// Edit text here, then run:  node build.mjs

export const technologies = [
  {
    id: "mattcore",
    tag: "Gap-free core",
    name: "MattCore",
    icon: "mattcore",
    short: "A solid, gap-free core before the face veneer goes on.",
    body: "Before the face veneer goes on, the core veneers are composed and hot-pressed into one solid, uniform Matt Ply base. This removes core gaps and overlaps, so the sheet stays flat, stable and evenly dense from edge to edge. The result is a surface that takes laminates and veneers cleanly, with no waviness showing through.",
  },
  {
    id: "quadpro",
    tag: "Pressed four times",
    name: "QuadPro Cycle",
    icon: "quadpro",
    short: "Four pressing stages lock the layers tighter.",
    body: "Every Duratim sheet passes through four pressing stages: a cold press for the composed core, a hot press to form the Matt Ply, a cold press, and a final hot press. Each stage locks the layers tighter, giving superior bonding, flatness and long-term dimensional stability.",
  },
  {
    id: "truecal",
    tag: "Calibrated on both sides",
    name: "TrueCal Calibration",
    icon: "truecal",
    short: "Both sides calibrated to one uniform thickness.",
    body: "Each sheet is calibrated on both sides by automated calibration machines to a precise, uniform thickness. Carpenters get perfectly flat panels with no packing or shimming, clean joints and neat edge banding.",
  },
  {
    id: "termiguard",
    tag: "Termite and borer treated",
    name: "TermiGuard",
    icon: "termiguard",
    short: "Every core veneer treated against termites and borers.",
    body: "Each sheet is made from hardwood that resists termites naturally. To make that protection lasting, every core veneer is treated with TermiGuard German technology. Termites and borers find no way in, so your furniture stays strong for years.",
  },
  {
    id: "firoguard",
    tag: "Fire-retardant grades",
    name: "FiroGuard",
    icon: "firoguard",
    short: "Fire retardant through the core, certified to IS 5509.",
    body: "Tested and certified to IS 5509, the Indian Standard for fire-retardant plywood. Treated through the core, not just the surface, to resist fire and slow its spread.",
  },
  {
    id: "boilguard",
    tag: "144-hour boil tested",
    name: "BoilGuard 144",
    icon: "boilguard",
    short: "144 hours in boiling water without delaminating.",
    body: "Every sheet is bonded with BWP-grade phenolic resin that stays strong in the toughest wet conditions. Tested for 144 hours in boiling water, double the 72-hour BWP benchmark, the layers stay firmly bonded without delaminating.",
  },
  {
    id: "pure",
    tag: "Low emission, E0/E1",
    name: "Pure E0/E1",
    icon: "pure-e1",
    short: "Low formaldehyde emission for cleaner indoor air.",
    body: "Duratim meets E0/E1 standards for formaldehyde emission, tested to BIS Standards. Low emissions mean better indoor air in bedrooms, kitchens and children’s rooms. Strong furniture shouldn’t cost you the air you breathe.",
  },
];

// Label used for the emission technology on product pages (the brochure's key-feature label).
export const featureLabel = { pure: "Pure E1", truecal: "TrueCal: both sides calibrated" };

export const process = [
  { title: "Cold press", note: "Composed core" },
  { title: "Hot press", note: "MattCore" },
  { title: "TrueCal", note: "100% calibration", key: true },
  { title: "Cold press", note: "" },
  { title: "Hot press", note: "" },
];

export const products = [
  {
    id: "magnum",
    tags: ["All seven technologies", "Fire retardant"],
    name: "Magnum",
    line: "A lifetime promise",
    grade: "All seven Duratim technologies",
    warrantyYears: null,
    warranty: "Lifetime",
    moneyBack: "500%",
    photo: "board-samples",
    focus: "50% 40%",
    summary: "The finest expression of everything we know about plywood, with all seven Duratim technologies in one sheet.",
    bestFor: "Plywood you choose once, for life",
    features: ["pure", "firoguard", "boilguard", "termiguard", "truecal", "quadpro", "mattcore"],
    body: [
      "Duratim Magnum is the finest expression of everything we know about plywood, the result of meticulous R&D crafted in our fully automated plant.",
      "Every panel is protected by TermiGuard, our advanced anti-termite treatment that uses a proprietary blend of environment-friendly chemicals to shield the wood against termites and borers. Its core of cross-bonded hardwood veneers delivers exceptional dimensional stability, so the panel resists warping and twisting over the years.",
      "Each sheet is made through the MattCore process, pressed at 140°C in our QuadPro Cycle and calibrated on both sides with TrueCal. It is bonded with resin developed in-house to meet E0 emission standards, among the lowest formaldehyde levels for interior plywood.",
      "Made from agro-forestry timber that is grown and harvested responsibly, and protected by FiroGuard and BoilGuard 144, Magnum is plywood you choose once, for life.",
    ],
  },
  {
    id: "dura-pro-fr",
    tags: ["Fire retardant", "BWP grade"],
    name: "Dura Pro FR",
    line: "Fire retardant BWP grade",
    grade: "Fire retardant, BWP grade",
    warrantyYears: 30,
    warranty: "30 years",
    moneyBack: "300%",
    photo: "kitchen-cabinets",
    focus: "50% 45%",
    summary: "Built for spaces where safety comes first: kitchens, offices, hotels, hospitals and public buildings.",
    bestFor: "Kitchens, offices, hotels, hospitals and public buildings",
    features: ["pure", "firoguard", "boilguard", "termiguard", "truecal", "quadpro", "mattcore"],
    body: [
      "Built for spaces where safety comes first: kitchens, offices, hotels, hospitals and public buildings.",
      "Dura Pro FR combines 100% hardwood construction with FiroGuard. Every core veneer is treated with fire-retardant chemicals that help the sheet resist catching fire and slow the spread of flames, certified to IS 5509.",
      "Its BWP-grade bond is proven by BoilGuard 144, so the layers hold strong even after 144 hours in boiling water. Every sheet is made with MattCore, pressed through the QuadPro Cycle and calibrated on both sides with TrueCal for a flat, uniform panel.",
      "With TermiGuard protection and Pure E1 low emissions, Dura Pro FR gives you strength, safety and peace of mind, backed by a 30-year warranty and our 300% money-back guarantee.",
    ],
  },
  {
    id: "dura-pro",
    tags: ["100% hardwood", "BWP grade"],
    name: "Dura Pro",
    line: "100% hardwood BWP grade plywood",
    grade: "100% hardwood, BWP grade",
    warrantyYears: 25,
    warranty: "25 years",
    moneyBack: "300%",
    photo: "staircase",
    focus: "50% 60%",
    summary: "Hardwood, through and through, for kitchens, bathrooms and monsoon-prone homes.",
    bestFor: "Kitchens, bathrooms and monsoon-prone homes",
    features: ["pure", "boilguard", "termiguard", "truecal", "quadpro", "mattcore"],
    body: [
      "Hardwood, through and through. Every layer of Dura Pro is made from selected hardwood veneers for superior strength, screw-holding and long life.",
      "Bonded with BWP-grade resin and tested by BoilGuard 144, Dura Pro stays firmly bonded in the toughest wet conditions. That makes it the right choice for kitchens, bathrooms and monsoon-prone homes.",
      "Each sheet is built on a MattCore base, pressed four times through the QuadPro Cycle and calibrated on both sides with TrueCal. Carpenters get a perfectly flat, uniform panel that takes laminates and veneers cleanly.",
      "TermiGuard keeps termites and borers out, and Pure E1 keeps emissions low for healthier indoor air. Dura Pro is backed by a 25-year warranty and our 300% money-back guarantee.",
    ],
  },
  {
    id: "elite",
    tags: ["Boiling water proof", "BWP grade"],
    name: "Elite",
    line: "100% boiling water proof plywood",
    grade: "100% boiling water proof",
    warrantyYears: 20,
    warranty: "20 years",
    moneyBack: "200%",
    photo: "kitchen-sink",
    focus: "50% 55%",
    summary: "True boiling water proof performance for kitchens, bathrooms and humid spaces.",
    bestFor: "Kitchens, bathrooms and humid spaces",
    features: ["pure", "boilguard", "termiguard", "truecal", "quadpro", "mattcore"],
    body: [
      "Elite brings true boiling water proof performance to every home.",
      "Bonded with BWP-grade resin and tested by BoilGuard 144, Elite holds its bond where ordinary plywood gives up: in kitchens, bathrooms and humid spaces.",
      "Every sheet is made with MattCore for a solid, even base, pressed through the QuadPro Cycle for strong bonding and flatness, and calibrated on both sides with TrueCal for uniform thickness from edge to edge.",
      "With TermiGuard protection against termites and borers, and Pure E1 low-emission bonding for safer indoor air, Elite is reliable performance you can build on, backed by a 20-year warranty and our 200% money-back guarantee.",
    ],
  },
  {
    id: "select-pro",
    tags: ["Hardwood", "BWR grade"],
    name: "Select Pro",
    line: "Hardwood construction, BWR grade",
    grade: "Hardwood construction, BWR grade",
    warrantyYears: 15,
    warranty: "15 years",
    moneyBack: "",
    photo: "slat-wall",
    focus: "50% 70%",
    summary: "Hardwood strength for wardrobes, beds, cabinets and everyday interiors.",
    bestFor: "Wardrobes, beds, cabinets and furniture in dry and moderately humid areas",
    features: ["truecal", "quadpro", "mattcore", "pure", "termiguard"],
    body: [
      "Select Pro is hardwood strength for everyday interiors.",
      "Built with hardwood construction and BWR-grade bonding, Select Pro is made for wardrobes, beds, cabinets and furniture in dry and moderately humid areas of the home.",
      "Every sheet starts with a MattCore base, is pressed through the QuadPro Cycle and is calibrated on both sides with TrueCal. The result is a flat, stable panel with uniform thickness that makes clean joinery and neat finishing easy.",
      "TermiGuard protects against termites and borers, while Pure E1 keeps formaldehyde emissions low. Select Pro is backed by a 15-year warranty.",
    ],
  },
  {
    id: "select",
    tags: ["Everyday furniture", "BWR grade"],
    name: "Select",
    line: "Alternate construction, BWR grade",
    grade: "Alternate construction, BWR grade",
    warrantyYears: 11,
    warranty: "11 years",
    moneyBack: "",
    photo: "living-room",
    focus: "50% 60%",
    summary: "The smart, dependable choice for wardrobes, shelving, beds and interior furniture.",
    bestFor: "Wardrobes, shelving, beds and interior furniture",
    features: ["truecal", "quadpro", "mattcore", "pure", "termiguard"],
    body: [
      "Select is the smart, dependable choice for everyday furniture.",
      "Its alternate construction balances hardwood layers with lighter core veneers, giving reliable strength at great value. BWR-grade bonding makes it well suited to wardrobes, shelving, beds and interior furniture.",
      "Like every Duratim sheet, Select is made with MattCore, pressed through the QuadPro Cycle and calibrated on both sides with TrueCal, so you get a flat, even panel every time.",
      "With TermiGuard protection and Pure E1 low emissions, Select brings Duratim quality to every home, backed by an 11-year warranty.",
    ],
  },
];

// Grade finder (products page) and the photo tiles on the home page: a room, a photo, and the grades the brochure recommends for it.
export const spaces = [
  {
    id: "kitchens",
    tile: "Kitchens",
    label: "Kitchens",
    photo: "kitchen-cabinets",
    text: "Steam, spills and heat are part of every kitchen. These grades are bonded with BWP-grade resin and tested for 144 hours in boiling water.",
    grades: ["dura-pro-fr", "dura-pro", "elite"],
  },
  {
    id: "humid",
    tile: "Bathrooms",
    label: "Bathrooms and humid spaces",
    photo: "kitchen-sink",
    text: "Where moisture never fully leaves, the bond is what matters. Both grades stay firmly bonded through BoilGuard 144 testing.",
    grades: ["dura-pro", "elite"],
  },
  {
    id: "furniture",
    tile: "Wardrobes and beds",
    label: "Wardrobes, beds and shelving",
    photo: "living-room",
    text: "For furniture in dry and moderately humid rooms. BWR-grade bonding and both-side calibration make clean joinery and neat finishing easy.",
    grades: ["select-pro", "select"],
  },
  {
    id: "public",
    tile: "Offices and hotels",
    label: "Offices, hotels and hospitals",
    photo: "interior-corridor",
    text: "Spaces where safety comes first need plywood that resists fire. Dura Pro FR is treated through the core and certified to IS 5509.",
    grades: ["dura-pro-fr"],
  },
  {
    id: "life",
    tile: "A home for life",
    label: "A home built for life",
    photo: "slat-wall",
    text: "Magnum carries all seven Duratim technologies and a lifetime warranty. It is plywood you choose once, for life.",
    grades: ["magnum"],
  },
];

export const standards = [
  { code: "IS 303", what: "Plywood for general purposes", group: "Indian Standards" },
  { code: "IS 710", what: "Marine plywood", group: "Indian Standards" },
  { code: "IS 1659", what: "Block boards", group: "Indian Standards" },
  { code: "IS 2202", what: "Wooden flush door shutters", group: "Indian Standards" },
  { code: "IS 5509", what: "Fire-retardant plywood", group: "Indian Standards" },
  { code: "E1", what: "Low formaldehyde emission class", group: "Emission and marks" },
  { code: "CE", what: "CE marking", group: "Emission and marks" },
];

// Home page: the facts behind the promise. Every figure here is from the brochure.
export const proof = [
  { figure: "Lifetime", label: "warranty on Magnum", text: "Every grade is covered in writing: from 11 years on Select to a lifetime on Magnum." },
  { figure: "500%", label: "money-back guarantee on Magnum", text: "Four grades carry a money-back guarantee: 500% on Magnum, 300% on Dura Pro FR and Dura Pro, 200% on Elite." },
  { figure: "144 hours", label: "in boiling water", text: "BWP grades are tested for 144 hours in boiling water, double the 72-hour BWP benchmark, without delaminating." },
  { figure: "Every batch", label: "tested in our own lab", text: "Bonding strength, thickness and boiling water resistance are checked in-house before a batch leaves the plant." },
];

// ─────────────────────────────────────────────────────────────────────────────
//  Testimonials
//  Add REAL feedback only, with the person's permission. The section appears on
//  the home page by itself as soon as this list has at least one entry, and stays
//  hidden while it is empty. Example of one entry:
//
//    { quote: "What they said, in their own words.", name: "Full name",
//      role: "Carpenter / Dealer / Architect / Homeowner", city: "City", grade: "dura-pro" },
//
//  `grade` is optional (one of the product ids above).
// ─────────────────────────────────────────────────────────────────────────────
export const testimonials = [];

// Indian states and union territories for the enquiry form.
export const states = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"];

// Sample warranty records used only while the site runs in preview mode
// (no warrantyEndpoint set). Replace with a real backend before launch.
export const sampleWarranties = [
  { code: "DTMG-7K4P-2Q9X", product: "magnum", batch: "MG-2611-014", manufactured: "2026-11", status: "registered",
    registration: { name: "Sample Customer", city: "Ludhiana", dealer: "Sample Ply House", purchaseDate: "2026-11-28", registeredOn: "2026-12-02" } },
  { code: "DTFR-3M8T-5W2A", product: "dura-pro-fr", batch: "FR-2611-032", manufactured: "2026-11", status: "unregistered" },
  { code: "DTDP-9C6R-1H7N", product: "dura-pro", batch: "DP-2610-108", manufactured: "2026-10", status: "unregistered" },
  { code: "DTEL-4X2J-8B5V", product: "elite", batch: "EL-2609-077", manufactured: "2026-09", status: "registered",
    registration: { name: "Sample Customer", city: "Jalandhar", dealer: "Sample Timber Traders", purchaseDate: "2026-10-06", registeredOn: "2026-10-09" } },
  { code: "DTSP-6N1Q-3Z8D", product: "select-pro", batch: "SP-2611-051", manufactured: "2026-11", status: "unregistered" },
  { code: "DTSL-2V9F-7K3M", product: "select", batch: "SL-2612-006", manufactured: "2026-12", status: "unregistered" },
];
