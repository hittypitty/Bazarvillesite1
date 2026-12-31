// Dynamic sitemap: static pages + SEO landing pages + every published product (read from Supabase), served at /sitemap.xml
const SITE = "https://www.bazarville.com";
// [path, priority, lastmod] — lastmod is the date the page's content last really changed; bump it when you edit that page.
const STATIC = [
  ["/", 1.0, "2026-12-27"], ["/products", 0.9, "2026-12-27"], ["/galaxy", 0.8, "2026-12-27"],
  ["/corporate-gifting-india", 0.9, "2026-12-27"],
  ["/custom-water-bottles-bulk-india", 0.8, "2026-12-27"], ["/corporate-diaries-bulk-india", 0.8, "2026-12-27"],
  ["/custom-printed-mugs-bulk-india", 0.8, "2026-12-27"], ["/custom-pens-bulk-india", 0.8, "2026-12-27"],
  ["/custom-tshirts-corporate-india", 0.8, "2026-12-27"], ["/corporate-gift-hampers-india", 0.8, "2026-12-27"],
  ["/employee-onboarding-kits-india", 0.8, "2026-12-27"], ["/corporate-gifts-under-500", 0.7, "2026-12-27"],
  ["/corporate-gifts-under-1000", 0.7, "2026-12-27"], ["/diwali-corporate-gifts-bulk-india", 0.7, "2026-12-27"],
  ["/new-year-corporate-gifts-india", 0.7, "2026-12-27"],
  ["/about", 0.6, "2026-12-27"], ["/contact", 0.6, "2026-12-27"], ["/privacy", 0.3, "2026-12-27"],
];
const slug = n => String(n || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "") || "product";
module.exports = async (req, res) => {
  let urls = STATIC.map(([p, pr, lm]) => ({ loc: SITE + p, pr, lm }));
  try {
    const cfg = require("fs").readFileSync(require("path").join(process.cwd(), "assets/supabase-config.js"), "utf8");
    const url = /SUPABASE_URL\s*=\s*"([^"]+)"/.exec(cfg)[1], key = /SUPABASE_ANON_KEY\s*=\s*"([^"]+)"/.exec(cfg)[1];
    const h = { apikey: key, Authorization: `Bearer ${key}` };
    // use the row's own updated_at when the column exists; otherwise fall back to id/status only
    let r = await fetch(`${url}/rest/v1/products?select=id,name,status,updated_at&order=id`, { headers: h });
    if (!r.ok) r = await fetch(`${url}/rest/v1/products?select=id,name,status&order=id`, { headers: h });
    if (r.ok) (await r.json()).filter(p => !p.status || p.status === "published").forEach(p =>
      urls.push({ loc: `${SITE}/product/${slug(p.name)}-${p.id}`, pr: 0.7, lm: p.updated_at ? String(p.updated_at).slice(0, 10) : null }));
  } catch (e) { /* fall back to the static pages only */ }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map(u => `  <url><loc>${u.loc}</loc>${u.lm ? `<lastmod>${u.lm}</lastmod>` : ""}<priority>${u.pr}</priority></url>`).join("\n") + `\n</urlset>\n`;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.status(200).send(xml);
};
