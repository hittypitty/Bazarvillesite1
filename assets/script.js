/* ===================== BAZARVILLE — sample catalogue & interactions ===================== */
/* Mark body as JS-enabled immediately so scroll-reveal CSS (scoped to body.js-reveal)
   only ever hides content when this script is actually running to reveal it again. */
document.body.classList.add("js-reveal");

// Any element marked .js-open-enquiry (the homepage/contact/privacy "Send
// WhatsApp Enquiry" CTA banners) opens the same structured enquiry
// form/modal as the header's WhatsApp icon, instead of jumping straight to
// a wa.me link — per Vikas's feedback that these should collect details on
// the site first. buildEnquiryModal()'s own submit handler is what opens
// WhatsApp afterwards, with the filled-in details. Delegated on document so
// it works for every current/future instance with no per-page wiring.
document.addEventListener("click", (e)=>{
  if(e.target.closest(".js-open-enquiry")) { e.preventDefault(); openEnquiryModal(); }
});

const img = (kw, seed) => `https://picsum.photos/seed/bzv${seed}/600/600`;

const DEFAULT_PRODUCTS = [
  {id:1,name:"Premium Cotton Polo Tee",cat:"T-Shirts",profession:"Corporate",purpose:"Employee Gifting",occasion:"Onboarding",brand:"Cello",moq:20,bulk:50,stock:true,
    img:[img("tshirt,polo",1),img("shirt,fold",11),img("apparel",21)],
    tiers:[{min:20,price:399},{min:50,price:349},{min:100,price:299},{min:500,price:259}],
    colors:["#1a1a1a","#c6f000","#2454a6","#fff"],sizes:["S","M","L","XL","XXL"]},
  {id:2,name:"Logo Embroidered Cap",cat:"Caps",profession:"Retail",purpose:"Promotional",occasion:"Store Launch",moq:50,bulk:100,stock:true,
    img:[img("cap,baseball",2),img("hat",12)],
    tiers:[{min:50,price:189},{min:100,price:159},{min:250,price:135}],
    colors:["#1a1a1a","#c6f000","#dc2634"],sizes:["Free Size"]},
  {id:3,name:"Steel Insulated Bottle 750ml",cat:"Bottles",profession:"IT / Tech",purpose:"Client Gifting",occasion:"Conference",brand:"Milton",moq:25,bulk:50,stock:true,
    img:[img("water,bottle,steel",3),img("flask",13)],
    tiers:[{min:25,price:449},{min:50,price:399},{min:100,price:349},{min:500,price:299}],
    colors:["#1a1a1a","#c6f000","#888"],sizes:["750ml"]},
  {id:4,name:"Canvas Tote Bag",cat:"Bags",profession:"Education",purpose:"Event Merchandise",occasion:"Annual Day",moq:50,bulk:100,stock:true,
    img:[img("tote,bag,canvas",4),img("bag",14)],
    tiers:[{min:50,price:99},{min:100,price:85},{min:500,price:69}],
    colors:["#efe6d8","#1a1a1a"],sizes:["Standard"]},
  {id:5,name:"6-in-1 Premium Pen Set",cat:"Corporate Gifts",profession:"Corporate",purpose:"Client Gifting",occasion:"Diwali",moq:20,bulk:50,stock:false,
    img:[img("pen,gift,set",5),img("stationery",15)],
    tiers:[{min:20,price:299},{min:50,price:259},{min:100,price:219}],
    colors:["#1a1a1a","#7c19e8"],sizes:["Standard"]},
  {id:6,name:"Ceramic Branded Mug",cat:"Mugs",profession:"Hospitality",purpose:"Client Gifting",occasion:"Anniversary",moq:30,bulk:75,stock:true,
    img:[img("ceramic,mug",6),img("coffee,mug",16)],
    tiers:[{min:30,price:149},{min:75,price:129},{min:200,price:109}],
    colors:["#fff","#1a1a1a","#c6f000"],sizes:["330ml"]},
  {id:7,name:"Laptop Backpack 30L",cat:"Bags",profession:"IT / Tech",purpose:"Employee Gifting",occasion:"Onboarding",moq:15,bulk:30,stock:true,
    img:[img("backpack,laptop",7),img("bagpack",17)],
    tiers:[{min:15,price:1199},{min:30,price:1049},{min:100,price:899}],
    colors:["#1a1a1a","#3a3a38"],sizes:["30L"]},
  {id:8,name:"Premium Diary & Pen Combo",cat:"Corporate Gifts",profession:"Corporate",purpose:"Client Gifting",occasion:"New Year",moq:25,bulk:50,stock:true,
    img:[img("diary,notebook",8),img("planner",18)],
    tiers:[{min:25,price:399},{min:50,price:349},{min:100,price:299}],
    colors:["#1a1a1a","#5c3a21"],sizes:["A5"]},
  {id:9,name:"Corporate Gift Hamper Box",cat:"Corporate Gifts",profession:"Corporate",purpose:"Client Gifting",occasion:"Diwali",moq:10,bulk:25,stock:true,
    img:[img("gift,box,hamper",9),img("giftbox",19)],
    tiers:[{min:10,price:899},{min:25,price:799},{min:100,price:699}],
    colors:["#c6f000","#1a1a1a"],sizes:["Standard"]},
  {id:10,name:"Metal Keychain with Logo",cat:"Keychains",profession:"Retail",purpose:"Promotional",occasion:"Store Launch",moq:100,bulk:200,stock:true,
    img:[img("keychain,metal",10),img("keyring",20)],
    tiers:[{min:100,price:59},{min:200,price:49},{min:1000,price:39}],
    colors:["#c0c0c0","#1a1a1a"],sizes:["Standard"]},
  {id:11,name:"Automatic Umbrella",cat:"Umbrellas",profession:"Hospitality",purpose:"Client Gifting",occasion:"Monsoon Launch",moq:25,bulk:50,stock:true,
    img:[img("umbrella",22),img("rain,umbrella",23)],
    tiers:[{min:25,price:349},{min:50,price:299},{min:100,price:259}],
    colors:["#1a1a1a","#2454a6","#c6f000"],sizes:["Standard"]},
  {id:12,name:"10000mAh Power Bank",cat:"Corporate Gifts",profession:"IT / Tech",purpose:"Employee Gifting",occasion:"Annual Day",moq:20,bulk:40,stock:false,
    img:[img("powerbank,tech",24),img("charger",25)],
    tiers:[{min:20,price:699},{min:40,price:629},{min:100,price:549}],
    colors:["#1a1a1a","#fff"],sizes:["10000mAh"]},
  {id:13,name:"Zip-Up Hoodie",cat:"T-Shirts",profession:"Education",purpose:"Event Merchandise",occasion:"Annual Day",moq:20,bulk:40,stock:true,
    img:[img("hoodie",26),img("sweatshirt",27)],
    tiers:[{min:20,price:799},{min:40,price:699},{min:100,price:599}],
    colors:["#1a1a1a","#63685f","#c6f000"],sizes:["S","M","L","XL"]},
  {id:14,name:"Magnetic Name Badge",cat:"Badges",profession:"Corporate",purpose:"Employee Gifting",occasion:"Onboarding",moq:50,bulk:100,stock:true,
    img:[img("nametag,badge",28),img("badge,id",29)],
    tiers:[{min:50,price:79},{min:100,price:65},{min:500,price:52}],
    colors:["#c0c0c0","#ffd700"],sizes:["Standard"]},
  {id:15,name:"Desk Organizer Set",cat:"Corporate Gifts",profession:"Corporate",purpose:"Employee Gifting",occasion:"Onboarding",moq:15,bulk:30,stock:true,
    img:[img("desk,organizer",30),img("office,desk",31)],
    tiers:[{min:15,price:549},{min:30,price:489},{min:100,price:419}],
    colors:["#5c3a21","#1a1a1a"],sizes:["Standard"]},
  {id:16,name:"Custom Cotton Cap (Snapback)",cat:"Caps",profession:"Education",purpose:"Event Merchandise",occasion:"Annual Day",moq:50,bulk:100,stock:true,
    img:[img("snapback,cap",32),img("cap,logo",33)],
    tiers:[{min:50,price:169},{min:100,price:145},{min:250,price:119}],
    colors:["#1a1a1a","#fff","#c6f000"],sizes:["Free Size"]}
];

const DEFAULT_COLLECTIONS = [
  {name:"Diwali Corporate Gifting",tag:"32 products",img:img("diwali,gift",40)},
  {name:"New Employee Welcome Kits",tag:"18 products",img:img("welcome,kit",41)},
  {name:"Tech Conference Swag",tag:"24 products",img:img("tech,conference",42)},
  {name:"Client Appreciation Hampers",tag:"15 products",img:img("hamper,gift",43)},
  {name:"Campus Annual Day Merch",tag:"21 products",img:img("college,event",44)},
  {name:"Hospitality Branding Kit",tag:"12 products",img:img("hotel,branding",45)},
  {name:"Retail Store Launch Pack",tag:"19 products",img:img("retail,store",46)},
  {name:"Healthcare Staff Essentials",tag:"14 products",img:img("healthcare,staff",47)},
];

// Default Purpose/Occasion lists — shown on the live site's filters and in
// the admin product form's dropdowns. Admin can add more from the product
// form (see admin.js "+ Add new purpose/occasion") — those get saved into
// SETTINGS.purposes/occasions in Supabase and merged with these defaults.
const DEFAULT_PURPOSES = [
  "Client Gifts","Employee / Staff Gifts","Office & Workplace","Corporate Events",
  "Awards & Recognition","Onboarding / Joining Kits","Marketing & Promotion",
  "Branding & Corporate Identity","Conferences / Seminars / Workshops",
  "Dealer / Distributor Gifts","Employee Appreciation","Welcome / Gift Kits",
  "Festive Gifting","Travel / Utility Gifting","Team / Group Gifting"
];
const DEFAULT_OCCASIONS = [
  "Diwali","New Year","Holi","Raksha Bandhan","Christmas","Eid","Independence Day",
  "Republic Day","Company Anniversary","Annual Day","Product Launch","Corporate Events",
  "Conferences & Exhibitions","Employee Joining / Onboarding","Employee Recognition & Awards",
  "Employee Farewell","Client / Dealer Meets","Team Outings & Celebrations"
];

// Hand-built keyword/phrase → taxonomy map for "smart" search (no AI, plain
// JS lookups only). Keys are common everyday phrases an Indian B2B-gifting
// buyer might type into the nav search box; values are the exact
// profession/purpose/occasion strings already used across PROFESSIONS /
// SETTINGS.purposes / SETTINGS.occasions. initFilters() below uses this to
// widen search results to taxonomy matches, in addition to (not instead of)
// the existing literal name/cat/profession substring match.
const SEARCH_SYNONYMS = {
  "office gift": ["Corporate", "Office & Workplace"],
  "office": ["Corporate", "Office & Workplace"],
  "corporate gift": ["Corporate", "Corporate Events"],
  "corporate gifting": ["Corporate", "Corporate Events", "Client Gifts"],
  "employee gift": ["Employee / Staff Gifts", "Employee Appreciation"],
  "employee gifting": ["Employee / Staff Gifts", "Employee Appreciation"],
  "staff gift": ["Employee / Staff Gifts"],
  "diwali gift": ["Diwali", "Festive Gifting"],
  "diwali gifting": ["Diwali", "Festive Gifting"],
  "festive gift": ["Festive Gifting", "Diwali", "New Year", "Holi"],
  "wedding gift": ["Wedding"],
  "new joinee": ["Onboarding / Joining Kits", "Employee Joining / Onboarding"],
  "new joiner": ["Onboarding / Joining Kits", "Employee Joining / Onboarding"],
  "joining kit": ["Onboarding / Joining Kits", "Employee Joining / Onboarding"],
  "onboarding": ["Onboarding / Joining Kits", "Employee Joining / Onboarding"],
  "welcome kit": ["Onboarding / Joining Kits", "Welcome / Gift Kits"],
  "client gift": ["Client Gifts", "Client / Dealer Meets"],
  "client gifting": ["Client Gifts", "Client / Dealer Meets"],
  "dealer gift": ["Dealer / Distributor Gifts", "Client / Dealer Meets"],
  "distributor gift": ["Dealer / Distributor Gifts"],
  "award": ["Awards & Recognition", "Employee Recognition & Awards"],
  "recognition": ["Awards & Recognition", "Employee Recognition & Awards"],
  "conference": ["Conferences / Seminars / Workshops", "Conferences & Exhibitions"],
  "seminar": ["Conferences / Seminars / Workshops"],
  "workshop": ["Conferences / Seminars / Workshops"],
  "promotional": ["Marketing & Promotion", "Product Launch"],
  "promotion": ["Marketing & Promotion", "Product Launch"],
  "marketing": ["Marketing & Promotion", "Branding & Corporate Identity"],
  "branding": ["Branding & Corporate Identity"],
  "product launch": ["Product Launch"],
  "store launch": ["Product Launch", "Retail"],
  "anniversary": ["Company Anniversary"],
  "farewell": ["Employee Farewell"],
  "team outing": ["Team Outings & Celebrations", "Team / Group Gifting"],
  "team gift": ["Team / Group Gifting"],
  "group gift": ["Team / Group Gifting"],
  "travel gift": ["Travel / Utility Gifting"],
  "it gift": ["IT / Tech"],
  "tech gift": ["IT / Tech"],
  "college gift": ["Education"],
  "school gift": ["Education"],
  "hospital gift": ["Healthcare"],
  "hotel gift": ["Hospitality"],
  "shop gift": ["Retail"],
  "factory gift": ["Manufacturing"],
  "bank gift": ["Finance"]
};

// Default chips for the homepage "Questions" ticker — admin can replace
// these any time from Admin → Site Settings → Homepage quick questions.
const DEFAULT_HOMEPAGE_QUESTIONS = [
  "What can I get under ₹500?",
  "What can I get under ₹5,000?",
  "Best gifts for employee onboarding?",
  "Diwali gifting ideas on a budget?",
  "What's trending for client gifting?",
  "How can we help you today?"
];

const DEFAULT_SETTINGS = {
  whatsappNumber: "919827869031",
  brandColor: "#c6f000",
  brandFont: "inter",
  animationLevel: "subtle",
  purposes: DEFAULT_PURPOSES,
  occasions: DEFAULT_OCCASIONS,
  customProfessions: [],
  homepageQuestions: DEFAULT_HOMEPAGE_QUESTIONS,
  // Empty by default — the homepage banner (.hq-banner) shows a clean
  // on-brand gradient + tagline until an admin uploads a real photo from
  // Site Settings, rather than a random stock placeholder.
  heroImages: []
};

// Font presets for the admin "Site font" picker. Every family here is already
// preloaded via the Google Fonts <link> in every page's <head>, so switching
// is instant — nothing is fetched at runtime. admin.js reads this same list
// to render the swatches.
const FONT_PRESETS = [
  {id:"inter",        label:"Inter (Default)", body:'"Inter",system-ui,sans-serif',        heading:'"Plus Jakarta Sans","Inter",sans-serif'},
  {id:"poppins",       label:"Poppins",         body:'"Poppins",sans-serif',                heading:'"Poppins",sans-serif'},
  {id:"manrope",       label:"Manrope",         body:'"Manrope",sans-serif',                heading:'"Manrope",sans-serif'},
  {id:"sora",          label:"Sora",            body:'"Sora",sans-serif',                   heading:'"Sora",sans-serif'},
  {id:"work-sans",     label:"Work Sans",       body:'"Work Sans",sans-serif',              heading:'"Work Sans",sans-serif'},
  {id:"space-grotesk", label:"Space Grotesk",   body:'"Space Grotesk",sans-serif',          heading:'"Space Grotesk",sans-serif'}
];

// PRODUCTS/COLLECTIONS/SETTINGS are populated asynchronously from Supabase
// once the page loads (see the DOMContentLoaded handler near the bottom of
// this file). They start empty/default so nothing throws before that load
// finishes.
let PRODUCTS = [];
let COLLECTIONS = [];
let SETTINGS = DEFAULT_SETTINGS;

// BASE_PROFESSIONS is the built-in preset list (with icons). Admin can add
// further custom professions from the product form ("+ Add new profession")
// — those are saved as plain names in SETTINGS.customProfessions and merged
// in here with a generic icon. PROFESSIONS itself is a `let` (not `const`)
// so refreshProfessionsList() can recompute it once SETTINGS has loaded.
const BASE_PROFESSIONS = [
  {name:"Corporate",icon:"💼"},{name:"IT / Tech",icon:"💻"},{name:"Education",icon:"🎓"},
  {name:"Healthcare",icon:"🩺"},{name:"Retail",icon:"🛍️"},{name:"Hospitality",icon:"🏨"},
  {name:"Manufacturing",icon:"🏭"},{name:"Finance",icon:"📊"}
];
let PROFESSIONS = BASE_PROFESSIONS.slice();
function refreshProfessionsList(){
  const custom = (SETTINGS.customProfessions || []).filter(name =>
    name && !BASE_PROFESSIONS.some(p => p.name.toLowerCase() === name.toLowerCase())
  );
  PROFESSIONS = BASE_PROFESSIONS.concat(custom.map(name => ({name, icon:"🏷️"})));
}

// Admin can save a product as "draft" (e.g. mid-edit, not ready to show
// customers). Draft/Publish only ever hides a product from PUBLIC listing
// grids — the admin Products table always shows every product regardless
// of status, so this helper is only used in the public-facing render paths
// below, never applied to the shared PRODUCTS array itself.
function publishedProducts(){ return PRODUCTS.filter(p => (p.status||"published") === "published"); }

const money = n => "₹" + n.toLocaleString("en-IN");
// If a product ever ends up with no pricing tiers (e.g. saved from Admin
// with every tier row cleared/invalid), p.tiers[0] used to be undefined —
// every caller then crashed on ".price" (money(), sort-by-price, the
// budget filter, product cards...), which silently broke whatever feature
// touched that product next, with no visible error for the shopper. Fall
// back to a safe ₹0 tier instead of throwing.
const SAFE_TIER_FALLBACK = {min:1, price:0};
function tierFor(p, qty){
  const tiers = (p && Array.isArray(p.tiers) && p.tiers.length) ? p.tiers : [SAFE_TIER_FALLBACK];
  let applicable = tiers[0];
  for(const t of tiers){ if(qty >= t.min) applicable = t; }
  return applicable;
}
/* Printing options may carry an extra per-piece price, stored as "Name::250" (admin → Edit Product → Printing options). */
function printName(s){ return String(s).split("::")[0]; }
function printExtra(s){ const n = Number(String(s).split("::")[1]); return n>0 ? n : 0; }
function colorName(p, hex){ return (p && p.colorNames && p.colorNames[hex]) || ""; }
function ref(){ return "BZV-" + Math.random().toString(36).slice(2,6).toUpperCase() + Date.now().toString().slice(-4); }

/* ---------- broken image fallback ----------
   If a product's image link ever goes stale (expired Dropbox token, deleted
   file, etc.) a plain <img> just shows a blank/broken gap that's easy for a
   site visitor to miss. This swaps a failed image for a neutral inline-SVG
   "photo unavailable" placeholder so the gap is immediately visible instead
   of silently invisible — read-only, it never touches any stored data. */
