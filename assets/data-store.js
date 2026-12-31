/* ===================== BAZARVILLE — Supabase-backed data layer =====================
   Single place the rest of the site talks to for data. Everything here is
   async (returns Promises) because it now hits a real Supabase database
   instead of localStorage — script.js and admin.js await these calls.

   Field-name note: the app (script.js/admin.js) uses `img` for a product's
   image array everywhere, but the database column is `images` (clearer in
   SQL). This file is the only place that translates between the two, so
   nothing else in the codebase needs to know or care. */
const BazDS = (function(){
  const BUCKET = "bazarville-media";
  let client = null;

  function getClient(){
    if(client) return client;
    if(typeof supabase === "undefined"){
      console.error("Supabase JS library not loaded — check the <script> tag order in this page's <head>.");
      return null;
    }
    if(!SUPABASE_URL || SUPABASE_URL.includes("YOUR-PROJECT")){
      console.error("Supabase not configured yet — fill in assets/supabase-config.js with your project URL and anon key.");
      return null;
    }
    client = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return client;
  }

  /* Display/storage rule for names: first letter of every word capital (colour names, product names, categories…). Acronyms (DTF, GSM, LED…) and mixed-case words (mAh, iPhone) are left as they are. */
  const ACRONYMS = new Set(["DTF","UV","LED","GSM","USB","PVC","PET","HD","RGB","CMYK","QR","OEM","PU","EVA","ABS","TPU","DTG","TV","AC","DC","SKU","MOQ","PQ","LCD","GPS","NFC","PP","PE","UPS","CD","DVD","MDF","XS","XL","XXL","XXXL","ID"]);
  function titleCase(s){
    if(s==null) return s;
    return String(s).replace(/[A-Za-z][A-Za-z0-9']*/g, (t, off, str)=>{
      if(off>0 && /\d/.test(str[off-1])) return t;               // 5ml, 320gsm: unit glued to a number
      if(/\d/.test(t)) return t[0]===t[0].toLowerCase() ? t[0].toUpperCase()+t.slice(1) : t;   // T49P4, A4
      if(t===t.toLowerCase()) return t[0].toUpperCase()+t.slice(1);
      if(t===t.toUpperCase()) return (t.length===1 || ACRONYMS.has(t)) ? t : t[0]+t.slice(1).toLowerCase();
      if(/^[A-Z]{2,}[a-z]+$/.test(t) && !/^[A-Z]{2,}s$/.test(t)) return t[0]+t.slice(1).toLowerCase();   // typo like "BLue" (but LEDs stays)
      return t;                                                    // mixed case (mAh, iPhone) stays
    });
  }
  const tcMap = o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[k, titleCase(v)]));

  function dbToApp(row){
    const {images, print_options, meta_title, meta_description, color_images, color_stock, view_360, model_url, ...rest} = row;
    return {
      ...rest,
      name: titleCase(rest.name), cat: titleCase(rest.cat), brand: titleCase(rest.brand),
      img: images || [],
      // Optional per-colour gallery override — e.g. {"#1a1a1a":["url1"]}. A
      // colour missing here (or predating the add_color_images.sql migration)
      // just falls back to `img` above, so nothing changes for any existing
      // product until an admin deliberately assigns colour-specific photos.
      colorImages: Object.fromEntries(Object.entries(color_images || {}).filter(([k])=>k!=="_names"&&k!=="_details"&&k!=="_desc"&&k!=="_stock")),
      colorNames: tcMap(color_images && color_images._names),
      desc: (color_images && typeof color_images._desc === "string") ? color_images._desc : "",
      details: (color_images && Array.isArray(color_images._details)) ? color_images._details : [],
      // Per-colour stock QUANTITY — POS-only (see add_pos.sql). A colour
      // missing here just means its quantity hasn't been set in POS yet;
      // it's unrelated to the plain in-stock/out-of-stock `stock` flag used
      // everywhere else on the site.
      // Stock quantities live in products.color_stock; a copy also rides inside color_images._stock so tracking still works
      // even before add_pos.sql has been run (the column is then simply missing).
      colorStock: (color_stock && Object.keys(color_stock).length) ? color_stock : ((color_images && color_images._stock) || {}),
      // 360° spin frames (ordered image URLs) and an optional 3D model (.glb) URL — see add_360_view.sql.
      view360: Array.isArray(view_360) ? view_360 : [],
      model3d: model_url || "",
      professions: row.professions && row.professions.length ? row.professions : (row.profession ? [row.profession] : []),
      // Purpose/Occasion: same "array is the source of truth, singular kept for
      // backward compatibility" pattern as profession/professions above. If a
      // product predates the add_multi_purpose_occasion.sql migration (or that
      // migration hasn't been run yet), row.purposes/occasions will be
      // undefined/empty — fall back to the single legacy value so nothing
      // appears to lose its purpose/occasion.
      purposes: row.purposes && row.purposes.length ? row.purposes : (row.purpose ? [row.purpose] : []),
      occasions: row.occasions && row.occasions.length ? row.occasions : (row.occasion ? [row.occasion] : []),
      printOptions: print_options || [],
      metaTitle: meta_title || "",
      metaDescription: meta_description || ""
    };
  }
  function appToDb(p){
    const {img, printOptions, metaTitle, metaDescription, colorImages, colorNames, details, desc, colorStock, view360, model3d, ...rest} = p;
    if(rest.name!=null) rest.name = titleCase(rest.name); if(rest.cat!=null) rest.cat = titleCase(rest.cat); if(rest.brand) rest.brand = titleCase(rest.brand);
    return {
      ...rest,
      images: img || [],
      // colour display names ride along inside the existing color_images jsonb under a reserved "_names" key (no new column / SQL needed)
      color_images: {...(colorImages || {}), ...(colorNames && Object.keys(colorNames).length ? {_names: tcMap(colorNames)} : {}), ...(details && details.length ? {_details: details} : {}), ...(desc && desc.trim() ? {_desc: desc.trim()} : {}), ...(colorStock && Object.keys(colorStock).length ? {_stock: colorStock} : {})},
      color_stock: colorStock || {},
      view_360: view360 || [],
      model_url: model3d || "",
      profession: (p.professions && p.professions[0]) || p.profession || "",
      professions: p.professions || (p.profession ? [p.profession] : []),
      purpose: (p.purposes && p.purposes[0]) || p.purpose || "",
      occasion: (p.occasions && p.occasions[0]) || p.occasion || "",
      purposes: p.purposes || (p.purpose ? [p.purpose] : []),
      occasions: p.occasions || (p.occasion ? [p.occasion] : []),
      print_options: printOptions || [],
      meta_title: metaTitle || "",
      meta_description: metaDescription || ""
    };
  }

  // ---- bot guard (no third-party service): honeypot + minimum fill time + per-browser rate limit + sanity checks.
  // A blocked submit looks successful to the sender (nothing is written), so bots get no signal to adapt to.
  const T0 = Date.now();
  const Guard = {
    rate(kind, max, windowMs){
      try{
        const k = "bzv_rl_" + kind, now = Date.now();
        const arr = (JSON.parse(localStorage.getItem(k) || "[]")).filter(t => now - t < windowMs);
        if(arr.length >= max) return false;
        arr.push(now); localStorage.setItem(k, JSON.stringify(arr)); return true;
      }catch(e){ return true; } // storage blocked: do not lock real people out
    },
    tooFast(minMs){ return Date.now() - T0 < minMs; },
    sane({name, phone, product}){
      const digits = String(phone || "").replace(/\D/g, "");
      if(phone != null && (digits.length < 10 || digits.length > 13)) return false;
      if(name != null && !/[A-Za-z\u0900-\u097F]{2}/.test(name)) return false;
      if(product != null && (String(product).match(/https?:\/\//gi) || []).length > 1) return false; // link-spam
      return true;
    }
  };

  // Public pages keep the product rows in sessionStorage for 2 minutes, so moving between pages
  // does not re-download the whole catalogue each time. Admin / inventory / POS always read live data.
  const PCACHE_TTL = 120000, PCACHE_STALE = 6*3600000;
  const LITE_COLS = "id,name,cat,profession,professions,purpose,occasion,purposes,occasions,brand,moq,bulk,stock,status,colors,sizes,print_options,tiers,images,trending,slug,meta_title,meta_description,updated_at";
  const isStaffPage = () => /\/(admin|inventory|pos|pos-login|dashboard)(\.html)?$/i.test(location.pathname);
  function clearProductCache(){ try{ sessionStorage.removeItem("bzv_products_v1"); sessionStorage.removeItem("bzv_products_lite_v1"); }catch(e){} }
  // Listing pages ask for {lite:true}: same products without the heavy per-colour gallery/stock/360 columns, which
  // the product page loads for just the one product it shows. Public pages also keep the rows in sessionStorage:
  // fresh for 2 minutes, then shown instantly while a background refresh updates the copy for the next page.
  async function fetchProductRows(sb, lite){
    if(lite){
      const r = await sb.from("products").select(LITE_COLS).order("id");
      if(!r.error) return r.data;
      console.warn("lite product query failed, using full query:", r.error.message);
    }
    const { data, error } = await sb.from("products").select("*").order("id");
    if(error){ console.error("getProducts:", error.message); return null; }
    return data;
  }
  async function getProducts(opts){
    const sb = getClient(); if(!sb) return [];
    const lite = !!(opts && opts.lite) && !isStaffPage();
    const key = lite ? "bzv_products_lite_v1" : "bzv_products_v1";
    const save = rows => { if(!isStaffPage()){ try{ sessionStorage.setItem(key, JSON.stringify({t:Date.now(), rows})); }catch(e){} } };
    if(!isStaffPage()){
      try{
        const c = JSON.parse(sessionStorage.getItem(key) || "null");
        if(c && Array.isArray(c.rows) && c.rows.length){
          const age = Date.now() - c.t;
          if(age < PCACHE_TTL) return c.rows.map(dbToApp);
          if(age < PCACHE_STALE){ fetchProductRows(sb, lite).then(r => { if(r) save(r); }).catch(()=>{}); return c.rows.map(dbToApp); }
        }
      }catch(e){}
    }
    const rows = await fetchProductRows(sb, lite);
    if(!rows) return [];
    save(rows);
    return rows.map(dbToApp);
  }
  // One product with every column (colour galleries, colour stock, 360 view) — for the product page.
  async function getProductFull(id){
    const sb = getClient(); if(!sb) return null;
    const { data, error } = await sb.from("products").select("*").eq("id", id).maybeSingle();
    if(error || !data) return null;
    return dbToApp(data);
  }

  async function upsertProduct(product){
    clearProductCache();
    const sb = getClient(); if(!sb) return null;
    const row = appToDb(product);
    const id = row.id;
    delete row.id; // the "id" column is an identity column the DB assigns — it
                   // can never be sent in an insert/update payload, or Postgres
                   // rejects it with "cannot insert a non-DEFAULT value into
                   // column id". Editing an existing product goes through
                   // .update().eq("id", id) instead, which targets the row by
                   // id without ever writing to that column.
    const runQuery = (r) => (id ? sb.from("products").update(r).eq("id", id) : sb.from("products").insert(r));
    // Columns that only exist once their matching migration has been run —
    // add_multi_purpose_occasion.sql (purposes/occasions) and
    // add_color_images.sql (color_images). On a database where NONE of these
    // migrations have been run yet, Supabase reports them missing ONE AT A
    // TIME (one error per save attempt, naming only the first column it hit),
    // so a single strip-and-retry isn't enough — it fixes the first missing
    // column, then immediately fails again on the next one. Loop instead:
    // keep stripping whichever migratable column the latest error names and
    // retrying, until the save succeeds or the error is something else
    // entirely (a real problem, not a missing-migration one).
    const MIGRATABLE_COLUMNS = ["purposes","occasions","color_images","color_stock","trending","view_360","model_url"];
    let safeRow = {...row};
    let stripped = [];
    let data, error;
    for(let attempt = 0; attempt <= MIGRATABLE_COLUMNS.length; attempt++){
      // .select() (not .single()) — an UPDATE that touches 0 rows (row deleted, or blocked by
      // row-level security) used to surface as the cryptic "Cannot coerce the result to a single JSON object".
      let rows;
      ({data: rows, error} = await runQuery(safeRow).select());
      if(!error && (!rows || !rows.length)){
        if(id){
          // Row not updated: figure out whether the product is gone or we're simply not allowed.
          const chk = await sb.from("products").select("id").eq("id", id).maybeSingle();
          if(chk.data){
            error = {message: "Save blocked: this login doesn't have permission to edit products. Log out and log in again with the admin account (and make sure supabase/add_user_permissions.sql / RLS policies are run)."};
          }else{
            // product no longer exists in this database (e.g. DB was changed) — save it as a new product instead
            ({data: rows, error} = await sb.from("products").insert(safeRow).select());
          }
        }else{
          error = {message: "Save blocked: product was not created (permission/RLS issue). Log in again with the admin account."};
        }
      }
      data = rows && rows[0];
      if(!error) break;
      const col = MIGRATABLE_COLUMNS.find(c => !stripped.includes(c) && new RegExp(`'${c}'|${c}\\b`, "i").test(error.message));
      if(!col) break; // not a missing-migration error (or nothing left to strip) — surface it as-is
      delete safeRow[col];
      stripped.push(col);
    }
    if(stripped.length && !error){
      // Saved fine (minus whichever newer field(s) need their migration) —
      // just warn in the console rather than failing the save in the admin UI.
      console.warn(`Product saved, but these newer fields couldn't be saved because their migration hasn't been run yet in Supabase: ${stripped.join(", ")}. Run the matching .sql file(s) from the supabase/ folder in the Supabase SQL Editor.`);
    }
    if(error){ console.error("upsertProduct:", error.message); throw error; }
    const saved = dbToApp(data);
    // let the admin UI warn when a newer field (e.g. trending / 360° view) was dropped because its migration hasn't been run
    if(stripped.length) Object.defineProperty(saved, "__stripped", {value: stripped});
    return saved;
  }

  async function deleteProduct(id){
    clearProductCache();
    const sb = getClient(); if(!sb) return false;
    const { error } = await sb.from("products").delete().eq("id", id);
    if(error){ console.error("deleteProduct:", error.message); throw error; }
    return true;
  }

  async function getCollections(){
    const sb = getClient(); if(!sb) return [];
    const { data, error } = await sb.from("collections").select("*").order("sort_order");
    if(error){ console.error("getCollections:", error.message); return []; }
    return data.map(c => ({ name:c.name, tag:c.tag, img:c.image_url, id:c.id, sort_order:c.sort_order }));
  }

  async function upsertCollection(coll){
    const sb = getClient(); if(!sb) return null;
    const row = { name: coll.name, tag: coll.tag, image_url: coll.img, sort_order: coll.sort_order || 0 };
    // same identity-column rule as products — never send "id" in the payload.
    const query = coll.id
      ? sb.from("collections").update(row).eq("id", coll.id)
      : sb.from("collections").insert(row);
    const { data, error } = await query.select().single();
    if(error){ console.error("upsertCollection:", error.message); throw error; }
    return { name:data.name, tag:data.tag, img:data.image_url, id:data.id, sort_order:data.sort_order };
  }

  async function deleteCollection(id){
    const sb = getClient(); if(!sb) return false;
    const { error } = await sb.from("collections").delete().eq("id", id);
    if(error){ console.error("deleteCollection:", error.message); throw error; }
    return true;
  }

  // Default Purpose/Occasion lists — kept here too (duplicated from script.js's
  // DEFAULT_PURPOSES/DEFAULT_OCCASIONS) so getSettings() always returns a full,
  // usable list even before the add_taxonomies.sql migration has been run
  // (i.e. the settings row's purposes/occasions/custom_professions columns
  // don't exist yet, or exist but are still empty on a fresh row).
  const DEFAULT_PURPOSES_FALLBACK = [
    "Client Gifts","Employee / Staff Gifts","Office & Workplace","Corporate Events",
    "Awards & Recognition","Onboarding / Joining Kits","Marketing & Promotion",
    "Branding & Corporate Identity","Conferences / Seminars / Workshops",
    "Dealer / Distributor Gifts","Employee Appreciation","Welcome / Gift Kits",
    "Festive Gifting","Travel / Utility Gifting","Team / Group Gifting"
  ];
  const DEFAULT_OCCASIONS_FALLBACK = [
    "Diwali","New Year","Holi","Raksha Bandhan","Christmas","Eid","Independence Day",
    "Republic Day","Company Anniversary","Annual Day","Product Launch","Corporate Events",
    "Conferences & Exhibitions","Employee Joining / Onboarding","Employee Recognition & Awards",
    "Employee Farewell","Client / Dealer Meets","Team Outings & Celebrations"
  ];
  const DEFAULT_HOMEPAGE_QUESTIONS_FALLBACK = [
    "What can I get under ₹500?",
    "What can I get under ₹5,000?",
    "Best gifts for employee onboarding?",
    "Diwali gifting ideas on a budget?",
    "What's trending for client gifting?",
    "How can we help you today?"
  ];

  /* Homepage section switches + FAQ list ride inside settings.trusted_brands as one reserved element {_config:{...}}
     (that column already exists after add_360_view.sql) — so no extra SQL is needed. */
  let HP_CACHE = {};
  function splitTrusted(arr){
    const brands = []; let cfg = {};
    (Array.isArray(arr) ? arr : []).forEach(x => { if(x && x._config) cfg = x._config; else brands.push(x); });
    return {brands, cfg};
  }
  function normHomepage(cfg){
    cfg = cfg || {};
    return {
      showCollections: cfg.showCollections !== false, showTrusted: cfg.showTrusted !== false, showFaq: cfg.showFaq !== false, showReviews: cfg.showReviews !== false,
      reviews: Array.isArray(cfg.reviews) ? cfg.reviews.filter(x => x && x.name && x.text) : [],
      faqs: Array.isArray(cfg.faqs) ? cfg.faqs.filter(x => x && x.q && x.a) : []
    };
  }

  const SETTINGS_FALLBACK = {
    whatsappNumber:"919827869031", heroImages:[], brandColor:"#c6f000", brandFont:"inter", animationLevel:"subtle",
    purposes: DEFAULT_PURPOSES_FALLBACK, occasions: DEFAULT_OCCASIONS_FALLBACK, customProfessions: [],
    homepageQuestions: DEFAULT_HOMEPAGE_QUESTIONS_FALLBACK, homepage: normHomepage({})
  };

  async function getSettings(){
    const sb = getClient(); if(!sb) return SETTINGS_FALLBACK;
    const { data, error } = await sb.from("settings").select("*").eq("id",1).single();
    if(error){ console.error("getSettings:", error.message); return SETTINGS_FALLBACK; }
    return {
      whatsappNumber: data.whatsapp_number,
      heroImages: data.hero_images || [],
      brandColor: data.brand_color || "#c6f000",
      brandFont: data.brand_font || "inter",
      animationLevel: data.animation_level || "subtle",
      // these columns only exist after their respective migration has been
      // run — fall back to the defaults so the site/admin still work either way
      purposes: (data.purposes && data.purposes.length) ? data.purposes : DEFAULT_PURPOSES_FALLBACK,
      occasions: (data.occasions && data.occasions.length) ? data.occasions : DEFAULT_OCCASIONS_FALLBACK,
      customProfessions: data.custom_professions || [],
      homepageQuestions: (data.homepage_questions && data.homepage_questions.length) ? data.homepage_questions : DEFAULT_HOMEPAGE_QUESTIONS_FALLBACK,
      // [{name, logo}] shown in the homepage "Trusted by" strip (add_360_view.sql adds the column)
      trustedBrands: splitTrusted(data.trusted_brands).brands,
      homepage: (HP_CACHE = splitTrusted(data.trusted_brands).cfg, normHomepage(HP_CACHE))
    };
  }

  async function updateSettings(settings){
    const sb = getClient(); if(!sb) return false;
    const fullRow = {
      whatsapp_number: settings.whatsappNumber,
      hero_images: settings.heroImages,
      brand_color: settings.brandColor,
      brand_font: settings.brandFont,
      animation_level: settings.animationLevel,
      purposes: settings.purposes || DEFAULT_PURPOSES_FALLBACK,
      occasions: settings.occasions || DEFAULT_OCCASIONS_FALLBACK,
      custom_professions: settings.customProfessions || [],
      homepage_questions: settings.homepageQuestions || DEFAULT_HOMEPAGE_QUESTIONS_FALLBACK
    };
    let { error } = await sb.from("settings").update(fullRow).eq("id",1);
    if(error && /(purposes|occasions|custom_professions|homepage_questions)['"]?\s*column|column.*(purposes|occasions|custom_professions|homepage_questions)/i.test(error.message)){
      // The relevant migration (add_taxonomies.sql or add_homepage_questions.sql)
      // hasn't been run on this database yet — Supabase's actual error reads
      // "Could not find the 'homepage_questions' column of 'settings' in the
      // schema cache", column name BEFORE the word "column", so the original
      // pattern that only matched "column ... x" never actually fired. Retry
      // without the missing-column fields so brand colour/font/WhatsApp-number/
      // hero-image saves still work — then surface a clear, actionable error
      // instead of a cryptic "column not found" one.
      const { purposes, occasions, custom_professions, homepage_questions, ...safeRow } = fullRow;
      const retry = await sb.from("settings").update(safeRow).eq("id",1);
      if(retry.error){ console.error("updateSettings:", retry.error.message); throw retry.error; }
      const migrationErr = new Error("The other settings were saved, but to save this field you must first run the required migration (.sql file) in the Supabase SQL Editor.");
      migrationErr.migrationNeeded = true;
      throw migrationErr;
    }
    if(error){ console.error("updateSettings:", error.message); throw error; }
    return true;
  }

  /** Saved on its own (not part of updateSettings) so a database that hasn't run add_360_view.sql yet
      never breaks the other settings saves. */
  async function updateTrustedBrands(list){
    const sb = getClient(); if(!sb) return false;
    const payload = list.slice(); if(Object.keys(HP_CACHE||{}).length) payload.push({_config: HP_CACHE});
    const { error } = await sb.from("settings").update({ trusted_brands: payload }).eq("id",1);
    if(error){
      console.error("updateTrustedBrands:", error.message);
      if(/trusted_brands/i.test(error.message)) throw new Error("First run supabase/add_360_view.sql in the Supabase SQL Editor; then brands can be saved.");
      throw error;
    }
    return true;
  }

  /** Show/hide homepage sections + custom FAQ list (see HP_CACHE note above). `brands` = the current trusted-brand list. */
  async function updateHomepage(cfg, brands){
    HP_CACHE = cfg || {};
    return updateTrustedBrands(brands || []);
  }

  async function logEnquiry({ref, productId, productName, quantity}){
    const sb = getClient(); if(!sb) return false;
    if(!Guard.rate("log", 10, 600000)) return false;
    const { error } = await sb.from("enquiries").insert({ ref, product_id:productId, product_name:productName, quantity });
    if(error) console.error("logEnquiry:", error.message); // non-fatal — never block the WhatsApp redirect on this
    return !error;
  }

  /** Header "WhatsApp Enquiry" form submission — a best-effort CRM copy, kept
   *  separate from logEnquiry (which is tied to a specific product page) since
   *  this one carries the customer's own name/phone/email/deadline, which the
   *  enquiries table has no dedicated columns for, so they're folded into
   *  `notes` as a readable block rather than needing a schema migration.
   *  Never blocks or fails the WhatsApp redirect this is called alongside. */
  async function submitGeneralEnquiry({name, phone, email, product, quantity, deadline, hp}){ // email/quantity now optional (form no longer asks)
    const sb = getClient(); if(!sb) return false;
    if(hp || Guard.tooFast(2500) || !Guard.sane({name, phone, product}) || !Guard.rate("enq", 5, 600000)) return true; // silently dropped
    const ref = "BZV-" + Math.random().toString(36).slice(2,8).toUpperCase();
    const notesLines = [
      `Name: ${name}`, `Phone: ${phone}`,
      email ? `Email: ${email}` : null,
      deadline ? `Order deadline: ${deadline}` : null
    ].filter(Boolean);
    const { error } = await sb.from("enquiries").insert({
      ref, product_name: product || "", quantity: quantity || null,
      notes: notesLines.join("\n"), source: "whatsapp_form", status: "new"
    });
    if(error) console.error("submitGeneralEnquiry:", error.message);
    return !error;
  }

  /** Uploads a File to Storage and returns its public URL. folder is just a
   *  path prefix for organisation, e.g. "products" or "collections". */
  /* Shopify-style auto-optimize: resize to a sane max dimension and re-encode as
     JPEG/WebP at ~82% quality in the browser, before it ever leaves the device.
     No paid CDN/image-transform add-on needed — this alone typically cuts a
     4-6MB phone-camera photo down to a few hundred KB with no visible quality
     loss on a product-card/gallery size image. Falls back to the original file
     untouched if anything goes wrong (corrupt image, browser without canvas
     support, etc.) so an upload never hard-fails because of this step. */
  const MAX_DIMENSION = 1200;
  const JPEG_QUALITY = 0.8;
  function optimizeImage(file){
    return new Promise(resolve=>{
      if(!file.type || !file.type.startsWith("image/") || file.type === "image/svg+xml"){
        resolve(file); return; // vector/unknown files pass through untouched
      }
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        let { width, height } = img;
        if(width <= MAX_DIMENSION && height <= MAX_DIMENSION && file.size < 400*1024){
          resolve(file); return; // already small enough, don't bother re-encoding
        }
        const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const outType = file.type === "image/png" ? "image/png" : "image/jpeg";
        canvas.toBlob(blob => {
          if(!blob){ resolve(file); return; }
          const newName = file.name.replace(/\.\w+$/, outType === "image/png" ? ".png" : ".jpg");
          resolve(new File([blob], newName, { type: outType }));
        }, outType, JPEG_QUALITY);
      };
      img.onerror = () => { URL.revokeObjectURL(objectUrl); resolve(file); };
      img.src = objectUrl;
    });
  }

  /* ---------- fast image delivery ----------
     Product photos are stored at up to 1200px, but a phone only shows them
     ~180px wide in a card. thumb(url, w) routes http(s) photos through the
     free images.weserv.nl CDN, which resizes + converts to WebP and caches
     worldwide — typically 10-20x smaller than the original. Anything that is
     not a plain remote photo (data:, blob:, relative asset, svg, placeholder)
     is returned untouched. imgFallback() in script.js falls back to the
     original URL if the CDN ever fails, so nothing breaks. */
  function thumb(url, w, q){
    try{
      if(!url || typeof url !== "string" || !/^https?:\/\//i.test(url)) return url;
      if(/images\.weserv\.nl|picsum\.photos|\.svg(\?|$)/i.test(url)) return url;
      return "https://images.weserv.nl/?url=" + encodeURIComponent(url) + "&w=" + (w||480) + "&q=" + (q||70) + "&output=webp&we";
    }catch(e){ return url; }
  }

  async function uploadImage(file, folder){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    const optimized = await optimizeImage(file);
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2,8)}-${optimized.name.replace(/[^a-zA-Z0-9.\-_]/g,"")}`;
    const { error } = await sb.storage.from(BUCKET).upload(path, optimized, { cacheControl:"31536000", upsert:false });
    if(error){ console.error("uploadImage:", error.message); throw error; }
    const { data } = sb.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }

  /** Upload any file as-is (no image optimisation) — used for 3D models (.glb). */
  async function uploadFile(file, folder){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2,8)}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g,"")}`;
    const { error } = await sb.storage.from(BUCKET).upload(path, file, { cacheControl:"3600", upsert:false, contentType: file.type || "model/gltf-binary" });
    if(error){ console.error("uploadFile:", error.message); throw error; }
    return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  /* ---------- auth ---------- */
  /* Username login: Supabase signs in by email, so a plain username (no "@") is mapped to a hidden address
     name@staff.bazarville.com. Typing a real email still works exactly as before. */
  const USER_DOMAIN = "staff.bazarville.com";
  const toLoginEmail = u => { u = String(u||"").trim(); return u.includes("@") ? u : (u.toLowerCase() + "@" + USER_DOMAIN); };
  const toUsername = e => { e = String(e||""); return e.toLowerCase().endsWith("@"+USER_DOMAIN) ? e.slice(0, -(USER_DOMAIN.length+1)) : e; };
  async function signIn(email, password){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    email = toLoginEmail(email);
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if(error) throw error;
    return data.user;
  }
  async function signOut(){
    const sb = getClient(); if(!sb) return;
    await sb.auth.signOut();
  }
  /** Returns {email, role, fullName, permissions} for the signed-in user, or null if not signed in.
   *  permissions is an array of section ids, or null on a database that hasn't run
   *  add_user_permissions.sql yet (callers treat null as "legacy — allow everything"). */
  async function getCurrentAdmin(){
    const sb = getClient(); if(!sb) return null;
    const { data: { session } } = await sb.auth.getSession();
    if(!session) return null;
    let { data, error } = await sb.from("profiles").select("email, role, full_name, permissions").eq("id", session.user.id).single();
    if(error && /full_name|permissions/i.test(error.message)){
      ({ data, error } = await sb.from("profiles").select("email, role").eq("id", session.user.id).single());
    }
    if(error){ console.error("getCurrentAdmin:", error.message); return null; }
    return { email: data.email, role: data.role, fullName: data.full_name || "", permissions: Array.isArray(data.permissions) ? data.permissions : null };
  }

  /* ---------- team management (Admin → Users & Roles; Super Admin only) ---------- */
  async function getTeam(){
    const sb = getClient(); if(!sb) return [];
    let { data, error } = await sb.from("profiles").select("*").order("created_at",{ascending:true});
    if(error){ console.error("getTeam:", error.message); throw error; }
    return (data||[]).map(r=>({ id:r.id, email:r.email, role:r.role, fullName:r.full_name||"", permissions:Array.isArray(r.permissions)?r.permissions:null, createdAt:r.created_at }));
  }
  /** Creates a staff login. A browser can't use Supabase's admin API (that needs the secret service
   *  key), so this signs the new user up with a THROWAWAY client that never stores a session — the
   *  Super Admin who is doing this stays signed in as themselves — then the signed-in Super Admin
   *  sets that new profile's role/permissions. If your Supabase project has "Confirm email" turned
   *  on (Authentication → Providers → Email), the new user must click the confirmation email once
   *  before they can sign in. */
  async function createStaffUser({email, password, fullName, role, permissions}){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    const temp = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth:{ persistSession:false, autoRefreshToken:false, detectSessionInUrl:false, storageKey:"bz-new-user-temp" }
    });
    const { data, error } = await temp.auth.signUp({ email, password, options:{ data:{ account_type:"staff", full_name:fullName||"" } } });
    if(error) throw error;
    const user = data && data.user;
    if(!user) throw new Error("Could not create the user — please try again.");
    if(Array.isArray(user.identities) && user.identities.length===0) throw new Error("An account with this email already exists.");
    await updateStaffProfile(user.id, { role, permissions, fullName });
    return user;
  }
  async function updateStaffProfile(id, {role, permissions, fullName}){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    const row = { role, permissions, full_name: fullName||"" };
    let { data, error } = await sb.from("profiles").update(row).eq("id", id).select();
    if(error && /permissions|full_name/i.test(error.message)){
      throw new Error("The database needs one more setup step first — run supabase/add_user_permissions.sql in your Supabase SQL Editor, then try again.");
    }
    if(error){ console.error("updateStaffProfile:", error.message); throw error; }
    if(!data || !data.length) throw new Error("Could not update this user (no matching profile, or only a Super Admin may do this).");
    return data[0];
  }
  /** Removes the profile row = revokes all admin access. (The login itself can only be deleted from
   *  Supabase → Authentication → Users; without a profile it can no longer open the admin panel.) */
  async function removeStaffProfile(id){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    const { data, error } = await sb.from("profiles").delete().eq("id", id).select();
    if(error){ console.error("removeStaffProfile:", error.message); throw error; }
    if(!data || !data.length) throw new Error("Could not remove this user (only a Super Admin may do this).");
    return true;
  }

  /** opts.since: ISO timestamp — only enquiries on/after this are returned. */
  async function getEnquiries(opts){
    const sb = getClient(); if(!sb) return [];
    let q = sb.from("enquiries").select("*").order("created_at",{ascending:false}).limit(500);
    if(opts && opts.since) q = q.gte("created_at", opts.since);
    const { data, error } = await q;
    if(error){ console.error("getEnquiries:", error.message); return []; }
    return data;
  }

  /** Admin follow-up mini-CRM: update an enquiry's status/notes/follow-up date. */
  async function updateEnquiry(id, fields){
    const sb = getClient(); if(!sb) return false;
    const row = {};
    if("status" in fields) row.status = fields.status;
    if("notes" in fields) row.notes = fields.notes;
    if("followupAt" in fields) row.followup_at = fields.followupAt;
    if("companyName" in fields) row.company_name = fields.companyName;
    const { error } = await sb.from("enquiries").update(row).eq("id", id);
    if(error){ console.error("updateEnquiry:", error.message); throw error; }
    return true;
  }

  /** Admin CRM: manually add a lead that didn't come through the website
   *  (a phone call, a walk-in, an email) — same table as website enquiries,
   *  just flagged source:'manual' so it's easy to tell apart in reports. */
  async function addManualLead({productName, companyName, quantity, notes}){
    const sb = getClient(); if(!sb) return null;
    const ref = "BZV-" + Math.random().toString(36).slice(2,8).toUpperCase();
    const { data, error } = await sb.from("enquiries").insert({
      ref, product_name: productName || "", company_name: companyName || "",
      quantity: quantity || null, notes: notes || "", source: "manual", status: "new"
    }).select().single();
    if(error){ console.error("addManualLead:", error.message); throw error; }
    return data;
  }

  /* ---------- customer accounts (separate from admin auth above) ---------- */
  async function customerSignUp({email, password, fullName, companyName, phone}){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    if(!Guard.rate("signup", 3, 3600000)) throw new Error("Too many sign-up attempts from this device. Please try again in an hour.");
    const { data, error } = await sb.auth.signUp({
      email, password,
      options: { data: { account_type: "customer", full_name: fullName, company_name: companyName, phone } }
    });
    if(error) throw error;
    return data.user;
  }
  async function customerSignIn(email, password){ return signIn(email, password); }
  async function customerSignOut(){ return signOut(); }
  /** Returns the logged-in customer's profile row, or null if not signed in
   *  as a customer (an admin session correctly returns null here too). */
  async function getCurrentCustomer(){
    const sb = getClient(); if(!sb) return null;
    const { data: { session } } = await sb.auth.getSession();
    if(!session) return null;
    const { data, error } = await sb.from("customers").select("*").eq("id", session.user.id).single();
    if(error) return null; // not a customer account (e.g. an admin is signed in) — not an error
    return data;
  }
  async function updateCustomer(id, fields){
    const sb = getClient(); if(!sb) return false;
    const row = {};
    if("fullName" in fields) row.full_name = fields.fullName;
    if("companyName" in fields) row.company_name = fields.companyName;
    if("gstin" in fields) row.gstin = fields.gstin;
    if("phone" in fields) row.phone = fields.phone;
    const { error } = await sb.from("customers").update(row).eq("id", id);
    if(error){ console.error("updateCustomer:", error.message); throw error; }
    return true;
  }

  /* ---------- orders (cart → checkout) ---------- */
  async function createOrder(order){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    const { data: { session } } = await sb.auth.getSession();
    const ref = "BZO-" + Math.random().toString(36).slice(2,8).toUpperCase();
    const row = {
      ref,
      customer_id: session ? session.user.id : null,
      customer_name: order.customerName, customer_phone: order.customerPhone,
      customer_email: order.customerEmail || "", shipping_address: order.shippingAddress,
      items: order.items, subtotal: order.subtotal,
      payment_method: order.paymentMethod || "cod", notes: order.notes || ""
    };
    const { data, error } = await sb.from("orders").insert(row).select().single();
    if(error){ console.error("createOrder:", error.message); throw error; }
    return data;
  }
  /** No args (admin, sees all) or {mine:true} (logged-in customer, sees own). */
  async function getOrders(opts){
    const sb = getClient(); if(!sb) return [];
    let q = sb.from("orders").select("*").order("created_at",{ascending:false});
    const { data, error } = await q;
    if(error){ console.error("getOrders:", error.message); return []; }
    return data;
  }
  async function updateOrderStatus(id, fields){
    const sb = getClient(); if(!sb) return false;
    const row = { updated_at: new Date().toISOString() };
    if("status" in fields) row.status = fields.status;
    if("paymentStatus" in fields) row.payment_status = fields.paymentStatus;
    if("notes" in fields) row.notes = fields.notes;
    const { error } = await sb.from("orders").update(row).eq("id", id);
    if(error){ console.error("updateOrderStatus:", error.message); throw error; }
    return true;
  }

  /* ---------- POS (counter billing, inside Admin → Inventory) ----------
     A POS sale is just an order with source:"pos" — same `orders` table,
     same dashboard/Orders-list counts, just tagged with where it came from
     (see add_pos.sql). Unlike createOrder() above (a customer's own
     checkout), this never reads auth.getSession() for a customer_id — the
     session here is the ADMIN's own login, not a customer's. */
  async function createPosSale(sale){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    const ref = "BZP-" + Math.random().toString(36).slice(2,8).toUpperCase();
    const row = {
      ref, customer_id: null,
      customer_name: sale.customerName || "Walk-in counter sale", customer_phone: sale.customerPhone || "",
      customer_email: "", shipping_address: "",
      items: sale.items, subtotal: sale.subtotal,
      status: "delivered", payment_method: sale.paymentMethod || "cash", payment_status: "paid",
      notes: sale.notes || "", source: "pos"
    };
    // open-counter path first (works without a login); falls back to a normal insert when the function isn't installed
    const rp = await rpcCall(sb, "pos_create_sale", { p_ref: ref, p_name: row.customer_name, p_phone: row.customer_phone, p_items: row.items, p_subtotal: row.subtotal, p_pay: row.payment_method, p_notes: row.notes });
    if(!rp.error && rp.data) return rp.data;
    if(rp.error && !rpcMissing(rp.error)) { console.error("pos_create_sale:", rp.error.message); throw rp.error; }
    // Plain insert WITHOUT ".select()": reading the row back needs a SELECT permission that a signed-out counter
    // device doesn't have (that was the "row-level security" error). We already know everything we inserted.
    const runInsert = async (r) => { const { error } = await sb.from("orders").insert(r); return { data: error ? null : { ...r, id: null, created_at: new Date().toISOString() }, error }; };
    let { data, error } = await runInsert(row);
    if(error && /source['"]?\s*column|column.*source/i.test(error.message)){
      // add_pos.sql hasn't been run yet — orders.source doesn't exist. Save
      // the sale anyway (minus that tag) rather than blocking the sale.
      const { source, ...safeRow } = row;
      ({ data, error } = await runInsert(safeRow));
    }
    if(error){ console.error("createPosSale:", error.message); throw error; }
    return data;
  }
  /** Edit a completed POS bill (items / total / customer name). */
  async function updatePosSale(id, fields){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    const row = { items: fields.items, subtotal: fields.subtotal, updated_at: new Date().toISOString() };
    row.customer_name = fields.customerName || "Walk-in counter sale";
    if(fields.customerPhone !== undefined) row.customer_phone = fields.customerPhone;
    if(fields.paymentMethod) row.payment_method = fields.paymentMethod;
    if(fields.notes !== undefined) row.notes = fields.notes;
    const rp = await rpcCall(sb, "pos_update_bill", { p_id: id, p_items: fields.items, p_subtotal: fields.subtotal, p_name: row.customer_name, p_phone: row.customer_phone ?? "", p_pay: row.payment_method ?? null, p_notes: row.notes ?? "" });
    if(!rp.error){ if(rp.data === false) throw new Error("The bill was not updated (bill not found)."); return true; }
    if(!rpcMissing(rp.error)) throw rp.error;
    const { error } = await sb.from("orders").update(row).eq("id", id);
    if(error){ console.error("updatePosSale:", error.message); throw error; }
    return true;
  }
  /* ---- POS open-counter helpers: use the narrow RPCs from supabase/pos_open_access.sql (work without a login);
     fall back to the normal table calls (admin login) when those functions aren't installed. ---- */
  const rpcCall = (sb, n, a) => (typeof sb.rpc === "function" ? sb.rpc(n, a) : Promise.resolve({ error: { message: "could not find the function" } }));
  const rpcMissing = e => e && /could not find the function|PGRST202|does not exist|schema cache/i.test((e.message||"")+(e.code||""));
  async function posGetBills(){
    const sb = getClient(); if(!sb) return [];
    const { data, error } = await rpcCall(sb, "pos_get_bills");
    if(!error){ window.__posBillsErr = ""; return data || []; }
    window.__posBillsErr = rpcMissing(error) ? "missing" : (error.message || "error");
    if(!rpcMissing(error)) console.error("pos_get_bills:", error.message);
    try{ const o = await getOrders(); if(o && o.length) window.__posBillsErr = ""; return o; }catch(e){ return []; }
  }
  async function posSetStock(p){
    const sb = getClient(); if(!sb) return false;
    const { error } = await rpcCall(sb, "pos_set_stock", { p_id: p.id, p_stock: p.colorStock || {} });
    if(!error) return true;
    if(!rpcMissing(error)) throw error;
    const sv = await upsertProduct(p);
    return !(sv && sv.__stripped && sv.__stripped.includes("color_stock") && sv.__stripped.includes("color_images"));
  }
  /** Delete a POS bill (open-counter RPC first, plain table delete as fallback). */
  async function deletePosSale(id){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    const rp = await rpcCall(sb, "pos_delete_bill", { p_id: id });
    if(!rp.error){ if(rp.data === false) throw new Error("Bill not found, or it was not deleted."); return true; }
    if(!rpcMissing(rp.error)) throw rp.error;
    const { error } = await sb.from("orders").delete().eq("id", id);
    if(error) throw error;
    return true;
  }
  async function getPosHolds(){
    const sb = getClient(); if(!sb) return [];
    const rp = await rpcCall(sb, "pos_holds_list"); if(!rp.error) return rp.data || [];
    const { data, error } = await sb.from("pos_holds").select("*").order("created_at",{ascending:false});
    if(error){ console.error("getPosHolds:", error.message); return []; } // table may not exist yet (add_pos.sql not run) — fail quiet, POS still works without Hold
    return data;
  }
  async function holdPosSale(hold){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    const row = { label: hold.label || "", items: hold.items, subtotal: hold.subtotal };
    const rp = await rpcCall(sb, "pos_hold_add", { p_label: row.label, p_items: row.items, p_subtotal: row.subtotal });
    if(!rp.error) return rp.data;
    if(!rpcMissing(rp.error)) throw rp.error;
    const { data, error } = await sb.from("pos_holds").insert(row).select().single();
    if(error){ console.error("holdPosSale:", error.message); throw error; }
    return data;
  }
  async function deletePosHold(id){
    const sb = getClient(); if(!sb) return false;
    const rp = await rpcCall(sb, "pos_hold_delete", { p_id: id }); if(!rp.error) return true;
    const { error } = await sb.from("pos_holds").delete().eq("id", id);
    if(error){ console.error("deletePosHold:", error.message); throw error; }
    return true;
  }

  /* ---------- quotes (CPQ) ---------- */
  async function createQuote(quote){
    const sb = getClient(); if(!sb) throw new Error("Supabase not configured");
    const ref = "BZQ-" + Math.random().toString(36).slice(2,8).toUpperCase();
    const row = {
      ref, customer_name: quote.customerName, customer_company: quote.customerCompany,
      customer_phone: quote.customerPhone, customer_email: quote.customerEmail || "",
      items: quote.items, subtotal: quote.subtotal, valid_until: quote.validUntil || null,
      notes: quote.notes || "", status: "draft"
    };
    const { data, error } = await sb.from("quotes").insert(row).select().single();
    if(error){ console.error("createQuote:", error.message); throw error; }
    return data;
  }
  async function getQuotes(){
    const sb = getClient(); if(!sb) return [];
    const { data, error } = await sb.from("quotes").select("*").order("created_at",{ascending:false});
    if(error){ console.error("getQuotes:", error.message); return []; }
    return data;
  }
  async function getQuoteByRef(ref){
    const sb = getClient(); if(!sb) return null;
    // preferred: one-row RPC (quotes table is no longer publicly readable); falls back to the old query until the SQL fix is applied
    const r = await sb.rpc("get_quote_by_ref", { p_ref: ref });
    if(!r.error) return (r.data && r.data[0]) || null;
    const { data, error } = await sb.from("quotes").select("*").eq("ref", ref).single();
    if(error){ console.error("getQuoteByRef:", error.message); return null; }
    return data;
  }
  async function updateQuoteStatus(id, status){
    const sb = getClient(); if(!sb) return false;
    const { error } = await sb.from("quotes").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if(error){ console.error("updateQuoteStatus:", error.message); throw error; }
    return true;
  }

  /** Clean product URL: /product/<name-slug>-<id>. Same rule is used by api/product.js and api/sitemap.js. */
  function productSlug(name){
    const t = String(name||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60).replace(/-+$/,"");
    return t || "product";
  }
  function productPath(p){ return "/product/" + productSlug(p.name) + "-" + p.id; }
  /** Product id of the page being viewed: /product/<slug>-<id> (new) or ?id=<id> (old links). */
  function pageProductId(){
    const m = /\/product\/(?:.*-)?(\d+)\/?$/.exec(location.pathname);
    if(m) return Number(m[1]);
    return Number(new URLSearchParams(location.search).get("id")) || null;
  }
  return {
    productSlug, productPath, pageProductId, titleCase, getClient, getProducts, getProductFull, upsertProduct, deleteProduct,
    getCollections, upsertCollection, deleteCollection,
    getSettings, updateSettings, updateTrustedBrands, updateHomepage,
    logEnquiry, submitGeneralEnquiry, getEnquiries, updateEnquiry, addManualLead, uploadImage, uploadFile, thumb,
    signIn, toLoginEmail, toUsername, signOut, getCurrentAdmin, getTeam, createStaffUser, updateStaffProfile, removeStaffProfile,
    customerSignUp, customerSignIn, customerSignOut, getCurrentCustomer, updateCustomer,
    createOrder, getOrders, updateOrderStatus, updatePosSale,
    createPosSale, deletePosSale, posGetBills, posSetStock, getPosHolds, holdPosSale, deletePosHold,
    createQuote, getQuotes, getQuoteByRef, updateQuoteStatus
  };
})();
