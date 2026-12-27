// Server-rendered product page: /product?id=N is rewritten here (vercel.json).
// It serves the normal product page shell, but with this product's own <title>, meta description,
// canonical, Open Graph tags, JSON-LD Product schema, H1 and description already in the HTML,
// so Google and AI crawlers see a unique page per product without running JavaScript.
// The page's JavaScript then takes over exactly as before.
const SITE = "https://www.bazarville.com";
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const jsonLd = o => JSON.stringify(o).replace(/</g, "\\u003c");
const trim = (s, n) => { s = String(s).replace(/\s+/g, " ").trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…"; };

async function readLocal(rel) {
  try { return require("fs").readFileSync(require("path").join(process.cwd(), rel), "utf8"); } catch (e) { /* not bundled: fetch the public copy */ }
  const r = await fetch(`${SITE}/${rel}`); if (!r.ok) throw new Error(rel + " " + r.status); return r.text();
}

function buildSeo(p) {
  const tiers = (Array.isArray(p.tiers) && p.tiers.length ? p.tiers : []).map(t => ({ min: Number(t.min), price: Number(t.price) })).filter(t => t.price > 0);
  const lowest = tiers.length ? Math.min(...tiers.map(t => t.price)) : 0, highest = tiers.length ? Math.max(...tiers.map(t => t.price)) : 0;
  const co = p.color_images || {};
  const desc0 = typeof co._desc === "string" ? co._desc.trim() : "";
  const moq = p.moq || (tiers[0] && tiers[0].min) || 1;
  const title = p.meta_title || trim(`${p.name} – Bulk Order with Logo | Bazarville`, 70);
  const metaDesc = p.meta_description || trim(`${p.name} for corporate gifting in bulk across India. MOQ ${moq} pcs${lowest ? `, bulk price from ₹${lowest}/pc` : ""}, logo printing, design proof before dispatch. Enquire on WhatsApp.`, 158);
  return { tiers, lowest, highest, desc0, moq, title, metaDesc, details: Array.isArray(co._details) ? co._details : [] };
}

function ssrBlock(p, s) {
  const rows = s.tiers.map((t, i) => `<tr><td>${t.min}${i === s.tiers.length - 1 ? "+" : "–" + (s.tiers[i + 1].min - 1)} pcs</td><td>₹${t.price} per piece</td></tr>`).join("");
  return `<article class="pd-ssr" itemscope itemtype="https://schema.org/Product" style="max-width:760px;margin:8px auto 24px">
<p style="margin:0 0 6px;font-size:13px">${esc(p.cat || "")}</p>
<h1 itemprop="name" style="font-size:30px;line-height:1.2;margin:0 0 10px">${esc(p.name)}</h1>
<p itemprop="description" style="margin:0 0 12px">${esc(s.desc0 || `${p.name} for corporate gifting and bulk orders. Minimum order ${s.moq} pcs, quantity-based pricing, logo printing and design approval before dispatch. Raise a structured enquiry on WhatsApp.`)}</p>
${s.details.length ? `<ul style="margin:0 0 12px;padding-left:18px">${s.details.slice(0, 12).map(d => `<li>${esc(typeof d === "string" ? d : (d.label ? d.label + ": " + d.value : JSON.stringify(d)))}</li>`).join("")}</ul>` : ""}
${rows ? `<table style="border-collapse:collapse;margin:0 0 12px"><caption style="text-align:left;font-weight:700;margin-bottom:4px">Bulk pricing</caption><tbody>${rows}</tbody></table>` : ""}
<p style="margin:0">Minimum order quantity: ${s.moq} pcs. Delivery across India.</p>
</article>`;
}

module.exports = async (req, res) => {
  let html;
  try { html = await readLocal("assets/product-shell.html"); }
  catch (e) { res.status(500).send("Product page is temporarily unavailable."); return; }
  const id = parseInt(String((req.query && req.query.id) || ""), 10);
  let p = null;
  if (id > 0) {
    try {
      const cfg = await readLocal("assets/supabase-config.js");
      const url = /SUPABASE_URL\s*=\s*"([^"]+)"/.exec(cfg)[1], key = /SUPABASE_ANON_KEY\s*=\s*"([^"]+)"/.exec(cfg)[1];
      const r = await fetch(`${url}/rest/v1/products?id=eq.${id}&select=*`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
      if (r.ok) { const rows = await r.json(); p = rows[0] || null; }
    } catch (e) { /* fall through to the plain shell */ }
  }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  if (!p || (p.status && p.status !== "published")) {
    // unknown / unpublished product: still serve the page (the app shows its own message) but keep it out of search
    res.setHeader("Cache-Control", "public, s-maxage=60");
    res.status(200).send(html.replace('<meta name="robots" content="noindex,follow">', '<meta name="robots" content="noindex,follow">'));
    return;
  }
  const s = buildSeo(p);
  const url = `${SITE}/product?id=${p.id}`;
  const img = (p.images && p.images[0]) ? (/^https?:/.test(p.images[0]) ? p.images[0] : SITE + "/" + String(p.images[0]).replace(/^\//, "")) : SITE + "/assets/og-image.png";
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: s.desc0 || s.metaDesc, image: p.images || [img],
    category: p.cat, url, sku: String(p.id), brand: { "@type": "Brand", name: "Bazarville" },
  };
  if (s.lowest) ld.offers = { "@type": "AggregateOffer", priceCurrency: "INR", lowPrice: s.lowest, highPrice: s.highest, offerCount: s.tiers.length, availability: p.stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url };
  const set = (re, to) => { html = html.replace(re, () => to); };
  set(/<title>[^<]*<\/title>/, `<title>${esc(s.title)}</title>`);
  set(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="index,follow,max-image-preview:large">');
  set(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(s.metaDesc)}">`);
  set(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(s.title)}">`);
  set(/<meta property="og:type" content="[^"]*">/, '<meta property="og:type" content="product">');
  set(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(s.metaDesc)}">`);
  set(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  set(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${esc(img)}">`);
  set(/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${esc(img)}">`);
  set(/<\/head>/, `<script type="application/ld+json" id="pd-jsonld">${jsonLd(ld)}</script></head>`);
  set(/<div id="pd-root"><\/div>/, `<div id="pd-root">${ssrBlock(p, s)}</div>`);
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
  res.status(200).send(html);
};