const T = (u,w,q)=> (window.BazDS && BazDS.thumb) ? BazDS.thumb(u,w,q) : u;
/* Responsive images: phone-sized + larger versions of the same photo, the browser picks the right one */
const SS = (u,ws,sizes)=> `srcset="${ws.map(w=>T(u,w)+" "+w+"w").join(", ")}" sizes="${sizes}"`;
const IMG_FALLBACK_SVG = "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <rect width="400" height="400" fill="#f1f1ee"/>
    <g fill="none" stroke="#c7c7bd" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
      <rect x="70" y="110" width="260" height="190" rx="14"/>
      <circle cx="150" cy="170" r="22"/>
      <path d="M70 265l70-70 55 55 45-40 90 85"/>
    </g>
    <text x="200" y="335" font-family="Arial, sans-serif" font-size="20" fill="#9a9a90" text-anchor="middle">Photo unavailable</text>
  </svg>`
);
function imgFallback(el){
  if(!el || el.src === IMG_FALLBACK_SVG) return;
  el.removeAttribute("srcset"); el.removeAttribute("sizes"); // fallbacks below must win over any srcset candidate
  // CDN thumbnail failed? retry once with the original full-size URL first.
  try{
    const u = new URL(el.src);
    if(u.hostname === "images.weserv.nl" && !el.dataset.triedOrig){
      el.dataset.triedOrig = "1"; el.src = u.searchParams.get("url"); return;
    }
  }catch(e){}
  el.src = IMG_FALLBACK_SVG;
  el.classList.add("img-fallback");
  el.alt = "Photo unavailable";
}
window.imgFallback = imgFallback;

/* ---------- card badges (computed from real product data, never fabricated) ----------
   Rule (documented per client ask — simple & defensible):
   - "Best Value" = within products sharing this product's profession, this
     product has the lowest per-unit price at its top (largest-quantity)
     pricing tier — the cheapest a buyer can land per piece in that bucket.
   - "Popular" = this product has the most pricing tiers of any product in the
     catalogue (ties → whichever is encountered first) — more tiers means the
     catalogue team modelled demand across more quantity ranges, a proxy for
     it being a frequently-quoted SKU.
   - "Trending" = among in-stock products, this one has the steepest bulk
     discount (% drop from its first tier price to its last tier price) — a
     real, computable pricing-curve signal, not a random flag.
   Priority when a product qualifies for more than one: Best Value > Popular
   > Trending. At most one badge shows per card. */
// Reads x.tiers directly (not via tierFor) for every product on every card
// render, so a single product saved with no valid tiers (e.g. from Admin
// with every tier row cleared) used to throw here and silently break
// rendering for the WHOLE grid it was in — search, sort and filters all
// looked "broken" with no visible error. safeTiers() guarantees at least
// one ₹0 tier so this never crashes on bad data again.
const safeTiers = x => (x && Array.isArray(x.tiers) && x.tiers.length) ? x.tiers : [{min:1, price:0}];
function computeCardBadge(p){
  if(!PRODUCTS.length) return null;
  // Admin can manually pin the Trending badge on a specific product (Admin →
  // product modal → ★ Trending, next to Status). That's a deliberate human
  // call, so it wins over every auto-computed signal below.
  if(p.trending) return {emoji:"🔥", label:"Trending"};
  const group = PRODUCTS.filter(x=>x.profession===p.profession);
  const unitPriceAt = x=> { const t = safeTiers(x); return t[t.length-1].price; };
  const bestValue = group.reduce((best,x)=> unitPriceAt(x) < unitPriceAt(best) ? x : best, group[0]);
  if(p.id === bestValue.id) return {emoji:"💰", label:"Best Value"};

  const maxTiers = Math.max(...PRODUCTS.map(x=>safeTiers(x).length));
  const popular = PRODUCTS.find(x=>safeTiers(x).length===maxTiers);
  if(popular && p.id === popular.id) return {emoji:"⭐", label:"Popular"};

  const discountPct = x=>{
    const t = safeTiers(x);
    const first = t[0].price, last = t[t.length-1].price;
    return first>0 ? (first-last)/first : 0;
  };
  const inStock = PRODUCTS.filter(x=>x.stock);
  if(inStock.length){
    const trending = inStock.reduce((best,x)=> discountPct(x) > discountPct(best) ? x : best, inStock[0]);
    if(p.id === trending.id) return {emoji:"🔥", label:"Trending"};
  }
  return null;
}

/* ---------- product card ---------- */
// Card info block styled closer to Myntra's listing cards: a small
// category "eyebrow" above the title (like a brand name), and a price
// line with a Myntra-style orange "(Save X%)" annotation.
// NOTE: deliberately NOT a struck-through fake "MRP" — this catalogue has
// no single-piece/MRP concept anywhere (the product page's own tier table
// only ever shows real quantity-break prices), and in the common case
// where a product's first tier starts right at its MOQ, the "current"
// price and that first-tier price are the SAME number — a strikethrough
// there would literally read "₹399 ₹399 (0% OFF)", which is both
// pointless and the kind of fake-discount dark pattern worth avoiding.
// Instead, offPct is the real, computable price drop between a product's
// first tier and its best (highest-quantity) tier — "how much cheaper it
// gets if you order more" — labelled clearly as a bulk saving, not a
// discount off the price shown.
// A product with no real price (all tiers missing or ₹0) never shows a price anywhere — enquiry via WhatsApp only.
function hasPrice(p){ const t = Array.isArray(p && p.tiers) ? p.tiers : []; return t.some(x=>x && Number(x.price)>0); }
function productCard(p){
  const t = tierFor(p, p.moq);
  const wished = isWishlisted(p.id);
  const badge = computeCardBadge(p);
  const compared = inCompare(p.id);
  const tiers = safeTiers(p);
  const firstPrice = tiers[0].price, lastPrice = tiers[tiers.length-1].price;
  const offPct = (tiers.length>1 && firstPrice>lastPrice && firstPrice>0) ? Math.round((firstPrice-lastPrice)/firstPrice*100) : 0;
  // A product saved in Admin with no price tiers at all (or every tier left
  // at ₹0) falls back to SAFE_TIER_FALLBACK (₹0) inside tierFor()/safeTiers()
  // purely so the rest of the page doesn't crash — but showing a real
  // shopper "₹0 / pc" on the card reads as a broken/free product, which is
  // worse than just admitting pricing isn't set yet. Detect that exact case
  // here and show "Price on request" instead; this is a data gap (the
  // product needs tiers added in Admin), not something the storefront can
  // invent a number for.
  const rawTiers = Array.isArray(p.tiers) ? p.tiers : [];
  const hasPricing = rawTiers.length>0 && rawTiers.some(x=>x && x.price>0);
  return `<div class="pcard-wrap" data-pid="${p.id}"><div class="pcard tilt">
    <a href="${BazDS.productPath(p)}"><div class="pimg"><img src="${T(p.img[0],480)}" ${SS(p.img[0],[240,360,480,720],"(max-width:640px) 48vw, (max-width:1000px) 32vw, 280px")} alt="${String(p.name).replace(/"/g,"&quot;")} with custom logo print" loading="lazy" decoding="async" width="480" height="480" onerror="imgFallback(this)"></div></a>
    <div class="pbody">
      ${p.profession? `<span class="pcat">${p.profession}</span>` : ""}
      <h3><a href="${BazDS.productPath(p)}" title="${String(p.name).replace(/"/g,'&quot;')}">${p.name}</a></h3>
      ${hasPricing ? `
      <div class="pprice-row">
        <span class="pprice">${money(t.price)}</span><small class="pprice-unit">/ pc</small>
        ${offPct>0? `<span class="poff">(Save up to ${offPct}%)</span>` : ""}
      </div>
      <div class="pprice-note">starting price</div>` : `
`}
      <div class="pfoot">
        <span class="moqtag">MOQ ${p.moq} pcs${p.stock?'':' · <b class="pcard-oos">Out of stock</b>'}</span>
        <a class="pcard-ask" href="${waLink(p, p.moq)}" target="_blank" rel="noopener" title="Ask us on WhatsApp" aria-label="Ask us on WhatsApp about ${String(p.name).replace(/"/g,'&quot;')}"><svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.4-1.1-2.7 0-1.3.7-1.9.9-2.2.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.4-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4z"/></svg></a>
      </div>
    </div>
  </div></div>`;
}
function waLink(p, qty, printOpt, color, size, extra){
  const t = tierFor(p, qty);
  const unit = t.price + (Number(extra)||0);
  const colorLine = color ? `%0AColour: ${colorName(p,color)||color}` : "";
  const sizeLine = size ? `%0ASize: ${size}` : "";
  const printLine = printOpt ? `%0APrinting option: ${printOpt}` : "";
  const msg = `Hi Bazarville! I'm interested in *${p.name}* (Ref: ${ref()}).%0AQuantity: ${qty} pcs${colorLine}${sizeLine}${printLine}${hasPrice(p)?`%0AApplicable price: ${money(unit)}/pc`:""}%0AProduct link: ${encodeURIComponent("https://www.bazarville.com"+BazDS.productPath(p))}%0APlease share more details.`;
  return `https://wa.me/${SETTINGS.whatsappNumber||"919827869031"}?text=${msg}`;
}

function renderGrid(target, list){
  const el = document.querySelector(target); if(!el) return;
  el.innerHTML = list.map(productCard).join("");
  // the first row is on screen straight away: load it now (not lazily) and ahead of everything else
  el.querySelectorAll(".pimg img").forEach((im,i)=>{ if(i<4){ im.loading="eager"; im.setAttribute("fetchpriority","high"); } });
  attachTilt(el.querySelectorAll(".tilt"));
}

/* ---------- 3D tilt on mousemove ---------- */
function attachTilt(nodes){
  nodes.forEach(card=>{
    card.addEventListener("mousemove", e=>{
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left)/r.width - .5;
      const y = (e.clientY - r.top)/r.height - .5;
      const m = getTiltMult();
      card.style.transform = `translateY(-6px) rotateY(${x*4*m}deg) rotateX(${-y*4*m}deg) translateZ(4px)`;
    });
    card.addEventListener("mouseleave", ()=>{ card.style.transform = "rotateY(0) rotateX(0) translateZ(0)"; });
  });
}

/* ---------- collections ---------- */
function renderCollections(target, list=COLLECTIONS){
  const el = document.querySelector(target); if(!el) return;
  if(target === "#collGrid"){
    const sec = document.querySelector("#collections");
    const hp = (typeof SETTINGS !== "undefined" && SETTINGS && SETTINGS.homepage) || {};
    if(sec) sec.style.display = (!list || !list.length || hp.showCollections === false) ? "none" : "";
  }
  el.innerHTML = list.map(c=>`<a class="coll" href="collection.html?name=${encodeURIComponent(c.name)}"><img src="${T(c.img,640)}" ${SS(c.img,[320,480,640,960],"(max-width:640px) 90vw, (max-width:1000px) 45vw, 400px")} alt="${c.name}" loading="lazy" decoding="async"><div class="ov"><b>${c.name}</b><span>${c.tag}</span></div></a>`).join("");
}

// Prev/next arrow buttons for the "Trending Products" slider (#collGrid is a
// native scroll-snap track — see .collections in style.css — these buttons
// are just a mouse/desktop convenience on top of the touch swipe that
// already works for free). Scrolls by roughly one card + gap each click, and
// hides whichever arrow has nothing left to scroll to.
function initCollSlider(){
  const track = document.querySelector("#collGrid");
  const prev = document.querySelector("#collArrowPrev");
  const next = document.querySelector("#collArrowNext");
  if(!track || !prev || !next) return;
  const scrollStep = ()=> (track.querySelector(".coll")?.offsetWidth || 260) + 20;
  const updateArrows = ()=>{
    const maxScroll = track.scrollWidth - track.clientWidth;
    prev.classList.toggle("hide", track.scrollLeft <= 4);
    next.classList.toggle("hide", track.scrollLeft >= maxScroll - 4);
  };
  prev.addEventListener("click", ()=> track.scrollBy({left:-scrollStep(), behavior:"smooth"}));
  next.addEventListener("click", ()=> track.scrollBy({left:scrollStep(), behavior:"smooth"}));
  track.addEventListener("scroll", updateArrows, {passive:true});
  // Cards render async (after COLLECTIONS/PRODUCTS load), so the track's
  // scrollWidth isn't final yet on this tick — check again shortly after.
  updateArrows();
  setTimeout(updateArrows, 500);
  window.addEventListener("resize", updateArrows);
}

/* ---------- filters (products.html) ---------- */
function initFilters(){
  const grid = document.querySelector("#productGrid");
  if(!grid) return;

  // Build the Profession chips / Purpose / Occasion dropdowns from the live
  // taxonomy (PROFESSIONS + SETTINGS.purposes/occasions) instead of the
  // static placeholder options in products.html — so anything an admin adds
  // from the product form ("+ Add new purpose/occasion/profession") shows up
  // here automatically, with no HTML edits needed.
  const chipRow = document.querySelector(".chiprow");
  if(chipRow){
    chipRow.innerHTML = `<span class="fchip active" data-profession="All">All</span>` +
      PROFESSIONS.map(pr=>`<span class="fchip" data-profession="${pr.name}">${pr.name}</span>`).join("");
  }
  const purposeSelectEl = document.querySelector("#purposeSelect");
  if(purposeSelectEl){
    purposeSelectEl.innerHTML = `<option value="All">All purposes</option>` +
      (SETTINGS.purposes||DEFAULT_PURPOSES).map(v=>`<option value="${v}">${v}</option>`).join("");
  }
  const occasionSelectEl = document.querySelector("#occasionSelect");
  if(occasionSelectEl){
    occasionSelectEl.innerHTML = `<option value="All">All occasions</option>` +
      (SETTINGS.occasions||DEFAULT_OCCASIONS).map(v=>`<option value="${v}">${v}</option>`).join("");
  }

  const state = {profession:"All",purpose:"All",occasion:"All",qty:1,sort:"relevance",q:""};
  const params = new URLSearchParams(location.search);
  if(params.get("profession")) state.profession = params.get("profession");
  if(params.get("cat")) state.cat = params.get("cat");
  if(params.get("purpose")) state.purpose = params.get("purpose");
  if(params.get("occasion")) state.occasion = params.get("occasion");
  if(params.get("q")) state.q = params.get("q").trim();

  // Category chips (same list the POS shows: All + every product category) — one tap filters the grid.
  const catBar = document.querySelector("#catBar");
  function renderCatBar(){
    if(!catBar) return;
    const cats = [...new Set(publishedProducts().map(p=>p.cat).filter(Boolean))].sort();
    catBar.innerHTML = [`<button type="button" data-c="" class="${!state.cat?"active":""}">All</button>`]
      .concat(cats.map(c=>`<button type="button" data-c="${c.replace(/"/g,"&quot;")}" class="${state.cat===c?"active":""}">${c}</button>`)).join("");
    const on = catBar.querySelector("button.active"); if(on && catBar.scrollWidth>catBar.clientWidth) catBar.scrollLeft = Math.max(0, on.offsetLeft - 40);
  }
  if(catBar) catBar.addEventListener("click", e=>{ const b=e.target.closest("button"); if(!b) return; state.cat = b.dataset.c; apply(); });

  function apply(){
    renderCatBar();
    let list = publishedProducts();
    if(state.cat) list = list.filter(p=>p.cat===state.cat);
    if(state.profession && state.profession!=="All") list = list.filter(p=>p.profession===state.profession);
    if(state.purpose && state.purpose!=="All") list = list.filter(p=>(p.purposes&&p.purposes.length?p.purposes:[p.purpose]).includes(state.purpose));
    if(state.occasion && state.occasion!=="All") list = list.filter(p=>(p.occasions&&p.occasions.length?p.occasions:[p.occasion]).includes(state.occasion));
    if(state.q){
      // Natural-language-ish queries (the hero search bar's own placeholder
      // suggests "eco-friendly gifts under ₹500…") used to be matched as ONE
      // whole phrase, so unless a product literally contained that entire
      // string nothing came back — a 3+ word query almost always returned
      // zero results. Tokenising the query and matching word-by-word (union
      // across tokens, ranked by how many tokens hit) fixes that without any
      // real AI/model call — still plain lookups against SEARCH_SYNONYMS
      // plus the profession/purpose/occasion values themselves.
      const STOPWORDS = new Set([
        "a","an","the","for","with","under","over","below","above","around","near","to","of","in","on","at",
        "and","or","my","me","i","want","need","looking","look","find","show","some","any","please",
        "gift","gifts","product","products","item","items","that","this","these","those","is","are","what","can","get","good","best"
      ]);
      // A query like "products under 1000" or "gifts under ₹500" is really
      // TWO signals: a price ceiling, and (sometimes) no product keyword at
      // all once "products"/"gifts"/"under" are stripped as stopwords and
      // "1000" as a bare number. That used to leave zero search tokens, which
      // fell back to literal-matching the ENTIRE raw phrase — a match that
      // almost never succeeds — so "products under 1000" always returned 0
      // results even though 11 of 16 products are under ₹1000. Detect an
      // explicit price ceiling in the text (under/below/less than/upto/max,
      // optionally with ₹/Rs) and apply it the same way as the sidebar's
      // "Budget per piece" field, instead of silently failing on it.
      const priceCeilingMatch = state.q.toLowerCase().match(/(?:under|below|less\s*than|upto|up\s*to|max|<=?)\s*[₹$]?\s*(\d[\d,]*)/);
      const impliedBudget = priceCeilingMatch ? Number(priceCeilingMatch[1].replace(/,/g,"")) : null;

      const rawTokens = state.q.toLowerCase().replace(/[₹$,]/g," ").split(/[^a-z0-9+]+/i).filter(Boolean);
      const tokens = rawTokens.filter(t=>!STOPWORDS.has(t) && !/^\d+$/.test(t));
      // If every token got stripped (query was e.g. just "under 500"), that
      // means the whole query was noise words/numbers around a price — not a
      // product keyword at all, so don't filter by text (impliedBudget below
      // still narrows the list); falling back to matching the raw phrase
      // almost never succeeds and used to silently zero out the results.
      const searchTokens = tokens;

      const taxonomyValuesForToken = (token)=>{
        const vals = new Set();
        Object.keys(SEARCH_SYNONYMS).forEach(key=>{
          if(key.includes(token) || token.includes(key)) SEARCH_SYNONYMS[key].forEach(v=>vals.add(v));
        });
        PROFESSIONS.forEach(pr=>{ if(pr.name.toLowerCase().includes(token) || token.includes(pr.name.toLowerCase())) vals.add(pr.name); });
        (SETTINGS.purposes||DEFAULT_PURPOSES).forEach(v=>{ if(v.toLowerCase().includes(token) || token.includes(v.toLowerCase())) vals.add(v); });
        (SETTINGS.occasions||DEFAULT_OCCASIONS).forEach(v=>{ if(v.toLowerCase().includes(token) || token.includes(v.toLowerCase())) vals.add(v); });
        return vals;
      };

      const scoreProduct = (p)=>{
        const literalHaystacks = [p.name, p.cat, p.profession, ...(p.professions||[]), ...(p.purposes||[]), ...(p.occasions||[])]
          .filter(Boolean).map(h=>h.toLowerCase());
        const taxonomyHaystack = [p.profession, p.purpose, p.occasion, ...(p.professions||[]), ...(p.purposes||[]), ...(p.occasions||[])].filter(Boolean);
        let score = 0;
        searchTokens.forEach(token=>{
          if(literalHaystacks.some(h=>h.includes(token))) score += 2; // literal match ranks above taxonomy-only
          else{
            const taxVals = taxonomyValuesForToken(token);
            if(taxVals.size && taxonomyHaystack.some(v=>taxVals.has(v))) score += 1;
          }
        });
        return score;
      };

      if(searchTokens.length){
        list = list.map(p=>({p, score:scoreProduct(p)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.p);
      }
      if(impliedBudget){
        list = list.filter(p=> tierFor(p, state.qty||1).price <= impliedBudget);
      }
    }
    // The filter is labelled "Budget per piece (₹)" — it was comparing the
    // TOTAL order cost (per-piece price × quantity) against that number,
    // so e.g. qty 10 + budget 500 silently required ₹50/piece and matched
    // almost nothing. Compare the per-piece price itself, and apply this
    // independent of quantity (quantity still only changes which pricing
    // slab/tier the per-piece price is read from).
    if(state.budget && state.budget < 999999){
      list = list.filter(p=> tierFor(p, state.qty||1).price <= state.budget);
    }
    if(state.sort==="price-asc") list.sort((a,b)=>tierFor(a,a.moq).price-tierFor(b,b.moq).price);
    if(state.sort==="price-desc") list.sort((a,b)=>tierFor(b,b.moq).price-tierFor(a,a.moq).price);
    if(state.sort==="moq-asc") list.sort((a,b)=>a.moq-b.moq);
    if(state.sort==="newest") list.sort((a,b)=>b.id-a.id);
    document.querySelector("#resultCount").textContent = list.length + " products";
    renderGrid("#productGrid", list);
  }

  document.querySelectorAll("[data-profession]").forEach(chip=>chip.addEventListener("click",()=>{
    document.querySelectorAll("[data-profession]").forEach(c=>c.classList.remove("active"));
    chip.classList.add("active"); state.profession = chip.dataset.profession; apply();
  }));
  const purposeSel = document.querySelector("#purposeSelect");
  if(purposeSel) purposeSel.addEventListener("change",()=>{ state.purpose = purposeSel.value; apply(); });
  const occasionSel = document.querySelector("#occasionSelect");
  if(occasionSel) occasionSel.addEventListener("change",()=>{ state.occasion = occasionSel.value; apply(); });
  const sortSel = document.querySelector("#sortSelect");
  if(sortSel) sortSel.addEventListener("change",()=>{ state.sort = sortSel.value; apply(); });
  const qtyInput = document.querySelector("#qtyFilter");
  const budgetInput = document.querySelector("#budgetFilter");
  if(qtyInput) qtyInput.addEventListener("input",()=>{ state.qty = Number(qtyInput.value)||1; apply(); });
  if(budgetInput) budgetInput.addEventListener("input",()=>{ state.budget = Number(budgetInput.value)||999999; apply(); });

  // "Shop by Budget" nav link lands here as products.html?focus=budget — pop
  // the filters panel open (it's collapsed by default on mobile) and draw
  // attention straight to the budget field instead of making the visitor
  // hunt for it.
  if(params.get("focus")==="budget" && budgetInput){
    const panel = document.querySelector(".filters");
    if(panel) panel.classList.add("open");
    setTimeout(()=>{ budgetInput.scrollIntoView({behavior:"smooth", block:"center"}); budgetInput.focus(); }, 150);
  }

  if(state.profession!=="All"){
    const activeChip = document.querySelector(`[data-profession="${state.profession}"]`);
    if(activeChip){ document.querySelectorAll("[data-profession]").forEach(c=>c.classList.remove("active")); activeChip.classList.add("active"); }
  }
  if(purposeSel && state.purpose) purposeSel.value = state.purpose;
  if(occasionSel && state.occasion) occasionSel.value = state.occasion;
  apply();

  const filterToggle = document.querySelector(".filter-toggle");
  const filtersPanel = document.querySelector(".filters");
  if(filterToggle && filtersPanel) filterToggle.addEventListener("click",()=>filtersPanel.classList.toggle("open"));

  // Mobile bottom-bar Sort — a small bottom sheet instead of the (now
  // hidden-on-mobile) native <select id="sortSelect">. Picking an option
  // just sets that same select's value and fires "change" on it, so the
  // existing sortSel listener above does the actual sorting — no sorting
  // logic duplicated here.
  const sortBtn = document.querySelector("#mabSortBtn");
  const sortSheet = document.querySelector("#sortSheet");
  const sortBackdrop = document.querySelector("#sortSheetBackdrop");
  if(sortBtn && sortSheet && sortBackdrop && sortSel){
    const syncActiveOpt = ()=>{
      sortSheet.querySelectorAll(".sort-sheet-opt").forEach(o=>o.classList.toggle("active", o.dataset.val === sortSel.value));
    };
    const openSheet = ()=>{ syncActiveOpt(); sortSheet.classList.add("show"); sortBackdrop.classList.add("show"); document.body.style.overflow = "hidden"; };
    const closeSheet = ()=>{ sortSheet.classList.remove("show"); sortBackdrop.classList.remove("show"); document.body.style.overflow = ""; };
    sortBtn.addEventListener("click", openSheet);
    sortBackdrop.addEventListener("click", closeSheet);
    document.querySelector("#sortSheetClose")?.addEventListener("click", closeSheet);
    sortSheet.querySelectorAll(".sort-sheet-opt").forEach(opt=>{
      opt.addEventListener("click", ()=>{
        sortSel.value = opt.dataset.val;
        sortSel.dispatchEvent(new Event("change"));
        closeSheet();
      });
    });
    syncActiveOpt();
  }
}

/* ---------- navbar search (present on every page's header) ----------
   A persistent rounded search bar from tablet width up; Enter (or the ⌕
   button) sends the visitor to products.html?q=... which initFilters()
   above reads and filters by on name/category/profession. On products.html
   itself it just re-runs the filter in place instead of reloading the page.
   Below 640px there isn't room for brand + nav links + a full bar + the
   wishlist/account icons, so the bar stays collapsed to just the round ⌕
   icon there (CSS) and expands in place on tap. */
function initNavSearch(){
  const btn = document.querySelector("#navSearchBtn");
  const input = document.querySelector("#navSearchInput");
  if(!btn || !input) return;
  const wrap = input.closest(".nav-search");

  const onProductsPage = /products\.html$/.test(location.pathname) || document.querySelector("#productGrid");
  const params = new URLSearchParams(location.search);
  const qParam = params.get("q");
  if(qParam){ input.value = qParam; if(wrap) wrap.classList.add("open"); }

  function runSearch(){
    const q = input.value.trim();
    if(!q) return;
    if(onProductsPage){
      // Already on the products listing — update the URL in place and reload
      // it so initFilters() re-runs and picks the new ?q= term up.
      const url = new URL(location.href);
      url.searchParams.set("q", q);
      location.href = url.toString();
    }else{
      location.href = "products.html?q=" + encodeURIComponent(q);
    }
  }

  // Mobile: a proper full-width search bar under the header (the header icon alone was too small to notice).
  const hdr = document.querySelector("header.nav");
  if(hdr && !document.querySelector(".m-search")){
    const m = document.createElement("form");
    m.className = "m-search"; m.setAttribute("role","search");
    m.innerHTML = '<input type="search" class="m-search-input" placeholder="Search products…" aria-label="Search products" enterkeyhint="search"><button type="submit" aria-label="Search">Search</button>';
    hdr.insertAdjacentElement("afterend", m);
    const mi = m.querySelector("input"); if(qParam) mi.value = qParam;
    m.addEventListener("submit", e=>{ e.preventDefault(); input.value = mi.value; runSearch(); });
  }

  btn.addEventListener("click", ()=>{
    // On a collapsed (mobile) bar, the first tap just expands it instead of
    // submitting an empty search — harmless no-op on the desktop/tablet
    // layout, where the bar is already open and this condition never holds.
    if(wrap && !wrap.classList.contains("open") && !input.value.trim()){
      wrap.classList.add("open");
      input.focus();
      return;
    }
    runSearch();
  });
  input.addEventListener("blur", ()=>{
    if(wrap && !input.value.trim()) wrap.classList.remove("open");
  });
  input.addEventListener("keydown", (e)=>{
    if(e.key === "Enter"){ e.preventDefault(); runSearch(); }
    else if(e.key === "Escape"){ input.value=""; input.blur(); }
  });
}

/* ---------- per-product SEO: <title>/meta description + JSON-LD Product schema.
   The JSON-LD block is what lets AI answer engines (and Google's rich results)
   read the price/availability/name correctly instead of guessing from prose. */
function applyProductSeo(p){
  const setKw = v=>{ let k=document.querySelector('meta[name="keywords"]'); if(!k){ k=document.createElement("meta"); k.name="keywords"; document.head.appendChild(k); } k.setAttribute("content", v); };
  const lowestTier = Math.min(...safeTiers(p).map(t=>t.price).filter(x=>x>0), Infinity);
  const title = p.metaTitle || `${p.name} – Bulk Order with Logo | Bazarville`;
  const desc = p.metaDescription || `${p.name} for corporate gifting in bulk across India. MOQ ${p.moq} pcs${isFinite(lowestTier)?`, bulk price from ₹${lowestTier}/pc`:""}, logo printing, design proof before dispatch. Enquire on WhatsApp.`;
  document.title = title;
  let metaDesc = document.querySelector('meta[name="description"]');
  if(!metaDesc){ metaDesc = document.createElement("meta"); metaDesc.name = "description"; document.head.appendChild(metaDesc); }
  metaDesc.setAttribute("content", desc);
  if(p.meta_keywords){ setKw(p.meta_keywords); }
  // canonical + social tags per product (the page is product.html?id=N, so each id gets its own canonical)
  const setHead = (sel, make, attr, val)=>{ let el=document.head.querySelector(sel); if(!el){ el=make(); document.head.appendChild(el); } el.setAttribute(attr, val); };
  const pUrl = "https://www.bazarville.com" + BazDS.productPath(p);
  const pImg = (p.img && p.img[0]) ? (/^https?:/.test(p.img[0]) ? p.img[0] : "https://www.bazarville.com/"+p.img[0].replace(/^\//,"")) : "https://www.bazarville.com/assets/og-image.png";
  setHead('link[rel="canonical"]', ()=>{const e=document.createElement("link"); e.rel="canonical"; return e;}, "href", pUrl);
  [["og:title",title],["og:description",desc],["og:url",pUrl],["og:image",pImg],["og:type","product"]].forEach(([k,v])=>
    setHead(`meta[property="${k}"]`, ()=>{const e=document.createElement("meta"); e.setAttribute("property",k); return e;}, "content", v));
  setHead('meta[name="twitter:image"]', ()=>{const e=document.createElement("meta"); e.name="twitter:image"; return e;}, "content", pImg);

  let ld = document.querySelector('script[type="application/ld+json"]#pd-jsonld');
  if(!ld){ ld = document.createElement("script"); ld.type = "application/ld+json"; ld.id = "pd-jsonld"; document.head.appendChild(ld); }
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: desc,
    image: p.img,
    category: p.cat,
    url: pUrl,
    brand: {"@type":"Brand", name:"Bazarville"},
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: Math.min(...safeTiers(p).map(t=>t.price)),
      highPrice: Math.max(...safeTiers(p).map(t=>t.price)),
      availability: p.stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
    }
  });
}

/* ---------- SEO landing pages (/corporate-gifting-india, /custom-water-bottles-bulk-india, ...): a product grid filtered by data attributes ---------- */
function initLandingPage(){
  const el = document.querySelector("#lpGrid"); if(!el) return;
  const kws = (el.dataset.kw||"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean);
  const max = Number(el.dataset.max)||0, occ = (el.dataset.occ||"").toLowerCase();
  const low = p=> Math.min(...safeTiers(p).map(t=>t.price).filter(x=>x>0), Infinity);
  let list = publishedProducts();
  if(max) list = list.filter(p=> low(p) < max);
  if(kws.length || occ){
    const hit = list.filter(p=>{
      const hay = [p.name,p.cat,p.brand].concat(p.tags||[]).join(" ").toLowerCase();
      const byKw = kws.some(k=>hay.includes(k));
      const occs = (p.occasions&&p.occasions.length?p.occasions:[p.occasion]).map(x=>String(x||"").toLowerCase());
      return byKw || (occ && occs.includes(occ));
    });
    list = hit;
  }
  list.sort((a,b)=> (b.stock?1:0)-(a.stock?1:0));
  if(!list.length){
    const more = document.querySelector("#lpMore"); if(more) more.hidden = false;
    el.innerHTML = '<p style="grid-column:1/-1">New products for this range are being added. Raise an enquiry and we will share options that fit your quantity and budget.</p>';
    return;
  }
  renderGrid("#lpGrid", list.slice(0,24));
  const more = document.querySelector("#lpMore"); if(more) more.hidden = false;
}

/* ---------- cart (localStorage — no backend needed until checkout) ---------- */
const CART_KEY = "bzv_cart";
function getCart(){ try{ return JSON.parse(localStorage.getItem(CART_KEY))||[]; }catch(e){ return []; } }
function setCart(items){
  try{ localStorage.setItem(CART_KEY, JSON.stringify(items)); }catch(e){ /* private browsing etc — cart just won't persist */ }
  renderAccountBadge();
}
function addToCart(item){
  const cart = getCart();
  const existing = cart.find(c=>c.productId===item.productId && c.color===item.color && c.size===item.size && c.printOption===item.printOption);
  if(existing) existing.qty += item.qty; else cart.push(item);
  setCart(cart);
}
function updateCartQty(idx, qty){ const cart=getCart(); if(cart[idx]){ cart[idx].qty = Math.max(1, qty); setCart(cart); } }
function removeFromCart(idx){ const cart=getCart(); cart.splice(idx,1); setCart(cart); }
function cartCount(){ return getCart().reduce((s,c)=>s+c.qty,0); }
function cartSubtotal(){ return getCart().reduce((s,c)=>s+c.qty*c.price,0); }

/* ---------- wishlist (localStorage — guest-friendly, no login needed) ----------
   Feature #2 "Phase 1 — UX" wishlist. A plain array of product ids in
   localStorage, mirroring the existing cart pattern above, so it works for
   guests too and needs zero backend changes. */
const WISHLIST_KEY = "bazarville_wishlist";
function getWishlist(){ try{ return JSON.parse(localStorage.getItem(WISHLIST_KEY))||[]; }catch(e){ return []; } }
function setWishlist(ids){
  try{ localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids)); }catch(e){ /* private browsing etc — wishlist just won't persist */ }
  renderWishBadge();
  // keep every heart icon currently on screen (card, product page, quick view) in sync
  document.querySelectorAll("[data-wish-id]").forEach(btn=>{
    const id = Number(btn.dataset.wishId);
    const on = ids.includes(id);
    btn.classList.toggle("active", on);
    const icon = btn.querySelector(".wish-icon"); if(icon) icon.textContent = on ? "❤️" : "🤍";
    const label = btn.querySelector(".wish-label"); if(label) label.textContent = on ? "Wishlisted" : "Add to Wishlist";
    btn.title = on ? "Remove from wishlist" : "Add to wishlist";
  });
}
function isWishlisted(id){ return getWishlist().includes(id); }
function toggleWishlist(id){
  const list = getWishlist();
  const idx = list.indexOf(id);
  if(idx>-1) list.splice(idx,1); else list.push(id);
  setWishlist(list);
  return list.includes(id);
}
// Vikas asked to remove the wishlist (❤️) icon from the header nav — this
// used to inject a .wishbtn into every .navactions bar. The wishlist
// *feature* itself stays fully intact (heart buttons on product cards,
// quick view and the product page still save/toggle via toggleWishlist(),
// and wishlist.html still works for anyone who lands there directly) —
// only the dedicated nav icon/badge is gone. If an older page load already
// has a stray .wishbtn in its nav (shouldn't happen, but harmless to guard
// against), this cleans it up instead of leaving it half-wired.
function renderWishBadge(){
  document.querySelectorAll(".navactions .wishbtn").forEach(el=>el.remove());
}

/* ---------- compare (sessionStorage — a "currently comparing" set, not meant
   to persist across sessions, per the wishlist item's own spec) ---------- */
const COMPARE_KEY = "bazarville_compare";
const COMPARE_MAX = 4;
function getCompare(){ try{ return JSON.parse(sessionStorage.getItem(COMPARE_KEY))||[]; }catch(e){ return []; } }
function setCompare(ids){
  try{ sessionStorage.setItem(COMPARE_KEY, JSON.stringify(ids)); }catch(e){ /* private browsing etc */ }
  renderCompareBar();
  document.querySelectorAll("[data-cmp-id]").forEach(inp=>{ inp.checked = ids.includes(Number(inp.dataset.cmpId)); });
}
function inCompare(id){ return getCompare().includes(id); }
/** Returns true if the id ended up added/removed as asked; false (and leaves
 *  the set unchanged) if adding would exceed COMPARE_MAX — the caller can use
 *  this to revert a checkbox's checked state. */
function toggleCompare(id){
  const list = getCompare();
  const idx = list.indexOf(id);
  if(idx>-1){ list.splice(idx,1); setCompare(list); return true; }
  if(list.length >= COMPARE_MAX){ alert(`You can compare up to ${COMPARE_MAX} products at a time.`); return false; }
  list.push(id);
  setCompare(list);
  return true;
}
function renderCompareBar(){
  const ids = getCompare();
  let bar = document.querySelector("#compareBar");
  if(ids.length < 2){ if(bar) bar.classList.remove("show"); return; }
  if(!bar){
    bar = document.createElement("div");
    bar.id = "compareBar";
    bar.className = "compare-bar";
    document.body.appendChild(bar);
  }
  bar.innerHTML = `<span>${ids.length} product${ids.length>1?'s':''} selected</span>
    <a class="btn btn-lime btn-sm" href="compare.html?ids=${ids.join(',')}">Compare (${ids.length}) →</a>
    <button type="button" class="compare-clear" id="compareClearBtn" title="Clear compare">✕</button>`;
  bar.classList.add("show");
  bar.querySelector("#compareClearBtn").addEventListener("click", ()=>setCompare([]));
}

/* ---------- recently viewed (localStorage, capped at 10, most-recent-first) ---------- */
const RECENTLY_VIEWED_KEY = "bazarville_recently_viewed";
function pushRecentlyViewed(id){
  try{
    let list = JSON.parse(localStorage.getItem(RECENTLY_VIEWED_KEY))||[];
    list = list.filter(x=>x!==id);
    list.unshift(id);
    list = list.slice(0,10);
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(list));
  }catch(e){ /* private browsing etc */ }
}
function getRecentlyViewed(){ try{ return JSON.parse(localStorage.getItem(RECENTLY_VIEWED_KEY))||[]; }catch(e){ return []; } }
function initRecentlyViewedSection(){
  const grid = document.querySelector("#recentlyViewedGrid");
  const section = document.querySelector("#recentlyViewedSection");
  if(!grid || !section) return;
  // On product.html itself, never show the product currently being viewed in its own row.
  const currentId = BazDS.pageProductId();
  const ids = getRecentlyViewed().filter(id=>id!==currentId);
  const list = ids.map(id=>PRODUCTS.find(p=>p.id===id)).filter(Boolean).slice(0,8);
  if(!list.length){ section.style.display = "none"; return; }
  section.style.display = "";
  renderGrid("#recentlyViewedGrid", list);
}

/* ---------- header "WhatsApp Enquiry" form modal ----------
   Replaces the old profile/account icon in the header (Vikas's feedback).
   Collects name/phone/email/product/quantity/deadline, saves a best-effort
   copy to the enquiries CRM table (so it still shows up in Admin even if the
   customer never actually sends the WhatsApp message), then opens WhatsApp
   with everything formatted into one message — same wa.me pattern used by
   every other enquiry button on the site. */
function buildEnquiryModal(){
  if(document.querySelector("#enquiryModal")) return;
  const modal = document.createElement("div");
  modal.id = "enquiryModal";
  modal.className = "qv-modal";
  modal.innerHTML = `<div class="qv-backdrop"></div><div class="qv-box" role="dialog" aria-modal="true" style="max-width:480px">
    <button type="button" class="qv-close" aria-label="Close">✕</button>
    <h2 style="margin-bottom:4px">WhatsApp Enquiry</h2>
    <p class="ad-hint" style="margin-bottom:18px">Fill this in and we'll open WhatsApp with your details ready to send to our team.</p>
    <form id="enquiryForm">
      <div class="enq-field"><label>Name *</label><input type="text" id="enqName" required placeholder="Your full name"></div>
      <div class="enq-field"><label>Phone number *</label><input type="tel" id="enqPhone" required placeholder="10-digit mobile number"></div>
      <div class="enq-field"><label>What product are you looking for? *</label><textarea id="enqProduct" required placeholder="e.g. Black keychain - 5 pcs" rows="2"></textarea><small class="enq-hint">Write the product and quantity together, like: Black keychain - 5 pcs</small></div>
      <div class="enq-field"><label>Order deadline</label><input type="date" id="enqDeadline"></div>
      <div aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden"><label>Website</label><input type="text" id="enqWebsite" name="website" tabindex="-1" autocomplete="off"></div>
      <button type="submit" class="btn btn-wa" style="width:100%;margin-top:6px"><svg class='ic' viewBox='0 0 24 24' aria-hidden='true'><path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'/></svg> Send via WhatsApp</button>
    </form>
  </div>`;
  document.body.appendChild(modal);
  modal.querySelector(".qv-backdrop").addEventListener("click", closeEnquiryModal);
  modal.querySelector(".qv-close").addEventListener("click", closeEnquiryModal);
  modal.querySelector("#enquiryForm").addEventListener("submit", (e)=>{
    e.preventDefault();
    const name = document.querySelector("#enqName").value.trim();
    const phone = document.querySelector("#enqPhone").value.trim();
    const product = document.querySelector("#enqProduct").value.trim();
    const deadlineRaw = document.querySelector("#enqDeadline").value;
    const deadline = deadlineRaw ? new Date(deadlineRaw+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}) : "";
    if(!name || !phone || !product) return; // required fields — the inputs' own "required" already stops this in practice

    // Best-effort CRM copy — never blocks or delays the WhatsApp redirect below.
    BazDS.submitGeneralEnquiry({name, phone, product, deadline, hp: (document.querySelector("#enqWebsite")||{}).value}).catch(()=>{});

    const lines = [
      "Hi Bazarville! I'd like to raise an enquiry — here are my details:",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Requirement: ${product}`,
      deadline ? `Order deadline: ${deadline}` : null
    ].filter(Boolean).join("\n");
    window.open(`https://wa.me/${SETTINGS.whatsappNumber||"919827869031"}?text=${encodeURIComponent(lines)}`, "_blank", "noopener");
    closeEnquiryModal();
    e.target.reset();
  });
  document.addEventListener("keydown", (e)=>{ if(e.key==="Escape") closeEnquiryModal(); });
}
function closeEnquiryModal(){
  const modal = document.querySelector("#enquiryModal");
  if(modal) modal.classList.remove("show");
  document.body.classList.remove("qv-open");
}
function openEnquiryModal(){
  buildEnquiryModal();
  document.querySelector("#enquiryModal").classList.add("show");
  document.body.classList.add("qv-open");
}

/* ---------- quick view modal (shared rendering, no product.html duplication) ---------- */
function buildQuickViewModal(){
  if(document.querySelector("#quickViewModal")) return;
  const modal = document.createElement("div");
  modal.id = "quickViewModal";
  modal.className = "qv-modal";
  modal.innerHTML = `<div class="qv-backdrop"></div><div class="qv-box" role="dialog" aria-modal="true"><button type="button" class="qv-close" aria-label="Close quick view">✕</button><div class="qv-body"></div></div>`;
  document.body.appendChild(modal);
  modal.querySelector(".qv-backdrop").addEventListener("click", closeQuickView);
  modal.querySelector(".qv-close").addEventListener("click", closeQuickView);
  document.addEventListener("keydown", (e)=>{ if(e.key==="Escape") closeQuickView(); });
}
function closeQuickView(){
  const modal = document.querySelector("#quickViewModal");
  if(modal) modal.classList.remove("show");
  document.body.classList.remove("qv-open");
}
function openQuickView(id){
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p) return;
  buildQuickViewModal();
  const modal = document.querySelector("#quickViewModal");
  const body = modal.querySelector(".qv-body");
  const t = tierFor(p, p.moq);
  const wished = isWishlisted(p.id);
  body.innerHTML = `
    <div class="qv-grid">
      <div class="qv-gallery">
        <div class="qv-gallery-main"><img id="qvMainImg" src="${T(p.img[0],800)}" alt="${p.name}" onerror="imgFallback(this)"></div>
        <div class="qv-thumbs">${p.img.map((src,i)=>`<img src="${T(src,160)}" loading="lazy" class="${i===0?'active':''}" data-src="${src}" onerror="imgFallback(this)">`).join("")}</div>
      </div>
      <div class="qv-info">
        <span class="pd-cat">${p.profession}</span>
        <h2>${p.name}</h2>
        ${hasPrice(p)?`<div class="pd-price" style="margin:8px 0">${money(t.price)} <span>/ piece</span></div>
        <table class="tier-table">${safeTiers(p).map(tr=>`<tr><td>${tr.min}+ pcs</td><td>${money(tr.price)}</td></tr>`).join("")}</table>`:""}
${p.colors.length?`        <div class="opt-title">Colour</div>
        <div class="swatches" id="qvSwatches">${p.colors.map((c,i)=>`<span class="swatch ${i===0?'active':''}" style="background:${c}" data-c="${i}" title="${colorName(p,c)}"></span>`).join("")}</div>`:""}
        ${(p.sizes&&p.sizes.length)? `<div class="opt-title">Size</div><div class="sizerow" id="qvSizes">${p.sizes.map((s,i)=>`<span class="sizebtn ${i===0?'active':''}" data-s="${i}">${s}</span>`).join("")}</div>` : ""}
        <div class="pd-rating" id="qvStock" style="margin-top:12px"></div>
        <p class="ad-hint" style="margin-top:14px">MOQ ${p.moq} pcs • Bulk enquiry from ${p.bulk} pcs</p>
        <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;align-items:center">
          <a class="btn btn-wa btn-sm" id="qvWaBtn" target="_blank" href="${waLink(p, p.moq)}"><svg class='ic' viewBox='0 0 24 24' aria-hidden='true'><path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'/></svg> WhatsApp Enquiry</a>
          <a class="btn btn-primary btn-sm" href="${BazDS.productPath(p)}">View full details →</a>
        </div>
      </div>
    </div>`;
  body.querySelectorAll(".qv-thumbs img").forEach(th=>th.addEventListener("click",()=>{
    body.querySelectorAll(".qv-thumbs img").forEach(x=>x.classList.remove("active"));
    th.classList.add("active"); body.querySelector("#qvMainImg").src = T(th.dataset.src,800);
  }));
  // Keep the WhatsApp enquiry link's message in sync with whichever colour/size
  // is currently picked, so it reaches Vikas's team with the right details.
  function updateQvWaLink(){
    const colorEl = body.querySelector("#qvSwatches .swatch.active");
    const sizeEl = body.querySelector("#qvSizes .sizebtn.active");
    const colorVal = colorEl ? (p.colors[Number(colorEl.dataset.c)]||"") : "";
    body.querySelector("#qvWaBtn").href = waLink(p, p.moq, "", colorVal, sizeEl?sizeEl.textContent:"");
    const st = body.querySelector("#qvStock"); if(st) st.innerHTML = pdStockHtml(p, colorVal, sizeEl?sizeEl.textContent:"");
  }
  updateQvWaLink();
  body.querySelectorAll("#qvSwatches .swatch").forEach(s=>s.addEventListener("click",()=>{
    body.querySelectorAll("#qvSwatches .swatch").forEach(x=>x.classList.remove("active")); s.classList.add("active");
    updateQvWaLink();
  }));
  body.querySelectorAll("#qvSizes .sizebtn").forEach(s=>s.addEventListener("click",()=>{
    body.querySelectorAll("#qvSizes .sizebtn").forEach(x=>x.classList.remove("active")); s.classList.add("active");
    updateQvWaLink();
  }));
  modal.classList.add("show");
  document.body.classList.add("qv-open");
}

/* ---------- mobile nav (hamburger slide-out drawer) ----------
   Built once via JS so every page (whose header markup is identical) gets it
   with no per-page HTML edits — replaces the old bare .links toggle. */
function initMobileNav(){
  const menuBtn = document.querySelector(".menu-btn");
  if(!menuBtn || document.querySelector("#mobileNavDrawer")) return;
  // Hamburger lives on the LEFT of the header on mobile (Vikas) — move it out of the right-hand actions group.
  const navin = document.querySelector(".navin");
  if(navin && menuBtn.parentElement !== navin) navin.insertBefore(menuBtn, navin.firstChild);
  const overlay = document.createElement("div");
  overlay.id = "mobileNavOverlay"; overlay.className = "mnav-overlay";
  const drawer = document.createElement("nav");
  drawer.id = "mobileNavDrawer"; drawer.className = "mnav-drawer";
  drawer.innerHTML = `
    <div class="mnav-head"><a class="brand" href="index.html"><img src="/assets/logo-96.webp" srcset="/assets/logo-96.webp 96w, /assets/logo-192.webp 192w, /assets/logo.webp 447w" sizes="48px" width="48" height="48" alt="Bazarville"><b>Bazarville</b></a><button type="button" class="mnav-close" aria-label="Close menu">✕</button></div>
    <div class="mnav-links">
      <a href="products.html">Shop Products</a>
      <a href="galaxy.html">Shop by Profession</a>
      <a href="index.html#collections">Collections</a>
      <a href="index.html#footer">Contact</a>
    </div>
    <div class="mnav-icons">
      <a href="wishlist.html">❤️ My Wishlist</a>
      <button type="button" class="mnav-enquiry-btn"><svg class='ic' viewBox='0 0 24 24' aria-hidden='true'><path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'/></svg> WhatsApp Enquiry</button>
    </div>`;
  document.body.appendChild(overlay);
  document.body.appendChild(drawer);
  function closeDrawer(){ drawer.classList.remove("open"); overlay.classList.remove("show"); document.body.classList.remove("mnav-lock"); }
  function openDrawer(){ drawer.classList.add("open"); overlay.classList.add("show"); document.body.classList.add("mnav-lock"); }
  overlay.addEventListener("click", closeDrawer);
  drawer.querySelector(".mnav-close").addEventListener("click", closeDrawer);
  drawer.querySelectorAll("a").forEach(a=>a.addEventListener("click", closeDrawer));
  drawer.querySelector(".mnav-enquiry-btn").addEventListener("click", ()=>{ closeDrawer(); openEnquiryModal(); });
  document.addEventListener("keydown", (e)=>{ if(e.key==="Escape") closeDrawer(); });
  menuBtn.addEventListener("click", ()=> drawer.classList.contains("open") ? closeDrawer() : openDrawer());
}

/* ---------- collapsible mobile footer ("Make the footer like tap to more",
   Vikas's WhatsApp feedback) ----------
   The footer markup is identical on every page: a brand/social column
   (.ffirst) followed by 3 link columns. On mobile those 3 columns made the
   footer very long, so here they get wrapped in a .footlinks box that
   starts collapsed behind a "View more" toggle — CSS only applies the
   collapse below 640px, so desktop is untouched. Runs on every page via the
   shared inits array; guarded so it's a no-op if the footer markup is
   missing or already wrapped. */
function initFooterCollapse(){
  const grid = document.querySelector(".footgrid");
  if(!grid || grid.querySelector(".footlinks")) return;
  const cols = Array.from(grid.children).filter(el=>!el.classList.contains("ffirst"));
  if(cols.length < 2) return;
  const wrap = document.createElement("div");
  wrap.className = "footlinks";
  cols.forEach(col=>wrap.appendChild(col));
  grid.appendChild(wrap);
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "foottoggle";
  toggle.setAttribute("aria-expanded", "false");
  toggle.innerHTML = `<span>View more</span><span class="foottoggle-car">▾</span>`;
  grid.insertBefore(toggle, wrap);
  toggle.addEventListener("click", ()=>{
    const open = wrap.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.querySelector("span").textContent = open ? "View less" : "View more";
  });
}

/* ---------- wishlist page (wishlist.html) ---------- */
function initWishlistPage(){
  const grid = document.querySelector("#wishlistGrid");
  if(!grid) return;
  function render(){
    const ids = getWishlist();
    const list = ids.map(id=>PRODUCTS.find(p=>p.id===id)).filter(Boolean);
    const countEl = document.querySelector("#wishlistCount");
    if(countEl) countEl.textContent = list.length + (list.length===1? " product" : " products");
    const emptyEl = document.querySelector("#wishlistEmpty");
    if(emptyEl) emptyEl.style.display = list.length ? "none" : "block";
    grid.style.display = list.length ? "" : "none";
    renderGrid("#wishlistGrid", list);
  }
  render();
  grid.addEventListener("click", (e)=>{ if(e.target.closest("[data-wish-id]")) render(); });
}

/* ---------- compare page (compare.html) ---------- */
function initComparePage(){
  const root = document.querySelector("#compareRoot");
  if(!root) return;
  const params = new URLSearchParams(location.search);
  let ids = (params.get("ids")||"").split(",").map(Number).filter(Boolean);
  if(!ids.length) ids = getCompare();
  const list = ids.map(id=>PRODUCTS.find(p=>p.id===id)).filter(Boolean).slice(0,COMPARE_MAX);
  if(!list.length){
    root.innerHTML = `<div class="empty-cart"><p>No products selected to compare yet — add 2–4 from the catalogue using their "Compare" checkbox.</p><a class="btn btn-lime" href="products.html">Browse Catalogue</a></div>`;
    return;
  }
  const rows = [
    {label:"", render:p=>`<img src="${T(p.img[0],200)}" alt="${p.name}" style="width:90px;height:90px;object-fit:contain;border-radius:10px;background:var(--soft)" onerror="imgFallback(this)">`},
    {label:"Product", render:p=>`<a href="${BazDS.productPath(p)}"><b>${p.name}</b></a>`},
    {label:"Price", render:p=>money(tierFor(p,p.moq).price)+" / pc"},
    {label:"MOQ", render:p=>p.moq+" pcs"},
    {label:"Material / Brand", render:p=>p.brand||"—"},
    {label:"Customization", render:p=>(p.printOptions&&p.printOptions.length)? p.printOptions.map(printName).join(", ") : "Logo / Branding available"},
    {label:"Colours", render:p=>`<div class="swatches">${p.colors.map(c=>`<span class="swatch" style="background:${c}" title="${colorName(p,c)}"></span>${colorName(p,c)?`<small class="swatch-name">${colorName(p,c)}</small>`:""}`).join("")}</div>`},
    {label:"Stock", render:p=>p.stock? '<b style="color:#5b8a00">In Stock</b>' : '<b style="color:#c0392b">Out of Stock</b>'},
    {label:"", render:p=>`<button type="button" class="btn btn-outline btn-sm cmp-remove" data-remove-id="${p.id}">Remove</button>`}
  ];
  root.innerHTML = `<div class="ad-table-wrap compare-table-wrap"><table class="ad-table compare-table">
      ${rows.map(r=>`<tr><th>${r.label}</th>${list.map(p=>`<td>${r.render(p)}</td>`).join("")}</tr>`).join("")}
    </table></div>
    <button type="button" class="btn btn-outline btn-sm" id="compareClearAll" style="margin-top:20px">Clear all</button>`;
  root.querySelectorAll(".cmp-remove").forEach(btn=>btn.addEventListener("click", ()=>{
    const id = Number(btn.dataset.removeId);
    const newIds = getCompare().filter(x=>x!==id);
    setCompare(newIds);
    location.href = "compare.html" + (newIds.length? "?ids="+newIds.join(","):"");
  }));
  const clearBtn = root.querySelector("#compareClearAll");
  if(clearBtn) clearBtn.addEventListener("click", ()=>{ setCompare([]); location.href = "compare.html"; });
}

// This is a B2B catalogue, not a cart/login-based store — enquiries happen
// over WhatsApp instead, so the header gets a WhatsApp Enquiry icon here
// (this function used to add the account/profile icon in the same spot;
// Vikas's feedback was to drop profile and put a direct enquiry option
// there instead — see openEnquiryModal below for the form it opens).
function renderAccountBadge(){
  document.querySelectorAll(".navactions").forEach(nav=>{
    let enqEl = nav.querySelector(".enqbtn");
    if(!enqEl){
      enqEl = document.createElement("button");
      enqEl.type = "button"; enqEl.className = "enqbtn"; enqEl.title = "WhatsApp Enquiry";
      // A proper WhatsApp-branded icon (green circle, white phone glyph —
      // see .enqbtn in style.css) instead of a plain 💬 emoji, per Vikas's
      // feedback. Still opens the same structured enquiry form/modal, not
      // WhatsApp directly — the form itself hands off to WhatsApp once
      // submitted (see buildEnquiryModal()'s submit handler).
      enqEl.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.12c-.25.69-1.45 1.32-2 1.4-.51.08-1.15.11-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.9-4.27-5.05-4.47-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.84 2.05.91 2.2.08.15.13.32.03.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.6.17.3.77 1.27 1.65 2.05 1.13 1 2.09 1.31 2.39 1.46.3.15.47.12.65-.07.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.07.12.07.72-.18 1.41z"/></svg>`;
      enqEl.addEventListener("click", openEnquiryModal);
      const menuBtn = nav.querySelector(".menu-btn");
      nav.insertBefore(enqEl, menuBtn || null);
    }
  });
}
function initCartPage(){
  const el = document.querySelector("#cart-root");
  if(!el) return;
  function render(){
    const cart = getCart();
    if(!cart.length){
      el.innerHTML = `<div class="empty-cart"><p>Your cart is empty.</p><a class="btn btn-lime" href="products.html">Browse Catalogue</a></div>`;
      return;
    }
    el.innerHTML = `
      <div class="cart-rows">${cart.map((c,i)=>`
        <div class="cart-row">
          <img src="${T(c.img,200)}" alt="${c.name}">
          <div class="cart-row-info">
            <b>${c.name}</b>
            <span class="cart-row-meta">${[c.color,c.size,c.printOption].filter(Boolean).join(" • ")}</span>
            <span class="cart-row-price">${money(c.price)} / pc</span>
          </div>
          <div class="qtybox"><button data-act="minus" data-i="${i}">−</button><input type="number" value="${c.qty}" data-i="${i}" min="1"><button data-act="plus" data-i="${i}">+</button></div>
          <button class="ad-icon-btn danger cart-remove" data-i="${i}">✕</button>
        </div>`).join("")}</div>
      <div class="cart-summary">
        <div class="cart-total-row"><span>Subtotal (${cartCount()} pcs)</span><b>${money(cartSubtotal())}</b></div>
        <div class="cart-total-row sub"><span>GST (18%) — estimated</span><span>${money(Math.round(cartSubtotal()*0.18))}</span></div>
        <div class="cart-total-row sub"><span>Shipping</span><span>Calculated at enquiry</span></div>
        <div class="cart-total-row grand"><span>Estimated Total</span><b>${money(Math.round(cartSubtotal()*1.18))}</b></div>
        <p class="ad-hint">GST and shipping shown above are estimates only, not a final/legal figure — exact totals are confirmed over WhatsApp/checkout. Final pricing may also adjust to quantity-tier rates at checkout.</p>
        <a class="btn btn-lime" style="width:100%" href="checkout.html">Proceed to Checkout →</a>
      </div>`;
    el.querySelectorAll("[data-act='minus']").forEach(b=>b.addEventListener("click",()=>{ const i=+b.dataset.i; updateCartQty(i, getCart()[i].qty-1); render(); }));
    el.querySelectorAll("[data-act='plus']").forEach(b=>b.addEventListener("click",()=>{ const i=+b.dataset.i; updateCartQty(i, getCart()[i].qty+1); render(); }));
    el.querySelectorAll(".cart-row input[type=number]").forEach(inp=>inp.addEventListener("change",()=>{ updateCartQty(+inp.dataset.i, Number(inp.value)||1); render(); }));
    el.querySelectorAll(".cart-remove").forEach(b=>b.addEventListener("click",()=>{ removeFromCart(+b.dataset.i); render(); }));
  }
  render();
}
function initCheckoutPage(){
  const form = document.querySelector("#checkoutForm");
  if(!form) return;
  const cart = getCart();
  const summaryEl = document.querySelector("#checkoutSummary");
  if(!cart.length){
    document.querySelector("#checkoutRoot").innerHTML = `<p>Your cart is empty. <a href="products.html">Browse the catalogue</a> first.</p>`;
    return;
  }
  if(summaryEl) summaryEl.innerHTML = `
    ${cart.map(c=>`<div class="checkout-line"><span>${c.name} × ${c.qty}</span><span>${money(c.qty*c.price)}</span></div>`).join("")}
    <div class="checkout-line total"><span>Total</span><span>${money(cartSubtotal())}</span></div>`;

  BazDS.getCurrentCustomer().then(cust=>{
    if(cust){
      document.querySelector("#co_name").value = cust.full_name || "";
      document.querySelector("#co_phone").value = cust.phone || "";
      document.querySelector("#co_email").value = cust.email || "";
    }
  }).catch(()=>{});

  form.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Placing order…";
    try{
      const order = await BazDS.createOrder({
        customerName: document.querySelector("#co_name").value.trim(),
        customerPhone: document.querySelector("#co_phone").value.trim(),
        customerEmail: document.querySelector("#co_email").value.trim(),
        shippingAddress: document.querySelector("#co_address").value.trim(),
        paymentMethod: document.querySelector("input[name=paymethod]:checked").value,
        items: cart.map(c=>({productId:c.productId,name:c.name,qty:c.qty,price:c.price,color:c.color,size:c.size,printOption:c.printOption})),
        subtotal: cartSubtotal()
      });
      setCart([]);
      location.href = "order-confirmation.html?ref=" + encodeURIComponent(order.ref);
    }catch(err){
      alert("Could not place order: " + (err.message||"please try again."));
      btn.disabled = false; btn.textContent = "Place Order";
    }
  });
}
function initOrderConfirmPage(){
  const el = document.querySelector("#orderConfirmRoot");
  if(!el) return;
  const ref = new URLSearchParams(location.search).get("ref");
  el.querySelector("#ocRef").textContent = ref || "—";
}

/* ---------- customer account: signup/login + order & quote history ---------- */
function initAccountPage(){
  const root = document.querySelector("#account-root");
  if(!root) return;

  // Small inline SVGs for the redesigned auth form's input icons — no
  // external requests, purely decorative (aria-hidden).
  const ACCT_ICONS = {
    user: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 19.5c1.6-3.4 4.4-5 7.5-5s5.9 1.6 7.5 5"/></svg>',
    building: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="3" width="11" height="18"/><path d="M9 21v-4h2v4M8 7h1M8 11h1M11 7h1M11 11h1M15 10h5v11h-5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5l1.5-2 4 1.5v3c0 1-.9 1.8-1.9 1.6C11.7 18.7 5.3 12.3 4.4 5.4 4.2 4.4 5 3.5 6 3.5Z"/></svg>',
    email: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4.5 7l7.5 6 7.5-6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>'
  };
  function acctField(label, icon, inputHtml){
    return `<div class="ad-field acct-input-group"><label>${label}</label><div class="acct-input-wrap">${ACCT_ICONS[icon]}${inputHtml}</div></div>`;
  }

  async function renderLoggedIn(cust){
    const [orders, allQuotes] = await Promise.all([
      BazDS.getOrders().catch(()=>[]),
      BazDS.getQuotes().catch(()=>[]) // RLS limits this to the customer's own quotes/orders automatically
    ]);
    root.innerHTML = `
      <div class="acct-header"><div><h2>Hi, ${cust.full_name || cust.email}</h2><p class="ad-hint">${cust.company_name||"No company name on file"}</p></div>
        <button class="btn btn-outline btn-sm" id="acctLogoutBtn">Log Out</button></div>
      <div class="ad-panel"><h3>Your details</h3>
        <div class="ad-form-grid">
          <div class="ad-field"><label>Full name</label><input id="acct_name" value="${cust.full_name||''}"></div>
          <div class="ad-field"><label>Company</label><input id="acct_company" value="${cust.company_name||''}"></div>
          <div class="ad-field"><label>Phone</label><input id="acct_phone" value="${cust.phone||''}"></div>
          <div class="ad-field"><label>GSTIN (optional)</label><input id="acct_gstin" value="${cust.gstin||''}"></div>
        </div>
        <button class="btn btn-primary btn-sm" id="acctSaveBtn" style="margin-top:10px">Save</button>
      </div>
      <div class="ad-panel"><h3>Your orders</h3>
        ${orders.length? `<div class="ad-table-wrap"><table class="ad-table"><tr><th>Ref</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th></tr>
          ${orders.map(o=>`<tr><td>${o.ref}</td><td>${(o.items||[]).length} item(s)</td><td>${money(o.subtotal)}</td><td><span class="ad-badge in">${o.status}</span></td><td>${new Date(o.created_at).toLocaleDateString()}</td></tr>`).join("")}
        </table></div>` : `<p class="ad-hint">No orders yet.</p>`}
      </div>
      <div class="ad-panel"><h3>Quotes sent to you</h3>
        ${allQuotes.length? `<div class="ad-table-wrap"><table class="ad-table"><tr><th>Ref</th><th>Total</th><th>Status</th><th>Valid until</th><th></th></tr>
          ${allQuotes.map(q=>`<tr><td>${q.ref}</td><td>${money(q.subtotal)}</td><td><span class="ad-badge in">${q.status}</span></td><td>${q.valid_until||'—'}</td><td><a href="quote.html?ref=${q.ref}" target="_blank">View →</a></td></tr>`).join("")}
        </table></div>` : `<p class="ad-hint">No quotes yet.</p>`}
      </div>`;
    root.querySelector("#acctLogoutBtn").addEventListener("click", async ()=>{ await BazDS.customerSignOut(); location.reload(); });
    root.querySelector("#acctSaveBtn").addEventListener("click", async (e)=>{
      const btn = e.target; btn.disabled = true; btn.textContent = "Saving…";
      try{
        await BazDS.updateCustomer(cust.id, {
          fullName: root.querySelector("#acct_name").value.trim(),
          companyName: root.querySelector("#acct_company").value.trim(),
          phone: root.querySelector("#acct_phone").value.trim(),
          gstin: root.querySelector("#acct_gstin").value.trim()
        });
        btn.textContent = "Saved ✓";
      }catch(err){ alert("Could not save: "+err.message); btn.textContent = "Save"; }
      finally{ btn.disabled = false; }
    });
  }

  function renderLoggedOut(){
    root.innerHTML = `
      <div class="acct-card">
        <div class="acct-visual">
          <div class="acct-visual-badge"><img src="assets/logo.png" alt=""></div>
          <h3>Welcome to Bazarville</h3>
          <p>Track orders, revisit quotes and check out faster next time — all in one place.</p>
          <ul class="acct-visual-points">
            <li>Order history &amp; live status</li>
            <li>Quotes sent straight to you</li>
            <li>Faster checkout, saved details</li>
          </ul>
        </div>
        <div class="acct-panel">
          <div class="acct-tabs">
            <button class="acct-tab active" data-tab="login">Log In</button>
            <button class="acct-tab" data-tab="signup">Create Account</button>
          </div>
          <div class="acct-form" id="loginForm">
            ${acctField("Email", "email", `<input id="li_email" type="email" placeholder="you@company.com">`)}
            ${acctField("Password", "lock", `<input id="li_password" type="password" placeholder="••••••••">`)}
            <button class="btn btn-lime" id="loginSubmit" style="width:100%">Log In</button>
            <p class="ad-hint" id="loginError"></p>
          </div>
          <div class="acct-form" id="signupForm" style="display:none">
            ${acctField("Full name", "user", `<input id="su_name" placeholder="Your name">`)}
            ${acctField("Company name (optional)", "building", `<input id="su_company" placeholder="Company / organisation">`)}
            ${acctField("Phone", "phone", `<input id="su_phone" placeholder="10-digit mobile">`)}
            ${acctField("Email", "email", `<input id="su_email" type="email" placeholder="you@company.com">`)}
            ${acctField("Password", "lock", `<input id="su_password" type="password" placeholder="Create a password">`)}
            <button class="btn btn-lime" id="signupSubmit" style="width:100%">Create Account</button>
            <p class="ad-hint" id="signupError"></p>
          </div>
        </div>
      </div>`;
    root.querySelectorAll(".acct-tab").forEach(tab=>tab.addEventListener("click",()=>{
      root.querySelectorAll(".acct-tab").forEach(t=>t.classList.remove("active")); tab.classList.add("active");
      root.querySelector("#loginForm").style.display = tab.dataset.tab==="login" ? "block" : "none";
      root.querySelector("#signupForm").style.display = tab.dataset.tab==="signup" ? "block" : "none";
    }));
    root.querySelector("#loginSubmit").addEventListener("click", async ()=>{
      const errEl = root.querySelector("#loginError");
      try{
        await BazDS.customerSignIn(root.querySelector("#li_email").value.trim(), root.querySelector("#li_password").value);
        location.reload();
      }catch(err){ errEl.textContent = err.message||"Could not log in."; }
    });
    root.querySelector("#signupSubmit").addEventListener("click", async ()=>{
      const errEl = root.querySelector("#signupError");
      try{
        await BazDS.customerSignUp({
          email: root.querySelector("#su_email").value.trim(),
          password: root.querySelector("#su_password").value,
          fullName: root.querySelector("#su_name").value.trim(),
          companyName: root.querySelector("#su_company").value.trim(),
          phone: root.querySelector("#su_phone").value.trim()
        });
        errEl.style.color = "#5b8a00";
        errEl.textContent = "Account created — check your email to confirm, then log in.";
      }catch(err){ errEl.textContent = err.message||"Could not create account."; }
    });
  }

  BazDS.getCurrentCustomer().then(cust => cust ? renderLoggedIn(cust) : renderLoggedOut());
}

/* ---------- public quote view (quote.html?ref=...) ---------- */
function initQuotePage(){
  const el = document.querySelector("#quote-root");
  if(!el) return;
  const ref = new URLSearchParams(location.search).get("ref");
  if(!ref){ el.innerHTML = `<p>No quote reference given.</p>`; return; }
  BazDS.getQuoteByRef(ref).then(q=>{
    if(!q){ el.innerHTML = `<p>Quote not found. Double-check the link, or contact Bazarville.</p>`; return; }
    el.innerHTML = `
      <div class="quote-head"><h2>Quotation ${q.ref}</h2><span class="ad-badge in">${q.status}</span></div>
      <p class="ad-hint">Prepared for ${q.customer_name}${q.customer_company? ' • '+q.customer_company:''}${q.valid_until? ' • Valid until '+q.valid_until:''}</p>
      <div class="ad-table-wrap"><table class="ad-table"><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
        ${(q.items||[]).map(i=>`<tr><td>${i.name}</td><td>${i.qty}</td><td>${money(i.price)}</td><td>${money(i.qty*i.price)}</td></tr>`).join("")}
      </table></div>
      <div class="quote-total">Subtotal: <b>${money(q.subtotal)}</b></div>
      ${q.notes? `<p class="ad-hint">${q.notes}</p>`:""}
      <a class="btn btn-wa" style="margin-top:16px" target="_blank" href="https://wa.me/${SETTINGS.whatsappNumber||'919827869031'}?text=${encodeURIComponent('Hi Bazarville! I accept Quote '+q.ref+' for '+money(q.subtotal)+'. Please proceed.')}">🟢 Accept via WhatsApp</a>`;
  });
}

/* ---------- product detail page ---------- */
/* stock line for the product page: "In Stock · 12 pcs available" for the selected colour (when quantities are tracked in admin Inventory) */
function pdStockHtml(p, colorHex, size){
  const cs = p.colorStock || {};
  const vals = Object.values(cs).filter(x=>x!=null && !isNaN(x)).map(Number), tracked = vals.length > 0;
  let n = null;
  // Size-wise stock is saved as "<colour>|<size>" (or "|<size>"-less colour keys for colour-wise stock).
  // When a size is picked, show THAT size's quantity; otherwise the colour's total.
  if(size){
    const key = (colorHex ? colorHex : "") + "|" + size;
    if(cs[key]!=null && !isNaN(cs[key])) n = Number(cs[key]);
    else if(!colorHex){
      const sz = Object.entries(cs).filter(([k,v])=>k.endsWith("|"+size) && v!=null && !isNaN(v));
      if(sz.length) n = sz.reduce((a,[,v])=>a+Number(v),0);
    }
  }
  if(n==null && colorHex){
    const mine = Object.entries(cs).filter(([k,v])=>(k===colorHex||k.startsWith(colorHex+"|")) && v!=null && !isNaN(v));
    if(mine.length) n = mine.reduce((a,[,v])=>a+Number(v),0);
    else if(cs._total!=null) n = Number(cs._total);
  }
  if(n==null && tracked) n = vals.reduce((a,b)=>a+b,0);
  if(n==null) return p.stock ? '<b style="color:#5b8a00">In Stock</b>' : '<b style="color:#c0392b">Out of Stock</b>';
  if(n<=0) return '<b style="color:#c0392b">Out of Stock</b>' + (p.stock ? ' <span style="color:#6b7280">· ' + (size ? 'this size' : 'this colour') + ' — try another</span>' : '');
  if(n<=5) return `<b style="color:#b45309">Only ${n} pcs left</b>`;
  return `<b style="color:#5b8a00">In Stock</b> <span style="color:#374151">· ${n} pcs available</span>`;
}

function initProductPage(){
  const el = document.querySelector("#pd-root");
  if(!el) return;
  const id = BazDS.pageProductId() || PRODUCTS[0].id;
  const p = PRODUCTS.find(x=>x.id===id) || PRODUCTS[0];
  applyProductSeo(p);
  pushRecentlyViewed(p.id);

  // "Suitable for" can combine many purposes + occasions — as a single
  // comma-joined sentence that list reads as a messy wall of text, so it's
  // shown as wrapped tag chips instead, collapsed to a handful with a
  // "+N more" toggle rather than always dumping the whole list.
  const suitableTags = [
    ...(p.purposes&&p.purposes.length?p.purposes:[p.purpose]).filter(Boolean),
    ...(p.occasions&&p.occasions.length?p.occasions:[p.occasion]).filter(Boolean)
  ];
  const SUITABLE_PREVIEW_COUNT = 6;
  const suitableTagsHtml = suitableTags.map(t=>`<span class="pd-tag-chip">${t}</span>`).join("");
  const suitableMoreHtml = suitableTags.length > SUITABLE_PREVIEW_COUNT
    ? `<button type="button" class="pd-tag-more" id="pdSuitableToggle">+${suitableTags.length - SUITABLE_PREVIEW_COUNT} more</button>`
    : "";

  el.innerHTML = `
    <div class="pd-layout">
      <div class="reveal-left">
        <div class="pd-view-tabs" id="pdViewTabs" hidden></div>
        <div class="pd-viewer" id="pdViewer" hidden></div>
        <div class="pd-gallery-grid" id="pdGalleryGrid"></div>
        <div class="pd-gallery-dots" id="pdGalleryDots"></div>
      </div>
      <div class="reveal-right"><div class="pd-info-scroll">
        <span class="pd-cat">${p.profession}</span>
        <h1 class="pd-title">${p.name}</h1>
        <div class="pd-rating" id="pdStock">${pdStockHtml(p, p.colors[0])}</div>
        ${p.colors.length?`<div class="opt-title">Colour<span class="pd-colorname" id="pdColorName">${colorName(p,p.colors[0])?" - "+colorName(p,p.colors[0]):""}</span></div>
        <div class="swatches">${p.colors.map((c,i)=>`<span class="swatch ${i===0?'active':''}" style="background:${c}" data-c="${i}" title="${colorName(p,c)}"></span>`).join("")}</div>`:""}
        ${p.sizes.length?`<div class="opt-title">Size</div>
        <div class="sizerow">${p.sizes.map((s,i)=>`<span class="sizebtn ${i===0?'active':''}" data-s="${i}">${s}</span>`).join("")}</div>`:""}
        ${(p.printOptions&&p.printOptions.length)?`<div class="opt-title">Printing Option</div>
        <div class="sizerow" id="printOptRow">${p.printOptions.map((s,i)=>`<span class="sizebtn ${i===0?'active':''}" data-p="${i}" data-name="${printName(s).replace(/"/g,'&quot;')}" data-extra="${printExtra(s)}">${printName(s)}</span>`).join("")}</div>`:""}
        <!-- Just the quantity-tier table now, no separate standalone price
             tag above it — Vikas's feedback was that having both up top felt
             redundant; the tier table (with the active row highlighted) is
             the real price. -->
        <div class="pd-price-box"${hasPrice(p)?"":" hidden"}>
          <table class="tier-table" id="tierTable"><tr><th>Quantity</th><th>Price / pc</th></tr>
          ${safeTiers(p).map(t=>`<tr data-min="${t.min}" data-base="${t.price}"><td>${t.min}+ pcs</td><td class="tier-price">${money(t.price)}</td></tr>`).join("")}
          </table>
        </div>
        <div class="opt-title">Quantity</div>
        <div class="qtybox"><button id="qMinus">−</button><input id="qtyInput" type="number" value="${p.moq}" min="1"><button id="qPlus">+</button></div>
        <div class="livecalc" id="liveCalc"></div>
        <div class="threshold-msg" id="thresholdMsg"></div>
        <div style="display:flex;gap:12px;margin-top:18px;flex-wrap:wrap;align-items:center">
          <button type="button" class="wish-btn pd-wish ${isWishlisted(p.id)?'active':''}" data-wish-id="${p.id}" title="Toggle wishlist"><span class="wish-icon">${isWishlisted(p.id)?'❤️':'🤍'}</span><span class="wish-label">${isWishlisted(p.id)?'Wishlisted':'Add to Wishlist'}</span></button>
          <a id="waBtn" class="btn btn-wa" target="_blank" href="#"><svg class='ic' viewBox='0 0 24 24' aria-hidden='true'><path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'/></svg> Send WhatsApp Enquiry</a>
        </div>
        ${((p.details&&p.details.length)||p.desc)?`<div class="pd-details open" id="pdDetails">
          <button type="button" class="pd-details-head" id="pdDetailsToggle" aria-expanded="true"><span>${p.desc?"Description":"Additional Details"}</span><span class="pd-details-car">⌃</span></button>
          <div class="pd-details-body">${p.desc?`<p class="pd-desc">${String(p.desc).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/\n/g,"<br>")}</p>`:""}${(p.details||[]).map(r=>`<div class="pd-detail-row"><span>${String(r.k).replace(/</g,"&lt;")}</span><span>${String(r.v).replace(/</g,"&lt;")}</span></div>`).join("")}</div>
        </div>`:""}
        <div class="pd-specs pd-specs-suit">
          <div class="pd-spec pd-spec-tags">
            <span>Suitable for</span>
            <div class="pd-tags-wrap" id="pdSuitableTags" data-expanded="0">
              ${suitableTagsHtml}
            </div>
            ${suitableMoreHtml}
          </div>
        </div>
        <div class="pd-specs">
          <div class="pd-spec"><span>Customization</span><span>Logo / Branding available</span></div>
          <div class="pd-spec"><span>MOQ</span><span>${p.moq} pcs</span></div>
          <div class="pd-spec"><span>Bulk enquiry from</span><span>${p.bulk} pcs</span></div>
          <div class="pd-spec"><span>GST</span><span>Exclusive</span></div>
        </div>
      </div></div>
    </div>
    <div class="pd-related" id="relatedSection" style="display:none">
      <div class="pd-related-head"><h2>You may also like</h2><p>Matched by profession, purpose or occasion.</p></div>
      <div class="grid4" id="relatedGrid"></div>
    </div>
    <section class="pd-related" id="recentlyViewedSection" style="display:none">
      <div class="pd-related-head"><h2>Recently Viewed</h2><p>Pick up where you left off.</p></div>
      <div class="grid4" id="recentlyViewedGrid"></div>
    </section>
    <div class="pd-lightbox" id="pdLightbox">
      <button class="pd-lightbox-close" id="pdLightboxClose" aria-label="Close" type="button">✕</button>
      <button class="pd-lightbox-nav prev" id="pdLightboxPrev" aria-label="Previous image" type="button">‹</button>
      <img id="pdLightboxImg" src="" alt="${p.name}" onerror="imgFallback(this)">
      <button class="pd-lightbox-nav next" id="pdLightboxNext" aria-label="Next image" type="button">›</button>
    </div>`;

  // Myntra-style gallery: every photo shown big in a 2-column grid (not one
  // hero + a row of small thumbnails) — this is what Vikas asked to match.
  // Clicking any photo opens it full-screen in a lightbox with prev/next.
  let galleryImages = p.img;
  function renderPdGallery(images){
    const usingColorGallery = !!(images && images.length);
    galleryImages = usingColorGallery ? images : p.img;
    const grid = document.querySelector("#pdGalleryGrid");
    grid.innerHTML = galleryImages.map((src,i)=>{
      const spanFull = (galleryImages.length % 2 === 1) && (i === galleryImages.length - 1);
      return `<div class="pd-gallery-cell${spanFull?' span2':''}" data-i="${i}">
        <img src="${T(src,1000)}" ${SS(src,[480,720,1000],"(max-width:640px) 100vw, 50vw")} alt="${(i===0 && p.image_alt) ? String(p.image_alt).replace(/"/g,'&quot;') : p.name+' with custom logo print — view '+(i+1)}" loading="${i<2?'eager':'lazy'}" decoding="async" onerror="imgFallback(this)">
      </div>`;
    }).join("");
    // 1-2 photos: stacked, filling the height of the details panel (no empty strip under them on desktop)
    grid.classList.toggle("pd-few", galleryImages.length <= 2);
    // Mobile only (see .pd-gallery-grid's max-width:640px rule in style.css):
    // the grid becomes a one-photo-per-screen scroll-snap slider there, so
    // these dots are the "which photo am I on" indicator a slider needs —
    // on desktop the grid stays a static multi-column layout and the dots
    // row stays hidden (same media query). Harmless no-op to build/update
    // them either way.
    const dots = document.querySelector("#pdGalleryDots");
    dots.innerHTML = galleryImages.length > 1
      ? galleryImages.map((_,i)=>`<span class="pd-gallery-dot${i===0?' active':''}" data-i="${i}"></span>`).join("")
      : "";
    dots.querySelectorAll(".pd-gallery-dot").forEach(d=>{
      d.addEventListener("click", ()=>{
        const cell = grid.querySelector(`.pd-gallery-cell[data-i="${d.dataset.i}"]`);
        if(cell) cell.scrollIntoView({behavior:"smooth", inline:"start", block:"nearest"});
      });
    });
    // Debounced scroll listener — updates the active dot as the shopper
    // swipes through the slider on mobile.
    let scrollRaf = null;
    grid.onscroll = ()=>{
      if(scrollRaf) return;
      scrollRaf = requestAnimationFrame(()=>{
        scrollRaf = null;
        const cellW = grid.querySelector(".pd-gallery-cell")?.offsetWidth || 1;
        const idx = Math.round(grid.scrollLeft / cellW);
        dots.querySelectorAll(".pd-gallery-dot").forEach((d,i)=>d.classList.toggle("active", i===idx));
      });
    };
  }
  let lightboxIndex = 0;
  function openLightbox(idx){
    lightboxIndex = idx;
    document.querySelector("#pdLightboxImg").src = galleryImages[lightboxIndex];
    document.querySelector("#pdLightbox").classList.add("show");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox(){
    document.querySelector("#pdLightbox").classList.remove("show");
    document.body.style.overflow = "";
  }
  function lightboxNav(dir){
    lightboxIndex = (lightboxIndex + dir + galleryImages.length) % galleryImages.length;
    document.querySelector("#pdLightboxImg").src = galleryImages[lightboxIndex];
  }
  document.querySelector("#pdLightboxClose").addEventListener("click", closeLightbox);
  document.querySelector("#pdLightbox").addEventListener("click", (e)=>{ if(e.target.id==="pdLightbox") closeLightbox(); });
  document.querySelector("#pdLightboxPrev").addEventListener("click", ()=>lightboxNav(-1));
  document.querySelector("#pdLightboxNext").addEventListener("click", ()=>lightboxNav(1));
  document.addEventListener("keydown", (e)=>{
    if(!document.querySelector("#pdLightbox").classList.contains("show")) return;
    if(e.key==="Escape") closeLightbox();
    if(e.key==="ArrowLeft") lightboxNav(-1);
    if(e.key==="ArrowRight") lightboxNav(1);
  });
  // Default to the first colour's own gallery (if it has one) instead of the
  // product's general/mixed photo set — Vikas's feedback was that opening a
  // product should show one colour's photos by default, not everything at
  // once, with the already-active first swatch deciding which.
  const firstColorHex = p.colors[0];
  const firstColorImgs = p.colorImages && firstColorHex ? p.colorImages[firstColorHex] : null;
  updateGalleryForSelection();
  initProductViews(p);
  setTimeout(()=>refreshStock(),0);
  document.querySelectorAll(".swatch").forEach(s=>s.addEventListener("click",()=>{
    document.querySelectorAll(".swatch").forEach(x=>x.classList.remove("active")); s.classList.add("active");
    // If this colour has its own photos saved (admin → Edit Product → Colour-specific
    // images), swap the gallery to show them; otherwise keep showing the main photos.
    const colorHex = p.colors[Number(s.dataset.c)];
    const cnEl = document.querySelector("#pdColorName"); if(cnEl) { const n = colorName(p, colorHex); cnEl.textContent = n ? " - " + n : ""; }
    refreshStock();
    updateGalleryForSelection();
    recalc(); // selected colour is part of the WhatsApp enquiry message — keep it in sync
  }));
  document.querySelectorAll("#printOptRow .sizebtn").forEach(s=>s.addEventListener("click",()=>{
    document.querySelectorAll("#printOptRow .sizebtn").forEach(x=>x.classList.remove("active")); s.classList.add("active");
    recalc();
  }));
  document.querySelectorAll(".sizerow:not(#printOptRow) .sizebtn").forEach(s=>s.addEventListener("click",()=>{
    document.querySelectorAll(".sizerow:not(#printOptRow) .sizebtn").forEach(x=>x.classList.remove("active")); s.classList.add("active");
    refreshStock();
    updateGalleryForSelection();
    recalc();
  }));

  // Photos can be set per colour AND per size (key "<hex>|<size>"). Size photo wins, then colour photo, then main gallery.
  function updateGalleryForSelection(){
    const cEl = document.querySelector(".swatch.active");
    const hex = cEl ? p.colors[Number(cEl.dataset.c)] : "";
    const sEl = document.querySelector(".sizerow:not(#printOptRow) .sizebtn.active");
    const size = sEl ? p.sizes[Number(sEl.dataset.s)] : "";
    const ci = p.colorImages || {};
    const imgs = (size && ci[(hex||"")+"|"+size]) || (hex && ci[hex]) || null;
    renderPdGallery(imgs && imgs.length ? imgs : null);
  }

  // Live stock for the selected colour + size (also greys out sizes that are sold out for this colour).
  function refreshStock(){
    const cEl = document.querySelector(".swatch.active");
    const colorHex = cEl ? p.colors[Number(cEl.dataset.c)] : (p.colors[0] || "");
    const sEl = document.querySelector(".sizerow:not(#printOptRow) .sizebtn.active");
    const size = sEl ? p.sizes[Number(sEl.dataset.s)] : "";
    const stEl = document.querySelector("#pdStock"); if(stEl) stEl.innerHTML = pdStockHtml(p, colorHex, size);
    const cs = p.colorStock || {};
    document.querySelectorAll(".sizerow:not(#printOptRow) .sizebtn").forEach(b=>{
      const key = (colorHex||"") + "|" + p.sizes[Number(b.dataset.s)];
      const v = cs[key];
      b.classList.toggle("oos", v!=null && !isNaN(v) && Number(v)<=0);
    });
  }
  const qtyInput = document.querySelector("#qtyInput");
  function recalc(){
    let qty = Math.max(1, Number(qtyInput.value)||1);
    qtyInput.value = qty;
    const t = tierFor(p, qty);
    const pEl = document.querySelector("#printOptRow .sizebtn.active");
    const extra = pEl ? Number(pEl.dataset.extra)||0 : 0;
    const unit = t.price + extra;
    document.querySelectorAll("#tierTable tr[data-base]").forEach(r=>{ r.querySelector(".tier-price").textContent = money(Number(r.dataset.base)+extra); });
    document.querySelector("#liveCalc").innerHTML = !hasPrice(p) ? "" : `${qty} pcs × ${money(unit)} = <b>${money(qty*unit)}</b> <span style="color:var(--muted)">(estimated, excl. GST)</span>`;
    document.querySelectorAll("#tierTable tr[data-min]").forEach(row=>{
      row.classList.toggle("active-tier", Number(row.dataset.min)===t.min);
    });
    const msgEl = document.querySelector("#thresholdMsg");
    const waBtn = document.querySelector("#waBtn");
    if(qty < p.bulk){
      msgEl.textContent = `Bulk enquiries start from ${p.bulk} pieces — increase quantity to unlock bulk pricing support.`;
    } else { msgEl.textContent = `✓ Bulk enquiry unlocked for this quantity.`; }
    const printOptEl = document.querySelector("#printOptRow .sizebtn.active");
    // Colour/size the customer picked should ride along in the WhatsApp message
    // too, not just quantity/price/print — Vikas's feedback was that only a
    // partial message was going through.
    const colorEl = document.querySelector(".swatches .swatch.active");
    const sizeEl = document.querySelector(".sizerow:not(#printOptRow) .sizebtn.active");
    const colorVal = colorEl ? (p.colors[Number(colorEl.dataset.c)] || "") : "";
    waBtn.href = waLink(p, qty, printOptEl ? (printOptEl.dataset.name||printOptEl.textContent) : "", colorVal, sizeEl ? sizeEl.textContent : "", printOptEl ? printOptEl.dataset.extra : 0);
    waBtn.innerHTML = (p.stock ? "<svg class='ic' viewBox='0 0 24 24' aria-hidden='true'><path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'/></svg> Send WhatsApp Enquiry" : "<svg class='ic' viewBox='0 0 24 24' aria-hidden='true'><path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'/></svg> Check Availability on WhatsApp");
  }
  // +/- just nudge by 1 piece now — for a bigger jump, type the number
  // straight into the box (no slider any more; it never read as precise for
  // this kind of product-count entry).
  document.querySelector("#qMinus").addEventListener("click",()=>{ qtyInput.value = Math.max(1,(Number(qtyInput.value)||1)-1); recalc(); });
  document.querySelector("#qPlus").addEventListener("click",()=>{ qtyInput.value = (Number(qtyInput.value)||1)+1; recalc(); });
  qtyInput.addEventListener("input", ()=>recalc());
  recalc();

  const detToggle = document.querySelector("#pdDetailsToggle");
  if(detToggle) detToggle.addEventListener("click", ()=>{ const box = document.querySelector("#pdDetails"); const o = box.classList.toggle("open"); detToggle.setAttribute("aria-expanded", o?"true":"false"); });

  const suitableToggle = document.querySelector("#pdSuitableToggle");
  if(suitableToggle){
    suitableToggle.addEventListener("click", ()=>{
      const wrap = document.querySelector("#pdSuitableTags");
      const expanded = wrap.dataset.expanded === "1";
      wrap.dataset.expanded = expanded ? "0" : "1";
      suitableToggle.textContent = expanded ? `+${suitableTags.length - SUITABLE_PREVIEW_COUNT} more` : "Show less";
    });
  }

  // similar products
  const similar = publishedProducts().filter(x=>x.cat===p.cat && x.id!==p.id).slice(0,4);
  const simEl = document.querySelector("#similarGrid");
  if(simEl) renderGrid("#similarGrid", similar.length? similar : publishedProducts().filter(x=>x.id!==p.id).slice(0,4));

  // "You may also like" — plain rule-based match (no AI): score every other
  // published product by how many of profession/purpose/occasion it shares
  // with this one, keep the top 4 with at least one shared attribute, and
  // hide the whole section when nothing matches.
  const relatedScored = publishedProducts()
    .filter(x=>x.id!==p.id)
    .map(x=>{
      let score = 0;
      const xProfessions = x.professions&&x.professions.length?x.professions:[x.profession];
      const pProfessions = p.professions&&p.professions.length?p.professions:[p.profession];
      if(xProfessions.some(v=>v && pProfessions.includes(v))) score++;
      const xPurposes = x.purposes&&x.purposes.length?x.purposes:[x.purpose];
      const pPurposes = p.purposes&&p.purposes.length?p.purposes:[p.purpose];
      if(xPurposes.some(v=>v && pPurposes.includes(v))) score++;
      const xOccasions = x.occasions&&x.occasions.length?x.occasions:[x.occasion];
      const pOccasions = p.occasions&&p.occasions.length?p.occasions:[p.occasion];
      if(xOccasions.some(v=>v && pOccasions.includes(v))) score++;
      return {product:x, score};
    })
    .filter(x=>x.score>0)
    .sort((a,b)=>b.score-a.score)
    .slice(0,4)
    .map(x=>x.product);
  const relatedSection = document.querySelector("#relatedSection");
  const relatedGrid = document.querySelector("#relatedGrid");
  if(relatedSection && relatedGrid){
    if(relatedScored.length){
      relatedGrid.innerHTML = relatedScored.map(productCard).join("");
      attachTilt(relatedGrid.querySelectorAll(".tilt"));
      relatedSection.style.display = "";
    } else {
      relatedSection.style.display = "none";
    }
  }
}

/* ---------- galaxy page ---------- */
function initGalaxy(){
  const stage = document.querySelector("#galaxyStage");
  if(!stage) return;
  const scene = stage.querySelector(".orbit-scene");
  const ringMap = [
    {ring:".ring1", items:PROFESSIONS.slice(0,3), speed:0.10},
    {ring:".ring2", items:PROFESSIONS.slice(3,6), speed:-0.065},
    {ring:".ring3", items:PROFESSIONS.slice(6,8), speed:0.045}
  ];
  const colors = ["#7a9900","#c6f000","#4d6600","#9fc400"];
  const placed = []; // {el, ringEl, angle (radians), speed}

  ringMap.forEach(group=>{
    const ringEl = stage.querySelector(group.ring);
    group.items.forEach((prof,i)=>{
      const angle = (Math.PI*2/group.items.length)*i;
      const planet = document.createElement("div");
      planet.className = "planet";
      planet.style.background = colors[i%colors.length];
      planet.innerHTML = `<span>${prof.icon}</span><span class="planet-label">${prof.name}</span>`;
      // Clicking a planet used to just show an info panel further down the
      // page (easy to miss, since the stage fills the screen and the panel
      // sits below it) — go straight to that profession's product list
      // instead, same as the mobile list links already do.
      planet.style.cursor = "pointer";
      planet.addEventListener("click", ()=>{ location.href = `products.html?profession=${encodeURIComponent(prof.name)}`; });
      scene.appendChild(planet);
      placed.push({el:planet, ringEl, angle, speed:group.speed});
    });
  });

  // Plain 2D ellipse motion, animated with requestAnimationFrame — no CSS 3D
  // transforms involved anywhere, so it renders identically (and reliably)
  // on every browser/GPU instead of depending on nested perspective/preserve-3d,
  // which is what produced the washed-out/streaking artifacts before.
  let rx = {}, ry = {};
  function measure(){
    placed.forEach(p=>{
      if(!rx[p.ringEl.className]){
        const r = p.ringEl.getBoundingClientRect();
        rx[p.ringEl.className] = r.width/2;
        ry[p.ringEl.className] = r.height/2;
      }
    });
  }
  function remeasure(){ rx = {}; ry = {}; measure(); }
  measure();

  let last = performance.now();
  function tick(now){
    const dt = Math.min(64, now-last)/1000; last = now;
    placed.forEach(p=>{
      p.angle += p.speed*dt;
      const a = rx[p.ringEl.className], b = ry[p.ringEl.className];
      const x = a*Math.cos(p.angle), y = b*Math.sin(p.angle);
      p.el.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`;
      // subtle depth cue: planets toward the "front" (lower half) sit above the
      // sun and read slightly larger; ones toward the "back" tuck behind it
      const depth = (y/b + 1)/2; // 0 (back) .. 1 (front)
      p.el.style.zIndex = y > 0 ? 6 : 4;
      p.el.style.opacity = 0.94 + depth*0.06;
    });
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  let resizeT;
  window.addEventListener("resize", ()=>{ clearTimeout(resizeT); resizeT = setTimeout(remeasure, 150); });

  // Plain, reliable mobile list — rendered unconditionally (cheap) and shown
  // instead of the 3D stage below the 700px breakpoint via CSS, so there is
  // no 3D-transform math involved on small screens at all.
  const mobileListEl = document.querySelector("#galaxyMobileList");
  if(mobileListEl){
    mobileListEl.innerHTML = PROFESSIONS.map(prof=>{
      const count = publishedProducts().filter(p=>p.profession===prof.name).length;
      const countLabel = count > 0 ? `${count} products` : "Explore products";
      return `<a class="gm-card" href="products.html?profession=${encodeURIComponent(prof.name)}">
        <div class="gm-icon">${prof.icon}</div><div><b>${prof.name}</b><span>${countLabel}</span></div></a>`;
    }).join("");
  }

  function showProfession(prof){
    const panel = document.querySelector("#galaxyPanel");
    const count = publishedProducts().filter(p=>p.profession===prof.name).length;
    panel.innerHTML = `<h3>${prof.icon} ${prof.name}</h3><p>${count>0 ? count+" curated products mapped to "+prof.name+" teams" : "Products for "+prof.name+" teams are being catalogued"} — from onboarding kits to client gifting essentials.</p>
      <a class="btn btn-lime" style="margin-top:14px" href="products.html?profession=${encodeURIComponent(prof.name)}">Explore ${prof.name} products →</a>`;
    panel.classList.add("show");
  }
}

/* (dark mode removed per client feedback — light theme only) */

/* ---------- generic scroll reveal ---------- */
function initReveal(){
  const targets = document.querySelectorAll(".reveal, .reveal-zoom, .reveal-left, .reveal-right");
  if(!targets.length || !("IntersectionObserver" in window)) { targets.forEach(t=>t.classList.add("in")); return; }
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
  }, {threshold:.01, rootMargin:"0px 0px -40px 0px"}); // tall blocks (the product list) can never be 15% visible, so a low threshold
  targets.forEach(t=>io.observe(t));
  // safety net: never leave content hidden indefinitely
  setTimeout(()=>{ targets.forEach(t=>t.classList.add("in")); }, 4000);
}

/* ---------- count-up stat numbers ---------- */
function initCounters(){
  const nums = document.querySelectorAll(".counter-num[data-target]");
  if(!nums.length || !("IntersectionObserver" in window)) return;
  const animate = (el)=>{
    const target = Number(el.dataset.target);
    const suffix = el.dataset.suffix || "";
    let cur = 0; const step = Math.max(1, Math.ceil(target/60));
    const t = setInterval(()=>{
      cur += step;
      if(cur >= target){ cur = target; clearInterval(t); }
      el.textContent = cur.toLocaleString("en-IN") + suffix;
    }, 22);
  };
  const done = new Set();
  const runOnce = (el)=>{ if(done.has(el)) return; done.add(el); animate(el); };
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ runOnce(e.target); io.unobserve(e.target); } });
  }, {threshold:.6});
  nums.forEach(n=>io.observe(n));
  // safety net: if a counter never crosses the visibility threshold (e.g. landed on via
  // an anchor jump), make sure it still shows its final value rather than staying at 0
  setTimeout(()=>{ nums.forEach(n=>{ if(!done.has(n)){ done.add(n); n.textContent = Number(n.dataset.target).toLocaleString("en-IN") + (n.dataset.suffix||""); } }); }, 4500);
}

/* ---------- parallax hero blobs (scroll) ---------- */
function initParallax(){
  const layers = document.querySelectorAll(".parallax-layer");
  if(!layers.length) return;
  window.addEventListener("scroll", ()=>{
    const y = window.scrollY;
    layers.forEach(l=>{
      const speed = Number(l.dataset.speed || 0.15);
      l.style.transform = `translateY(${y*speed}px)`;
    });
  }, {passive:true});
}

/* ---------- hero 3D mouse-tilt (cursor-driven depth) ---------- */
function initHeroTilt(){
  const hero = document.querySelector(".hero");
  const stack = document.querySelector(".hero-stack");
  if(!hero || !stack || window.matchMedia("(pointer: coarse)").matches) return; // skip on touch devices
  hero.addEventListener("mousemove", (e)=>{
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    const m = getTiltMult();
    stack.style.transform = `rotateY(${x*16*m}deg) rotateX(${-y*12*m}deg)`;
  });
  hero.addEventListener("mouseleave", ()=>{ stack.style.transform = "rotateY(0deg) rotateX(0deg)"; });
}

/* ---------- homepage sections: admin on/off switches + admin-written FAQs (Admin → Site Settings → Homepage sections) ---------- */
function applyHomepage(){
  const hp = (SETTINGS && SETTINGS.homepage) || {};
  const toggle = (sel, off)=>{ const el = document.querySelector(sel); if(el) el.style.display = off ? "none" : ""; };
  toggle("#collections", hp.showCollections === false);
  toggle("#trustedSection", hp.showTrusted === false);
  toggle("#faqSection", hp.showFaq === false);
  toggle("#reviewsSection", hp.showReviews === false);
  const tg = document.querySelector("#reviewsSection .tgrid");
  if(tg && Array.isArray(hp.reviews) && hp.reviews.length && !tg.dataset.sliding){
    const esc = t=>String(t||"").replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    const safeUrl = u=>/^https?:\/\//i.test(u||"") ? u : "";
    tg.innerHTML = hp.reviews.map(r=>{
      const nm = safeUrl(r.link) ? `<a class="twho-name" href="${esc(safeUrl(r.link))}" target="_blank" rel="noopener">${esc(r.name)}</a>` : `<b class="twho-name">${esc(r.name)}</b>`;
      return `<div class="tcard"><div class="stars">★★★★★</div><p>"${esc(r.text)}"</p><div class="twho"><div class="tav">${esc(r.name.trim().charAt(0).toUpperCase())}</div><div>${nm}<span>${esc(r.role||"")}</span></div></div></div>`;
    }).join("");
  }
  const box = document.querySelector("#faqSection .faq");
  if(box && Array.isArray(hp.faqs) && hp.faqs.length){
    const esc = t=>String(t||"").replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    box.innerHTML = hp.faqs.map(f=>`<div class="faqitem"><div class="faqq">${esc(f.q)}<span class="plus">+</span></div><div class="faqa">${esc(f.a).replace(/\n/g,"<br>")}</div></div>`).join("");
  }
}

/* ---------- FAQ accordion ---------- */
function initFaq(){
  document.querySelectorAll(".faqitem").forEach(item=>{
    item.querySelector(".faqq").addEventListener("click", ()=>{
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faqitem").forEach(i=>i.classList.remove("open"));
      if(!isOpen) item.classList.add("open");
    });
  });
}

/* ---------- enquiry reporting dashboard — reads real rows from Supabase.
   RLS only lets signed-in admins read the enquiries table, so an
   anonymous visitor opening this page directly simply sees an empty/zero
   dashboard rather than real numbers — that's the database enforcing the
   access rule, not a bug here. */
async function initDashboard(){
  const root = document.querySelector("#dashRoot");
  if(!root) return;

  const allEnquiries = await BazDS.getEnquiries();
  const now = Date.now();
  const DAY = 86400000;

  // The 4 top stat cards are always fixed windows (today/7d/30d + latest),
  // regardless of the range picker below — that picker only scopes the
  // charts, activity feed and CSV export, so you can compare "today" against
  // a longer trend without the headline numbers moving under you.
  const todayCount = allEnquiries.filter(e=>now-new Date(e.created_at).getTime() < DAY).length;
  const weekCount = allEnquiries.filter(e=>now-new Date(e.created_at).getTime() < 7*DAY).length;
  const monthCount = allEnquiries.filter(e=>now-new Date(e.created_at).getTime() < 30*DAY).length;

  const statEls = document.querySelectorAll(".dash-card .dnum");
  if(statEls[0]) statEls[0].textContent = todayCount;
  if(statEls[1]) statEls[1].textContent = weekCount;
  if(statEls[2]) statEls[2].textContent = monthCount;
  if(statEls[3]) statEls[3].textContent = allEnquiries.length ? new Date(allEnquiries[0].created_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"}) : "—";
  document.querySelectorAll(".dash-card .dtrend").forEach((el,i)=>{ if(i<3) el.textContent = allEnquiries.length ? "from live enquiries" : "no enquiries logged yet"; });
  const latestLabel = document.querySelectorAll(".dash-card .dlabel")[3];
  if(latestLabel) latestLabel.textContent = "Latest enquiry";
  const latestTrend = document.querySelectorAll(".dash-card .dtrend")[3];
  if(latestTrend) latestTrend.textContent = allEnquiries.length ? `Ref ${allEnquiries[0].ref}` : "none yet";

  function renderRangeDependent(enquiries){
    // top enquired products, by product name recorded on the enquiry row
    const counts = {};
    enquiries.forEach(e=>{ const name = e.product_name || "Unknown product"; counts[name] = (counts[name]||0)+1; });
    const topProducts = Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([name,val])=>({name,val}));
    const barEl = document.querySelector("#barChart");
    if(barEl){
      if(!topProducts.length){
        barEl.innerHTML = `<p style="color:var(--muted);font-size:13.5px">No enquiries in this range yet.</p>`;
      } else {
        const max = Math.max(...topProducts.map(p=>p.val));
        barEl.innerHTML = topProducts.map(p=>`
          <div class="bar-col"><span class="bar-val">${p.val}</span><div class="bar-fill" data-h="${(p.val/max*100).toFixed(0)}"></div><span class="bar-label">${p.name}</span></div>`).join("");
        setTimeout(()=>{ document.querySelectorAll(".bar-fill").forEach(b=>{ b.style.height = b.dataset.h + "%"; }); }, 200);
      }
    }

    // purpose split — look up each enquiry's product to find its purpose
    const purposeCounts = {};
    enquiries.forEach(e=>{
      const p = PRODUCTS.find(x=>x.id===e.product_id);
      const purpose = p ? p.purpose : "Other";
      purposeCounts[purpose] = (purposeCounts[purpose]||0)+1;
    });
    const donutColors = ["#c6f000","#9fc400","#5c7a00","#2d3a1a","#7a9900"];
    const purposeSplit = Object.entries(purposeCounts).map(([label,val],i)=>({label,val,color:donutColors[i%donutColors.length]}));
    const donutEl = document.querySelector("#donutChart");
    if(donutEl){
      if(!purposeSplit.length){
        donutEl.style.background = "var(--soft)";
        document.querySelector("#donutLegend").innerHTML = `<div style="color:var(--muted)">No enquiries in this range</div>`;
      } else {
        const total = purposeSplit.reduce((s,p)=>s+p.val,0);
        let acc = 0;
        const stops = purposeSplit.map(s=>{ const pct = s.val/total*100; const start=acc; acc+=pct; return `${s.color} ${start}% ${acc}%`; }).join(",");
        donutEl.style.background = `conic-gradient(${stops})`;
        document.querySelector("#donutLegend").innerHTML = purposeSplit.map(s=>`<div><i style="background:${s.color}"></i>${s.label} — ${Math.round(s.val/total*100)}%</div>`).join("");
      }
    }

    // recent activity — latest enquiries within the selected range
    const feedEl = document.querySelector("#activityFeed");
    if(feedEl){
      if(!enquiries.length){
        feedEl.innerHTML = `<p style="color:var(--muted);font-size:13.5px">Nothing in this range — widen it, or wait for new WhatsApp enquiries to come in.</p>`;
      } else {
        feedEl.innerHTML = enquiries.slice(0,8).map(e=>{
          const mins = Math.max(1, Math.round((now-new Date(e.created_at).getTime())/60000));
          const timeLabel = mins<60 ? `${mins} min ago` : mins<1440 ? `${Math.round(mins/60)} hr ago` : `${Math.round(mins/1440)} day(s) ago`;
          return `<div class="afeed-item"><div class="afeed-icon">💬</div><div><b>New WhatsApp enquiry received</b><span>Ref ${e.ref} • ${e.product_name||""}${e.quantity?" × "+e.quantity:""} • ${timeLabel}</span></div></div>`;
        }).join("");
      }
    }
  }

  function enquiriesInRange(days){
    if(!days) return allEnquiries; // "0" = all time
    const cutoff = now - days*DAY;
    return allEnquiries.filter(e=>new Date(e.created_at).getTime() >= cutoff);
  }

  function exportCsv(enquiries){
    const header = ["Reference","Product","Quantity","Status","Date"];
    const rows = enquiries.map(e=>[
      e.ref, e.product_name||"", e.quantity||"", e.status||"new",
      new Date(e.created_at).toLocaleString("en-IN")
    ]);
    const csv = [header, ...rows].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `bazarville-enquiries-${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  const rangeSelect = document.querySelector("#dashRangeSelect");
  const exportBtn = document.querySelector("#dashExportBtn");
  const currentRange = ()=> enquiriesInRange(rangeSelect ? Number(rangeSelect.value) : 7);
  renderRangeDependent(currentRange());
  if(rangeSelect) rangeSelect.addEventListener("change", ()=>renderRangeDependent(currentRange()));
  if(exportBtn) exportBtn.addEventListener("click", ()=>exportCsv(currentRange()));
}

/* ---------- track enquiry demo ---------- */
function initTrack(){
  const form = document.querySelector("#trackForm");
  if(!form) return;
  form.addEventListener("submit", e=>{
    e.preventDefault();
    const val = document.querySelector("#trackInput").value.trim();
    const result = document.querySelector("#trackResult");
    if(!val){ return; }
    result.style.display = "block";
    document.querySelector("#trackRef").textContent = val.toUpperCase();
  });
}

/* ---------- collection detail page ---------- */
function initCollectionPage(){
  const root = document.querySelector("#collectionRoot");
  if(!root) return;
  const params = new URLSearchParams(location.search);
  const name = params.get("name") || "Diwali Corporate Gifting";
  const found = COLLECTIONS.find(c=>c.name===name) || COLLECTIONS[0];
  document.querySelector("#collName").textContent = found.name;
  document.querySelector("#collTag").textContent = found.tag;
  document.querySelector("#collImg").src = found.img;
  document.querySelector("#collImg").alt = found.name;
  document.title = found.name + " — Corporate Gifting Collection | Bazarville";
  const cl = document.head.querySelector('link[rel="canonical"]');
  if(cl) cl.href = "https://www.bazarville.com/collection?name=" + encodeURIComponent(found.name);
  renderGrid("#collectionGrid", publishedProducts().slice(0, 8));
}

/* ---------- homepage "Questions" ticker + search bar (admin-editable via Settings) ----------
   Replaces the old static hero banner. Chips scroll in an infinite marquee
   (same .ticker technique used by the topbar strip) and, like the hero
   search box below them, just hand the typed/tapped text to products.html's
   existing ?q= search — there's no separate "AI" engine behind this, it's
   the same smart keyword+taxonomy search products.html already does. */
function renderHeroQuestions(){
  const wrap = document.querySelector("#hqTicker");
  if(!wrap) return;
  const list = (SETTINGS.homepageQuestions && SETTINGS.homepageQuestions.length) ? SETTINGS.homepageQuestions : DEFAULT_HOMEPAGE_QUESTIONS;
  const chips = list.map(q=>`<span class="hq-chip" data-q="${q.replace(/"/g,"&quot;")}">${q}</span>`).join("");
  wrap.innerHTML = chips + chips; // doubled content → seamless loop, same trick as .topbar .ticker
  wrap.querySelectorAll(".hq-chip").forEach(chip=>{
    chip.addEventListener("click", ()=>{ location.href = "products.html?q=" + encodeURIComponent(chip.dataset.q); });
  });
}
function initHeroSearch(){
  const input = document.querySelector("#heroSearchInput");
  const btn = document.querySelector("#heroSearchBtn");
  if(!input || !btn) return;
  function go(){
    const q = input.value.trim();
    if(!q) return;
    location.href = "products.html?q=" + encodeURIComponent(q);
  }
  btn.addEventListener("click", go);
  input.addEventListener("keydown", e=>{ if(e.key==="Enter") go(); });
}

/* ---------- hero banner images (admin-editable via Settings) ----------
   heroImg1 doubles as the homepage's big banner photo (see .hq-banner).
   Until an admin actually uploads one from Site Settings, there's nothing
   to show a random stock photo for, so the banner stays a clean on-brand
   gradient with a tagline (set in index.html) instead — never a generic
   picsum placeholder. The <img> only appears, and the gradient/text hides,
   once a real image is on file. */
function initHeroImages(){
  const map = {heroImg1:0, heroImg2:1, heroImg3:2};
  Object.keys(map).forEach(id=>{
    const el = document.querySelector("#"+id);
    const url = SETTINGS.heroImages && SETTINGS.heroImages[map[id]];
    if(!el || !url) return;
    el.removeAttribute("srcset"); el.removeAttribute("sizes");
    el.src = url;
    el.style.display = "block";
    const banner = document.querySelector("#hqBanner");
    if(id==="heroImg1" && banner) banner.classList.add("has-photo");
  });
  buildBannerSlider();
}
/* Banner = big slider: every uploaded hero image (Settings → hero images) becomes a full-size slide,
   shown uncropped, auto-advancing with dots + swipe. A single image just shows as one big banner. */
function buildBannerSlider(){
  const banner = document.querySelector("#hqBanner");
  const urls = ((SETTINGS.heroImages)||[]).filter(Boolean).slice(0,3);
  if(!banner || !urls.length || banner.dataset.slider) return;
  banner.dataset.slider = "1"; banner.classList.add("has-photo","hq-slider");
  banner.querySelectorAll("img").forEach(i=>i.remove());
  const track = document.createElement("div"); track.className = "hqs-track";
  urls.forEach((u,i)=>{ const im = document.createElement("img"); im.src = u; im.alt = "Bazarville banner "+(i+1); im.loading = i? "lazy":"eager"; track.appendChild(im); });
  banner.insertBefore(track, banner.firstChild);
  if(urls.length < 2) return;
  const dots = document.createElement("div"); dots.className = "hqs-dots";
  urls.forEach((_,i)=>{ const d = document.createElement("button"); d.type="button"; d.setAttribute("aria-label","Slide "+(i+1)); d.addEventListener("click",()=>go(i,true)); dots.appendChild(d); });
  banner.appendChild(dots);
  ["prev","next"].forEach(dir=>{ const a = document.createElement("button"); a.type="button"; a.className="hqs-arrow hqs-"+dir; a.setAttribute("aria-label", dir==="prev"?"Previous slide":"Next slide"); a.textContent = dir==="prev"?"‹":"›"; a.addEventListener("click",()=>go(cur+(dir==="prev"?-1:1),true)); banner.appendChild(a); });
  let cur = 0, timer = null;
  const mark = ()=>[...dots.children].forEach((d,i)=>d.classList.toggle("on", i===cur));
  function go(i, user){ cur = (i+urls.length)%urls.length; track.scrollTo({left: track.clientWidth*cur, behavior:"smooth"}); mark(); if(user) restart(); }
  function restart(){ clearInterval(timer); timer = setInterval(()=>go(cur+1), 4500); }
  track.addEventListener("scroll", ()=>{ const i = Math.round(track.scrollLeft/track.clientWidth); if(i!==cur){ cur = i; mark(); } }, {passive:true});
  banner.addEventListener("pointerdown", ()=>clearInterval(timer));
  banner.addEventListener("pointerup", restart);
  mark(); restart();
}

/* ---------- brand colour theming (admin-editable via Settings) ----------
   The whole site only ever references two accent variables, --lime and
   --lime-deep (a darker shade for hover/shadow), plus --on-accent (the text
   colour to use on TOP of the accent — dark text on a light accent, white
   text on a dark one). Switching the whole site's colour is just computing
   these three from one chosen hex and setting them at the root — no other
   file needs to know a theme change happened. */
function hexToRgb(hex){
  hex = hex.replace("#","");
  if(hex.length===3) hex = hex.split("").map(c=>c+c).join("");
  const n = parseInt(hex,16);
  return {r:(n>>16)&255, g:(n>>8)&255, b:n&255};
}
function darken(hex, amount){
  const {r,g,b} = hexToRgb(hex);
  const f = c => Math.max(0, Math.round(c*(1-amount)));
  return `#${[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,"0")).join("")}`;
}
function relativeLuminance(hex){
  const {r,g,b} = hexToRgb(hex);
  const [R,G,B] = [r,g,b].map(v=>{ v/=255; return v<=.03928 ? v/12.92 : Math.pow((v+.055)/1.055,2.4); });
  return .2126*R + .7152*G + .0722*B;
}
function applyBrandColor(hex){
  if(!hex) return;
  // Site theme is GREEN (Vikas). A saved monochrome/very dark accent (e.g. the old
  // "Charcoal" preset) turned every button and the search bar black after load, so
  // those are ignored here and the stylesheet's green stays in place.
  const {r,g,b} = hexToRgb(hex);
  if(Math.max(r,g,b)-Math.min(r,g,b) < 40 || relativeLuminance(hex) < .12) return;
  const root = document.documentElement.style;
  root.setProperty("--lime", hex);
  root.setProperty("--lime-deep", darken(hex, .2));
  root.setProperty("--on-accent", relativeLuminance(hex) > .5 ? "#1a1a1a" : "#ffffff");
}

/* ---------- brand font (admin-editable via Settings) ---------- */
function applyBrandFont(id){
  const preset = FONT_PRESETS.find(f=>f.id===id) || FONT_PRESETS[0];
  // only Inter + Plus Jakarta Sans ship in the page <head>; load any other chosen preset's family on demand
  if(preset.id!=="inter" && !document.querySelector('link[data-brandfont="'+preset.id+'"]')){
    const l=document.createElement("link"); l.rel="stylesheet"; l.dataset.brandfont=preset.id;
    l.href="https://fonts.googleapis.com/css2?family="+encodeURIComponent(preset.label).replace(/%20/g,"+")+":wght@400;500;600;700&display=swap";
    document.head.appendChild(l);
  }
  document.documentElement.style.setProperty("--font-body", preset.body);
  document.documentElement.style.setProperty("--font-heading", preset.heading);
}

/* ---------- animation intensity (admin-editable via Settings) ----------
   "off"/"full" toggle a body class (CSS in style.css does the heavy lifting —
   killing transitions, or adding the idle 3D card float). --tilt-mult is read
   by attachTilt/initHeroTilt below to scale the mouse-driven tilt depth. */
function applyAnimationLevel(level){
  document.body.classList.remove("anim-off","anim-full");
  if(level==="off") document.body.classList.add("anim-off");
  if(level==="full") document.body.classList.add("anim-full");
  document.documentElement.style.setProperty("--tilt-mult", level==="off" ? "0" : level==="full" ? "1.8" : "1");
}
function getTiltMult(){
  const v = getComputedStyle(document.documentElement).getPropertyValue("--tilt-mult").trim();
  return v ? parseFloat(v) || 1 : 1;
}

/* ---------- shared: nav + ticker duplication + init ---------- */
document.addEventListener("DOMContentLoaded", async ()=>{
  // skeleton cards while the catalogue loads (replaced by renderGrid as soon as data arrives)
  ["#productGrid","#lpGrid","#similarGrid"].forEach(sel=>{ const g=document.querySelector(sel); if(g && !g.children.length){ const rv=g.closest(".reveal, .reveal-zoom, .reveal-left, .reveal-right"); if(rv) rv.classList.add("in"); } if(g && !g.children.length) g.innerHTML = Array(8).fill('<div class="sk-card" aria-hidden="true"><div class="sk-img"></div><div class="sk-line"></div><div class="sk-line sk-short"></div></div>').join(""); });
  document.querySelectorAll(".ticker").forEach(t=>{ if(!t.dataset.doubled){ t.innerHTML += t.innerHTML; t.dataset.doubled = "1"; } });

  // Load the live catalogue from Supabase. If it's not configured yet (fresh
  // clone of this project) or the network call fails, fall back to the
  // built-in demo data so the site never shows up blank.
  try{
    const [products, collections, settings] = await Promise.all([
      BazDS.getProducts({ lite: !!document.querySelector("#productGrid, #lpGrid, #heroImg1, #pd-root") }), BazDS.getCollections(), BazDS.getSettings()
    ]);
    PRODUCTS = products.length ? products : DEFAULT_PRODUCTS;
    // the product page needs the full row (colour galleries, colour stock, 360 view) for the one product it shows
    if(document.querySelector("#pd-root")){
      const pid = BazDS.pageProductId();
      const full = pid ? await BazDS.getProductFull(pid).catch(()=>null) : null;
      if(full){ const i = PRODUCTS.findIndex(x=>x.id===full.id); if(i>=0) PRODUCTS[i] = full; else PRODUCTS.push(full); }
    }
    COLLECTIONS = collections || [];
    SETTINGS = (settings && settings.whatsappNumber) ? settings : DEFAULT_SETTINGS;
  }catch(err){
    console.error("Could not load live data from Supabase — showing built-in demo data instead.", err);
    PRODUCTS = DEFAULT_PRODUCTS; COLLECTIONS = DEFAULT_COLLECTIONS; SETTINGS = DEFAULT_SETTINGS;
  }
  refreshProfessionsList(); // merge any admin-added custom professions into PROFESSIONS before initGalaxy/initFilters run
  applyBrandColor(SETTINGS.brandColor);
  applyBrandFont(SETTINGS.brandFont);
  applyAnimationLevel(SETTINGS.animationLevel);
  applyHomepage();
  const footerWaLink = document.querySelector("#footerWaLink");
  if(footerWaLink) footerWaLink.href = `https://wa.me/${SETTINGS.whatsappNumber||"919827869031"}?text=${encodeURIComponent("Hi Bazarville! I'd like to know more.")}`;
  // #ctaWaLink used to be set here too, back when the "Send WhatsApp Enquiry"
  // CTA banners were plain wa.me links. They're now .js-open-enquiry buttons
  // that open the structured enquiry form instead (see the document-level
  // click delegation near the top of this file), so there's no href left to
  // populate.

  // each page only has some of these roots present — guard clauses handle that — but
  // run every init in its own try/catch too, so one page's issue can never cascade
  // and silently break unrelated features (reveal, menu) on the same page.
  renderAccountBadge();
  renderWishBadge();
  renderCompareBar();
  const inits = [initTopbarSlider, initTestimonialSlider, renderTrustedBrands, ()=>renderCollections("#collGrid"), initCollSlider,
    initFilters, initLandingPage, initProductPage, initGalaxy, initDashboard, initTrack, initCollectionPage,
    initFaq, initParallax, initHeroTilt, initHeroImages, renderHeroQuestions, initHeroSearch, initReveal, initCounters,
    initCartPage, initCheckoutPage, initOrderConfirmPage, initAccountPage, initQuotePage, initNavSearch,
    initMobileNav, initFooterCollapse, initWishlistPage, initComparePage, initRecentlyViewedSection];
  inits.forEach(fn=>{ try{ fn(); } catch(err){ console.error("Bazarville init error:", fn.name, err); } });

  // fire-and-forget enquiry logging — never blocks the WhatsApp redirect itself
  document.addEventListener("click", (e)=>{
    const link = e.target.closest(".wa-mini, #waBtn, .pcard-wa, .pcard-ask");
    if(!link || !link.href) return;
    try{
      const url = new URL(link.href);
      const text = decodeURIComponent(url.searchParams.get("text")||"");
      const refMatch = text.match(/Ref:\s*([A-Z0-9]+)/);
      const qtyMatch = text.match(/Quantity:\s*(\d+)/);
      const nameMatch = text.match(/\*(.+?)\*/);
      if(refMatch) BazDS.logEnquiry({ ref:refMatch[1], productName:nameMatch?nameMatch[1]:"", quantity:qtyMatch?Number(qtyMatch[1]):null });
    }catch(err){ /* non-fatal — logging must never break the enquiry link itself */ }
  });

  // Quick View + wishlist heart delegation — works for cards rendered/re-rendered
  // anywhere on the page (grids, quick view modal itself, product page).
  document.addEventListener("click", (e)=>{
    const wishBtn = e.target.closest(".wish-btn");
    if(wishBtn){ e.preventDefault(); toggleWishlist(Number(wishBtn.dataset.wishId)); return; }
    const qvBtn = e.target.closest(".qv-btn");
    if(qvBtn){ e.preventDefault(); openQuickView(Number(qvBtn.dataset.qvId)); return; }
  });
  // Compare checkbox delegation — revert the checkbox if the COMPARE_MAX cap blocked it.
  document.addEventListener("change", (e)=>{
    const cmp = e.target.closest("[data-cmp-id]");
    if(!cmp) return;
    const id = Number(cmp.dataset.cmpId);
    const ok = toggleCompare(id);
    if(!ok) cmp.checked = inCompare(id);
  });
});


/* ================= 360° SPIN + 3D MODEL VIEWER (product page) =================
   Admin → Edit Product → "360° / 3D view". Two optional media types:
   - p.view360: ordered frame photos → drag to rotate (auto-spins until touched), wheel / pinch / +− to zoom.
   - p.model3d: a .glb URL → Google <model-viewer>: orbit from any angle, zoom, auto-rotate.
   Tabs (Photos / 360° / 3D) only appear when the product actually has that media. */
function initProductViews(p){
  const tabs = document.querySelector("#pdViewTabs"), viewer = document.querySelector("#pdViewer");
  const grid = document.querySelector("#pdGalleryGrid"), dots = document.querySelector("#pdGalleryDots");
  if(!tabs || !viewer) return;
  const frames = Array.isArray(p.view360) ? p.view360.filter(Boolean) : [];
  const model = p.model3d || "";
  if(frames.length < 2 && !model) return;
  const defs = [{id:"photos", label:"📷 Photos"}];
  if(frames.length >= 2) defs.push({id:"spin", label:"🔄 360° View"});
  if(model) defs.push({id:"model", label:"🧊 3D Model"});
  tabs.hidden = false;
  tabs.innerHTML = defs.map((d,i)=>`<button type="button" class="pd-view-tab${i===0?' active':''}" data-view="${d.id}">${d.label}</button>`).join("");
  let cleanup = null;
  function show(id){
    tabs.querySelectorAll(".pd-view-tab").forEach(b=>b.classList.toggle("active", b.dataset.view===id));
    if(cleanup){ cleanup(); cleanup = null; }
    viewer.innerHTML = "";
    const photos = id==="photos";
    viewer.hidden = photos; grid.style.display = photos ? "" : "none"; if(dots) dots.style.display = photos ? "" : "none";
    if(id==="spin") cleanup = mountSpinViewer(viewer, frames, p.name);
    if(id==="model") cleanup = mountModelViewer(viewer, model, p.name);
  }
  tabs.addEventListener("click", (e)=>{ const b = e.target.closest(".pd-view-tab"); if(b) show(b.dataset.view); });
}

function mountSpinViewer(root, frames, alt){
  root.innerHTML = `<div class="spin-stage" tabindex="0" aria-label="360 degree view of ${alt||'product'}">
      <img class="spin-img" alt="${alt||''}" draggable="false">
      <div class="spin-loading">Loading 360° view…</div>
      <div class="spin-hint">⟷ Drag to rotate · scroll / pinch to zoom</div>
      <div class="spin-ctrl">
        <button type="button" data-a="zin" aria-label="Zoom in">＋</button>
        <button type="button" data-a="zout" aria-label="Zoom out">－</button>
        <button type="button" data-a="play" aria-label="Auto rotate">⏯</button>
      </div>
    </div>`;
  const stage = root.querySelector(".spin-stage"), img = root.querySelector(".spin-img"), loading = root.querySelector(".spin-loading");
  let idx = 0, zoom = 1, ox = 50, oy = 50, playing = true, dragging = false, startX = 0, startIdx = 0, timer = null, alive = true;
  const n = frames.length;
  const render = ()=>{ img.src = frames[((idx % n) + n) % n]; img.style.transform = `scale(${zoom})`; img.style.transformOrigin = `${ox}% ${oy}%`; };
  // preload every frame so rotating is instant
  let loaded = 0;
  frames.forEach(u=>{ const im = new Image(); im.onload = im.onerror = ()=>{ if(++loaded >= n) loading.style.display = "none"; }; im.src = u; });
  render();
  const setZoom = (z, e)=>{
    zoom = Math.min(4, Math.max(1, z));
    if(e){ const r = stage.getBoundingClientRect(); ox = ((e.clientX - r.left)/r.width)*100; oy = ((e.clientY - r.top)/r.height)*100; }
    if(zoom===1){ ox = 50; oy = 50; }
    stage.classList.toggle("zoomed", zoom>1);
    render();
  };
  const tick = ()=>{ if(!alive) return; if(playing && !dragging){ idx = (idx + 1) % n; render(); } timer = setTimeout(tick, 110); };
  timer = setTimeout(tick, 600);
  const stepPx = Math.max(6, 360 / n); // pixels of drag per frame
  stage.addEventListener("pointerdown", (e)=>{ if(e.target.closest(".spin-ctrl")) return; dragging = true; playing = false; startX = e.clientX; startIdx = idx; stage.setPointerCapture(e.pointerId); stage.classList.add("grabbing"); root.querySelector(".spin-hint").style.opacity = 0; });
  stage.addEventListener("pointermove", (e)=>{
    if(zoom>1 && !dragging){ const r = stage.getBoundingClientRect(); ox = ((e.clientX - r.left)/r.width)*100; oy = ((e.clientY - r.top)/r.height)*100; render(); }
    if(!dragging) return;
    idx = startIdx - Math.round((e.clientX - startX)/stepPx); render();
  });
  const end = ()=>{ dragging = false; stage.classList.remove("grabbing"); };
  stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
  stage.addEventListener("wheel", (e)=>{ e.preventDefault(); setZoom(zoom + (e.deltaY<0 ? .25 : -.25), e); }, {passive:false});
  stage.addEventListener("dblclick", (e)=> setZoom(zoom>1 ? 1 : 2.2, e));
  stage.addEventListener("keydown", (e)=>{ if(e.key==="ArrowLeft"){ playing=false; idx--; render(); } if(e.key==="ArrowRight"){ playing=false; idx++; render(); } });
  // pinch-to-zoom (two pointers)
  const pts = new Map(); let pinch0 = 0, zoom0 = 1;
  stage.addEventListener("pointerdown", (e)=>{ pts.set(e.pointerId, e); if(pts.size===2){ const [a,b] = [...pts.values()]; pinch0 = Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY); zoom0 = zoom; dragging = false; } });
  stage.addEventListener("pointermove", (e)=>{ if(!pts.has(e.pointerId)) return; pts.set(e.pointerId, e); if(pts.size===2 && pinch0){ const [a,b] = [...pts.values()]; setZoom(zoom0 * Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY)/pinch0); } });
  const up = (e)=>{ pts.delete(e.pointerId); if(pts.size<2) pinch0 = 0; };
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  root.querySelector(".spin-ctrl").addEventListener("click", (e)=>{
    const a = e.target.closest("button")?.dataset.a; if(!a) return;
    if(a==="zin") setZoom(zoom + .5); if(a==="zout") setZoom(zoom - .5); if(a==="play") playing = !playing;
  });
  return ()=>{ alive = false; clearTimeout(timer); };
}

let _modelViewerLoading = null;
function loadModelViewerLib(){
  if(window.customElements && customElements.get("model-viewer")) return Promise.resolve();
  if(_modelViewerLoading) return _modelViewerLoading;
  _modelViewerLoading = new Promise((resolve, reject)=>{
    const s = document.createElement("script");
    s.type = "module";
    s.src = "https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js";
    s.onload = resolve; s.onerror = ()=>{ _modelViewerLoading = null; reject(new Error("3D viewer could not load")); };
    document.head.appendChild(s);
  });
  return _modelViewerLoading;
}
function mountModelViewer(root, url, alt){
  root.innerHTML = `<div class="model-stage"><div class="spin-loading">Loading 3D model…</div></div>`;
  const stage = root.querySelector(".model-stage");
  let dead = false;
  loadModelViewerLib().then(()=>{
    if(dead) return;
    stage.innerHTML = `<model-viewer src="${url}" alt="3D model of ${alt||'product'}" camera-controls auto-rotate auto-rotate-delay="1500" touch-action="pan-y" shadow-intensity="1" exposure="1.05" interaction-prompt="auto" style="width:100%;height:100%;background:transparent"></model-viewer>
      <div class="spin-hint">Drag to orbit · scroll / pinch to zoom · right-drag to pan</div>`;
  }).catch(()=>{ stage.innerHTML = `<div class="spin-loading">Sorry — the 3D model could not be loaded.</div>`; });
  return ()=>{ dead = true; };
}


/* ---------- homepage: "Trusted by" brand logos (Admin → Site Settings → Trusted by) ----------
   When the admin has added brands, the strip shows their logos (or the name if no logo) in the same
   auto-scrolling marquee. With none added it keeps the sample chips already in index.html. */
function renderTrustedBrands(){
  const strip = document.querySelector(".logostrip"); if(!strip) return;
  const brands = (SETTINGS.trustedBrands || []).filter(b=>b && (b.logo || b.name));
  if(!brands.length) return;
  const esc = t=>String(t||"").replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const clickable = b => !!(b.details || b.link);
  const chip = (b,i) => {
    const cls = "logochip" + (b.logo?" logochip-img":"") + (clickable(b)?" logochip-click":"");
    const attrs = clickable(b) ? ` data-bi="${i}" role="button" tabindex="0"` : "";
    return b.logo
      ? `<div class="${cls}"${attrs} title="${esc(b.name)}"><img src="${esc(b.logo)}" alt="${esc(b.name)}" loading="lazy" onerror="this.style.display='none'">${b.name?`<span class="lc-name">${esc(b.name)}</span>`:""}</div>`
      : `<div class="${cls}"${attrs}><span class="dot"></span>${esc(b.name)}</div>`;
  };
  // repeat the list until it is wide enough, then double it — the CSS animation scrolls exactly 50%
  let idx = brands.map((_,i)=>i);
  while(idx.length < 8) idx = idx.concat(brands.map((_,i)=>i));
  const html = idx.map(i=>chip(brands[i], i)).join("");
  strip.innerHTML = html + html;
  if(strip.dataset.bound) return; strip.dataset.bound = "1";
  const open = el=>{
    const b = brands[Number(el.dataset.bi)]; if(!b) return;
    if(!b.details){ window.open(/^https?:\/\//i.test(b.link)?b.link:"https://"+b.link, "_blank", "noopener"); return; }
    let m = document.querySelector("#brandModal");
    if(!m){ m = document.createElement("div"); m.id = "brandModal"; m.className = "brand-modal"; document.body.appendChild(m);
      m.addEventListener("click", e=>{ if(e.target===m || e.target.closest(".bm-close")) m.classList.remove("open"); });
      document.addEventListener("keydown", e=>{ if(e.key==="Escape") m.classList.remove("open"); }); }
    const safeLink = /^https?:\/\//i.test(b.link||"") ? b.link : (b.link ? "https://"+b.link : "");
    m.innerHTML = `<div class="bm-card"><button type="button" class="bm-close" aria-label="Close">✕</button>
      ${b.logo?`<img class="bm-logo" src="${esc(b.logo)}" alt="${esc(b.name)}">`:""}
      <h3>${esc(b.name)}</h3>
      <p>${esc(b.details).replace(/\n/g,"<br>")}</p>
      ${safeLink?`<a class="btn btn-lime" href="${esc(safeLink)}" target="_blank" rel="noopener">Visit website →</a>`:""}</div>`;
    m.classList.add("open");
  };
  strip.addEventListener("click", e=>{ const el = e.target.closest("[data-bi]"); if(el) open(el); });
  strip.addEventListener("keydown", e=>{ if(e.key==="Enter"){ const el = e.target.closest("[data-bi]"); if(el) open(el); } });
}

/* ---------- homepage: "Trending Now" — products the admin starred (Edit Product → ★ Trending) ---------- */
function renderTrendingNow(){
  const sec = document.querySelector("#trendingSection"), grid = document.querySelector("#trendingGrid");
  if(!sec || !grid) return;
  const list = publishedProducts().filter(p=>p.trending);
  if(!list.length){ sec.hidden = true; return; }
  sec.hidden = false;
  renderGrid("#trendingGrid", list.slice(0,8));
}


/* ---------- homepage: "What buyers say" — auto-sliding reviews (Vikas) ---------- */
function initTestimonialSlider(){
  const grid = document.querySelector(".tgrid");
  if(!grid || grid.dataset.sliding) return;
  const cards = [...grid.children]; if(!cards.length) return;
  grid.dataset.sliding = "1";
  cards.forEach(c=>c.classList.remove("reveal","in"));
  const track = document.createElement("div");
  track.className = "tslide-track";
  let seq = cards.slice(); while(seq.length < 6) seq = seq.concat(cards);
  const once = seq.map((c,i)=> i<cards.length ? c : c.cloneNode(true));
  [...once, ...once.map(c=>c.cloneNode(true))].forEach(c=>track.appendChild(c));
  grid.className = "tslider"; grid.innerHTML = ""; grid.appendChild(track);
  track.style.animationDuration = (once.length * 6) + "s";
}


/* ---------- top announcement bar: seamless scrolling marquee (Vikas) ---------- */
function initTopbarSlider(){
  const bar = document.querySelector(".topbar"); if(!bar || bar.dataset.slider) return;
  const msgs = [...bar.querySelectorAll(".ticker > span")].map(x=>x.textContent.trim()).filter(Boolean);
  if(!msgs.length) return;
  bar.dataset.slider = "1";
  const half = [...msgs, ...msgs].map(m=>`<span>${m}</span>`).join("");
  bar.innerHTML = `<div class="tb-track">${half}${half}</div>`;
}

/* Keep stock fresh: a storefront tab left open (or restored from the back/forward cache) re-loads itself
   when it becomes visible again after a few minutes, so stock / price / publish changes made in Inventory show up. */
(function(){
  if(/\/(checkout|cart|account|quote|order-confirmation|admin|inventory|pos)/.test(location.pathname)) return;   // never reload mid-form
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", ()=>{
    if(document.hidden){ hiddenAt = Date.now(); return; }
    if(hiddenAt && Date.now() - hiddenAt > 120000) location.reload();
    hiddenAt = 0;
  });
  window.addEventListener("pageshow", e=>{ if(e.persisted) location.reload(); });
})();


/* Safety net: any image that ends up without a useful alt gets a descriptive one (name from the nearest heading/title). */
(function(){
  const fix = ()=>{
    document.querySelectorAll("img").forEach(im=>{
      if(im.getAttribute("alt")) return;
      if(im.closest("[aria-hidden='true']") && !im.closest(".pcard,.bx-card")) { if(im.getAttribute("alt")===null) im.setAttribute("alt",""); return; }
      const host = im.closest(".pcard,.bx-card,.gc-card,article,li,a,figure,div");
      const h = host && host.querySelector("h1,h2,h3,h4,b,strong");
      const name = (h && h.textContent.trim().slice(0,80)) || im.getAttribute("title") || "";
      im.setAttribute("alt", name ? name + " – custom branded corporate gift" : "Bazarville custom branded corporate gifts");
    });
  };
  let t; const later = ()=>{ clearTimeout(t); t = setTimeout(fix, 300); };
  document.addEventListener("DOMContentLoaded", ()=>{ fix(); new MutationObserver(later).observe(document.body,{childList:true,subtree:true}); });
})();
