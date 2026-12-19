/* Bazarville — cinematic 3D homepage
 *  - hero: real-time 3D gifting products (gift box, diary, pen, bottle, mug, T-shirt) that swap with a spin, drag-to-rotate + cursor parallax
 *  - scroll story: one sticky 3D stage that travels through 4 steps (pick → brand → enquire → deliver)
 *  - line-up cards: snapshots of the same 3D models with tilt / pop-out hover
 *  - 3D tilt + glare on the "gates" and other cards
 * three.js / GSAP load from cdnjs only on the home page. No WebGL / reduced motion → static fallback (CSS only).
 * Made by Arjun Ahirwar
 */
(function () {
  'use strict';
  var CDN = {
    three: 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    gsap: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
    st: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js'
  };
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var RM = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var phone = function () { return window.innerWidth < 760; };
  var loaded = {};
  function load(src) {
    return loaded[src] || (loaded[src] = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.async = true; s.crossOrigin = 'anonymous';
      s.onload = res; s.onerror = function () { delete loaded[src]; rej(new Error('load ' + src)); }; document.head.appendChild(s);
    }));
  }
  function libs() {
    return Promise.all([window.THREE ? 1 : load(CDN.three), (window.gsap ? Promise.resolve() : load(CDN.gsap)).then(function () { return window.ScrollTrigger ? 1 : load(CDN.st); })]);
  }
  function webgl() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

  /* ------------------------------------------------------------------ slides */
  var SLIDES = [
    { key: 'gift', model: 'gift', word: 'GIFTING', tag: 'Corporate gift hampers', sub: 'Curated kits for onboarding, festivals & clients — branded with your logo.', q: 'hamper', bg: ['#f4ffc9', '#c6f000'], ink: '#1a1a1a' },
    { key: 'diary', model: 'diary', word: 'DIARIES', tag: 'Executive diaries', sub: 'Leather-finish planners, embossed with your brand.', q: 'diary', bg: ['#ffe9cf', '#e9a35c'], ink: '#3a2108' },
    { key: 'pen', model: 'pen', word: 'PENS', tag: 'Premium metal pens', sub: 'Laser-engraved pens from ₹ a piece — pack of 50 and up.', q: 'pen', bg: ['#dbe9ff', '#6f9be8'], ink: '#10244d' },
    { key: 'bottle', model: 'bottle', word: 'BOTTLES', tag: 'Steel bottles & tumblers', sub: 'Insulated, leak-proof, printed edge to edge.', q: 'bottle', bg: ['#d8f7f1', '#3fc0ac'], ink: '#073d36' },
    { key: 'mug', model: 'mug', word: 'MUGS', tag: 'Printed ceramic mugs', sub: 'Magic, matte or classic — one design or hundreds.', q: 'mug', bg: ['#ffe2d6', '#ff8a5b'], ink: '#4a1a08' },
    { key: 'tee', model: 'tee', word: 'APPAREL', tag: 'T-shirts, polos & caps', sub: 'Team uniforms with screen print or embroidery.', q: 't-shirt', bg: ['#f6e0ff', '#b678e8'], ink: '#2c0f4a' }
  ];

  /* ------------------------------------------------------------------ models */
  function makeKit(T) {
    var tex = function (c) { var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; };
    var M = function (c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, metalness: 0.08 }, o || {})); };
    function cv(w, h, fn) { var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
    function logoCanvas(dark, light) {
      return cv(512, 512, function (g, w, h) {
        g.clearRect(0, 0, w, h); g.fillStyle = light; g.textAlign = 'center';
        g.font = '800 150px "Plus Jakarta Sans",Inter,Arial'; g.fillText('B', w / 2, h / 2 + 30);
        g.font = '700 48px "Plus Jakarta Sans",Inter,Arial'; g.fillText('BAZARVILLE', w / 2, h / 2 + 100);
        g.strokeStyle = light; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2 - 10, 130, 0, Math.PI * 2); g.stroke();
      });
    }
    function mesh(geo, mat) { var m = new T.Mesh(geo, mat); m.castShadow = false; return m; }
    function fit(g, h) { var b = new T.Box3().setFromObject(g), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()); g.children.forEach(function (ch) { ch.position.sub(c); }); var k = h / s.y; g.scale.setScalar(k); return g; }
    var wrap = function (inner) { var g = new T.Group(); g.add(inner); return g; };

    var B = {};

    /* gift box with ribbon + bow */
    B.gift = function () {
      var g = new T.Group(), body = M(0x101010, { roughness: 0.42, metalness: 0.15 }), rib = M(0xc6f000, { roughness: 0.35, metalness: 0.15 });
      g.add(mesh(new T.BoxGeometry(1.7, 1.1, 1.7), body));
      var lid = mesh(new T.BoxGeometry(1.84, 0.34, 1.84), M(0x262626, { roughness: 0.45 })); lid.position.y = 0.72; g.add(lid);
      var r1 = mesh(new T.BoxGeometry(0.3, 1.5, 1.74), rib); r1.position.y = 0.34; g.add(r1);
      var r2 = mesh(new T.BoxGeometry(1.74, 1.5, 0.3), rib); r2.position.y = 0.34; g.add(r2);
      var r3 = mesh(new T.BoxGeometry(0.31, 0.36, 1.9), rib); r3.position.y = 0.72; g.add(r3);
      var r4 = mesh(new T.BoxGeometry(1.9, 0.36, 0.31), rib); r4.position.y = 0.72; g.add(r4);
      [-1, 1].forEach(function (s) { var loop = mesh(new T.TorusGeometry(0.34, 0.09, 14, 32), rib); loop.position.set(s * 0.36, 1.18, 0); loop.rotation.set(0.2, 0, s * 0.9); loop.scale.set(1, 1.3, 1); g.add(loop); });
      var knot = mesh(new T.SphereGeometry(0.17, 20, 20), rib); knot.position.y = 1.0; g.add(knot);
      [-1, 1].forEach(function (s) { var tail = mesh(new T.BoxGeometry(0.13, 0.55, 0.03), rib); tail.position.set(s * 0.2, 0.82, 0.2); tail.rotation.z = s * 0.45; g.add(tail); });
      var tag = new T.Mesh(new T.PlaneGeometry(0.7, 0.7), new T.MeshBasicMaterial({ map: tex(logoCanvas('#1a1a1a', '#c6f000')), transparent: true })); tag.position.set(0, 0.0, 0.86); g.add(tag);
      g.rotation.x = 0.18; return fit(g, 2.1);
    };

    /* diary (standing, angled) */
    B.diary = function () {
      var g = new T.Group(), leather = M(0x7a4a24, { roughness: 0.78 }), page = M(0xfaf3e3, { roughness: 0.9 });
      var W = 1.3, H = 1.8;
      var back = mesh(new T.BoxGeometry(W, H, 0.07), leather); back.position.z = -0.15; g.add(back);
      var front = mesh(new T.BoxGeometry(W, H, 0.07), leather); front.position.z = 0.15; g.add(front);
      var spine = mesh(new T.BoxGeometry(0.09, H, 0.37), M(0x6a3e1c, { roughness: 0.78 })); spine.position.x = -W / 2 + 0.02; g.add(spine);
      var pages = mesh(new T.BoxGeometry(W - 0.12, H - 0.1, 0.26), page); pages.position.set(0.03, 0, 0); g.add(pages);
      for (var i = 0; i < 6; i++) { var ln = mesh(new T.BoxGeometry(W - 0.1, 0.004, 0.265), M(0xd9ceb4)); ln.position.set(0.03, -H / 2 + 0.1 + i * ((H - 0.2) / 5), 0); g.add(ln); }
      var band = mesh(new T.BoxGeometry(0.07, H + 0.02, 0.4), M(0x1a1a1a, { roughness: 0.4 })); band.position.x = W / 2 - 0.16; g.add(band);
      var rb = mesh(new T.BoxGeometry(0.05, 0.5, 0.02), M(0xc6f000, { roughness: 0.4 })); rb.position.set(0.2, -H / 2 - 0.2, 0.0); g.add(rb);
      var logo = new T.Mesh(new T.PlaneGeometry(0.8, 0.8), new T.MeshBasicMaterial({ map: tex(logoCanvas('#7a4a24', '#e8c36a')), transparent: true, opacity: 0.95 })); logo.position.set(-0.05, 0.25, 0.192); logo.name = 'logo'; g.add(logo);
      g.rotation.set(0.1, -0.5, 0.05); return fit(g, 2.2);
    };

    /* metal pen */
    B.pen = function () {
      var g = new T.Group(), steel = M(0x1d2a4a, { metalness: 0.85, roughness: 0.22 }), gold = M(0xd9b24a, { metalness: 0.95, roughness: 0.2 });
      var body = mesh(new T.CylinderGeometry(0.1, 0.1, 1.7, 40), steel); g.add(body);
      var top = mesh(new T.CylinderGeometry(0.1, 0.1, 0.5, 40), M(0x243359, { metalness: 0.85, roughness: 0.22 })); top.position.y = 0.95; g.add(top);
      var btn = mesh(new T.CylinderGeometry(0.045, 0.05, 0.14, 24), gold); btn.position.y = 1.27; g.add(btn);
      var ring = mesh(new T.TorusGeometry(0.102, 0.022, 12, 40), gold); ring.rotation.x = Math.PI / 2; ring.position.y = 0.66; g.add(ring);
      var clip = mesh(new T.BoxGeometry(0.045, 0.7, 0.03), gold); clip.position.set(0, 0.95, 0.12); g.add(clip);
      var grip = mesh(new T.CylinderGeometry(0.1, 0.07, 0.55, 40), gold); grip.position.y = -1.1; g.add(grip);
      var cone = mesh(new T.ConeGeometry(0.07, 0.4, 32), steel); cone.position.y = -1.57; cone.rotation.x = Math.PI; g.add(cone);
      var tip = mesh(new T.CylinderGeometry(0.012, 0.03, 0.14, 16), M(0xcfd4dc, { metalness: 1, roughness: 0.15 })); tip.position.y = -1.84; g.add(tip);
      var txt = new T.Mesh(new T.PlaneGeometry(0.16, 0.9), new T.MeshBasicMaterial({ map: tex(cv(64, 360, function (c, w, h) { c.fillStyle = '#e8c36a'; c.font = '700 30px Inter,Arial'; c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText('BAZARVILLE', 0, 10); })), transparent: true })); txt.position.set(0, 0.1, 0.103); g.add(txt);
      g.rotation.z = 0.42; return fit(g, 2.5);
    };

    /* steel bottle */
    B.bottle = function () {
      var g = new T.Group(), teal = M(0x14a89a, { metalness: 0.55, roughness: 0.28 });
      var pts = [[0, -1.0], [0.5, -1.0], [0.55, -0.95], [0.55, 0.55], [0.5, 0.78], [0.27, 0.95], [0.24, 1.15], [0, 1.15]].map(function (p) { return new T.Vector2(p[0], p[1]); });
      g.add(mesh(new T.LatheGeometry(pts, 56), teal));
      var cap = mesh(new T.CylinderGeometry(0.27, 0.27, 0.34, 40), M(0x1a1a1a, { roughness: 0.5 })); cap.position.y = 1.3; g.add(cap);
      var lc = mesh(new T.TorusGeometry(0.2, 0.035, 12, 32), M(0xc6f000)); lc.position.set(0, 1.56, 0); g.add(lc);
      var ring = mesh(new T.CylinderGeometry(0.565, 0.565, 0.05, 56), M(0xc6f000, { roughness: 0.3, metalness: 0.3 })); ring.position.y = -0.7; g.add(ring);
      var lab = new T.Mesh(new T.CylinderGeometry(0.562, 0.562, 0.9, 56, 1, true, -1.1, 2.2), new T.MeshStandardMaterial({ map: tex(logoCanvas('#14a89a', '#ffffff')), transparent: true, roughness: 0.4 })); lab.position.y = -0.05; g.add(lab);
      return fit(g, 2.5);
    };

    /* ceramic mug */
    B.mug = function () {
      var g = new T.Group(), cer = M(0xffffff, { roughness: 0.22, metalness: 0.02 });
      var out = mesh(new T.CylinderGeometry(0.62, 0.56, 1.15, 56, 1, true), cer); g.add(out);
      var inn = mesh(new T.CylinderGeometry(0.575, 0.52, 1.12, 56, 1, true), M(0xf1f1f1, { side: T.BackSide, roughness: 0.3 })); g.add(inn);
      var bot = mesh(new T.CircleGeometry(0.56, 48), cer); bot.rotation.x = -Math.PI / 2; bot.position.y = -0.575; g.add(bot);
      var rim = mesh(new T.TorusGeometry(0.6, 0.032, 14, 56), cer); rim.rotation.x = Math.PI / 2; rim.position.y = 0.575; g.add(rim);
      var cof = mesh(new T.CircleGeometry(0.55, 48), M(0x3b1f10, { roughness: 0.2 })); cof.rotation.x = -Math.PI / 2; cof.position.y = 0.38; g.add(cof);
      var h = mesh(new T.TorusGeometry(0.34, 0.075, 16, 40, Math.PI * 1.15), cer); h.position.set(0.7, 0.02, 0); h.rotation.z = -Math.PI * 0.575; g.add(h);
      var lab = new T.Mesh(new T.CylinderGeometry(0.623, 0.563, 1.15, 56, 1, true, -1.15, 2.3), new T.MeshStandardMaterial({ map: tex(logoCanvas('#ffffff', '#ff6a2b')), transparent: true, roughness: 0.3 })); g.add(lab);
      g.rotation.x = 0.28; return fit(g, 1.9);
    };

    /* t-shirt */
    B.tee = function () {
      var g = new T.Group(), s = new T.Shape();
      s.moveTo(-0.34, 1.0); s.lineTo(-0.9, 0.86); s.lineTo(-1.58, 0.42); s.lineTo(-1.3, 0.0); s.lineTo(-0.84, 0.24); s.lineTo(-0.84, -1.0); s.lineTo(0.84, -1.0); s.lineTo(0.84, 0.24); s.lineTo(1.3, 0.0); s.lineTo(1.58, 0.42); s.lineTo(0.9, 0.86); s.lineTo(0.34, 1.0); s.quadraticCurveTo(0, 0.62, -0.34, 1.0);
      var geo = new T.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 12 });
      var body = mesh(geo, M(0x1a1a1a, { roughness: 0.92 })); body.position.z = -0.08; g.add(body);
      var print = new T.Mesh(new T.PlaneGeometry(1.05, 1.05), new T.MeshBasicMaterial({ map: tex(cv(512, 512, function (c, w, h) {
        c.clearRect(0, 0, w, h); var gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#c6f000'); gr.addColorStop(1, '#6fb800'); c.fillStyle = gr;
        c.beginPath(); c.arc(w / 2, h / 2 - 20, 150, 0, Math.PI * 2); c.fill(); c.fillStyle = '#1a1a1a'; c.font = '800 190px "Plus Jakarta Sans",Inter,Arial'; c.textAlign = 'center'; c.fillText('B', w / 2, h / 2 + 40);
        c.fillStyle = '#c6f000'; c.font = '800 54px "Plus Jakarta Sans",Inter,Arial'; c.fillText('BAZARVILLE', w / 2, h - 60);
      })), transparent: true })); print.position.set(0, -0.05, 0.145); g.add(print);
      var col = mesh(new T.TorusGeometry(0.27, 0.035, 12, 40, Math.PI), M(0x2b2b2b, { roughness: 0.9 })); col.position.set(0, 0.9, 0.1); col.rotation.z = Math.PI; g.add(col);
      return fit(g, 2.3);
    };
    return B;
  }

  /* ------------------------------------------------------------------ stage (renderer + lights + loop) */
  function Stage(canvas, opt) {
    var T = THREE; opt = opt || {};
    var r = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opt.snap });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, opt.dpr || 2)); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.95;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.1, 100); cam.position.set(0, 0.2, 7.4);
    scene.add(new T.HemisphereLight(0xffffff, 0x9aa38a, 0.42));
    var key = new T.DirectionalLight(0xffffff, 1.0); key.position.set(3, 5, 5); scene.add(key);
    var rim = new T.DirectionalLight(0xd8ff4a, 0.7); rim.position.set(-5, 2, -3); scene.add(rim);
    var fill = new T.DirectionalLight(0xbfd8ff, 0.45); fill.position.set(-3, -2, 4); scene.add(fill);
    var st = { r: r, scene: scene, cam: cam, T: T, tick: [], dead: false, w: 0, h: 0 };
    st.size = function () { var w = canvas.clientWidth || 600, h = canvas.clientHeight || 600; if (w === st.w && h === st.h) return; st.w = w; st.h = h; r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = h > w ? 9 : 7.4; cam.updateProjectionMatrix(); };
    st.size(); var ro = window.ResizeObserver ? new ResizeObserver(function () { st.size(); }) : null; if (ro) ro.observe(canvas);
    var clock = new T.Clock(), vis = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(canvas);
    st.loop = function () { if (st.dead) return; requestAnimationFrame(st.loop); if (!vis || document.hidden) return; var dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime; st.tick.forEach(function (f) { f(dt, t); }); r.render(scene, cam); };
    st.render = function () { r.render(scene, cam); };
    st.destroy = function () { st.dead = true; if (ro) ro.disconnect(); r.dispose(); };
    return st;
  }

  /* floating decor: lime shapes + particles that drift around the product */
  function decor(st) {
    var T = st.T, g = new T.Group(), items = [];
    var mats = [new T.MeshStandardMaterial({ color: 0xc6f000, roughness: 0.35, metalness: 0.2 }), new T.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5 }), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })];
    var geos = [new T.IcosahedronGeometry(0.16, 0), new T.TorusGeometry(0.15, 0.05, 10, 24), new T.OctahedronGeometry(0.16), new T.SphereGeometry(0.1, 16, 16), new T.BoxGeometry(0.2, 0.2, 0.2)];
    var n = phone() ? 9 : 16;
    for (var i = 0; i < n; i++) {
      var m = new T.Mesh(geos[i % geos.length], mats[i % mats.length]), a = (i / n) * Math.PI * 2, rad = 2.3 + (i % 4) * 0.45;
      m.position.set(Math.cos(a) * rad * 1.15, (Math.random() - 0.5) * 3.4, Math.sin(a) * rad * 0.5 - 0.6); m.userData = { a: a, rad: rad, y: m.position.y, sp: 0.15 + Math.random() * 0.25, rs: Math.random() * 1.5 + 0.5, ph: Math.random() * 6 };
      g.add(m); items.push(m);
    }
    var pc = phone() ? 60 : 140, pos = new Float32Array(pc * 3);
    for (var j = 0; j < pc; j++) { pos[j * 3] = (Math.random() - 0.5) * 11; pos[j * 3 + 1] = (Math.random() - 0.5) * 6; pos[j * 3 + 2] = (Math.random() - 0.5) * 5 - 1; }
    var pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
    var pts = new T.Points(pg, new T.PointsMaterial({ color: 0xffffff, size: 0.05, transparent: true, opacity: 0.85 })); g.add(pts);
    st.scene.add(g);
    st.tick.push(function (dt, t) {
      items.forEach(function (m) { var u = m.userData; u.a += dt * u.sp * 0.4; m.position.x = Math.cos(u.a) * u.rad * 1.15; m.position.z = Math.sin(u.a) * u.rad * 0.5 - 0.6; m.position.y = u.y + Math.sin(t * u.rs + u.ph) * 0.18; m.rotation.x += dt * u.rs * 0.5; m.rotation.y += dt * u.rs * 0.4; });
      pts.rotation.y = t * 0.02;
    });
    return g;
  }

  /* ------------------------------------------------------------------ HERO */
  function mountHero(root) {
    var T = THREE, canvas = $('.bx-canvas', root), st = Stage(canvas), kit = makeKit(T), cache = {}, cur = -1, busy = false, timer = null;
    decor(st);
    var holder = new T.Group(); st.scene.add(holder);
    var shadow = new T.Mesh(new T.CircleGeometry(0.95, 40), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.13 })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.42; st.scene.add(shadow);
    var tx = 0, ty = 0, drag = false, lx = 0, spin = 0, spinV = 0;
    function get(i) { var s = SLIDES[i]; return cache[s.model] || (cache[s.model] = kit[s.model]()); }
    function setText(i) {
      var s = SLIDES[i];
      root.style.setProperty('--bg1', s.bg[0]); root.style.setProperty('--bg2', s.bg[1]); root.style.setProperty('--ink', s.ink);
      var w = $('.bx-word', root); w.textContent = s.word; $('.bx-tag', root).textContent = s.tag; $('.bx-sub', root).textContent = s.sub;
      var a = $('.bx-cta-prod', root); a.href = 'products.html?q=' + encodeURIComponent(s.q); a.textContent = 'Shop ' + s.tag.toLowerCase() + ' →';
      $$('.bx-dot', root).forEach(function (d, k) { d.classList.toggle('on', k === i); });
    }
    function show(i, first) {
      if (busy && !first) return; i = (i + SLIDES.length) % SLIDES.length; if (i === cur) return; busy = true;
      var old = holder.children[0], nw = get(i);
      setText(i);
      gsap.fromTo($('.bx-copy', root), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' });
      gsap.fromTo($('.bx-word', root), { yPercent: 25, opacity: 0 }, { yPercent: 0, opacity: 0.9, duration: 0.8, ease: 'power3.out' });
      var enter = function () {
        holder.clear(); holder.add(nw); nw.scale.setScalar(nw.userData.base || (nw.userData.base = nw.scale.x)); nw.rotation.y = -1.4; var b = nw.userData.base;
        nw.scale.setScalar(0.001);
        var o = { s: 0 };
        gsap.to(o, { s: 1, duration: 1.05, ease: 'elastic.out(1,0.62)', onUpdate: function () { nw.scale.setScalar(b * Math.max(o.s, 0.001)); }, onComplete: function () { busy = false; } });
        gsap.to(nw.rotation, { y: 0, duration: 1.2, ease: 'power3.out' });
      };
      if (old && !first) { var ob = old.userData.base || old.scale.x, o2 = { s: 1 }; gsap.to(o2, { s: 0.001, duration: 0.38, ease: 'back.in(1.6)', onUpdate: function () { old.scale.setScalar(ob * o2.s); }, onComplete: enter }); gsap.to(old.rotation, { y: 1.6, duration: 0.38 }); }
      else enter();
      cur = i; restart();
    }
    function restart() { clearInterval(timer); if (RM()) return; timer = setInterval(function () { if (!document.hidden) show(cur + 1); }, 5200); }
    var ry = 0;
    st.tick.push(function (dt, t) {
      spin += spinV; spinV *= 0.94; ry += ((tx * 0.5 + spin) - ry) * 0.1;
      holder.rotation.y = ry + (drag ? 0 : Math.sin(t * 0.6) * 0.16); holder.rotation.x += (ty * 0.16 - holder.rotation.x) * 0.1;
      holder.position.y = Math.sin(t * 1.3) * 0.11; shadow.scale.setScalar(1 - Math.sin(t * 1.3) * 0.05);
    });
    var area = root;
    area.addEventListener('pointermove', function (e) { var b = root.getBoundingClientRect(); tx = ((e.clientX - b.left) / b.width - 0.5) * 2; ty = ((e.clientY - b.top) / b.height - 0.5) * 2; if (drag) { spin += (e.clientX - lx) * 0.012; spinV = (e.clientX - lx) * 0.0025; lx = e.clientX; } });
    canvas.addEventListener('pointerdown', function (e) { drag = true; lx = e.clientX; canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
    window.addEventListener('pointerup', function () { drag = false; canvas.style.cursor = 'grab'; });
    area.addEventListener('mouseenter', function () { clearInterval(timer); }); area.addEventListener('mouseleave', restart);
    $$('.bx-dot', root).forEach(function (d, k) { d.onclick = function () { show(k); }; });
    $('.bx-prev', root).onclick = function () { show(cur - 1); }; $('.bx-next', root).onclick = function () { show(cur + 1); };
    show(0, true); st.loop(); root.classList.add('bx-live');
    return { st: st, kit: kit };
  }

  /* ------------------------------------------------------------------ SCROLL STORY */
  function mountStory(root) {
    var T = THREE, st = Stage($('.bx-scanvas', root)), kit = makeKit(T), names = ['gift', 'diary', 'pen', 'bottle'], objs = names.map(function (n) { var o = kit[n](); o.userData.base = o.scale.x; st.scene.add(o); o.scale.setScalar(0.001); return o; });
    decor(st); var steps = $$('.bx-step', root), cur = -1, prog = 0, tgt = [0, 0, 0, 0];
    st.scene.add(new T.Group());
    function setStep(i) { if (i === cur) return; cur = i; steps.forEach(function (s, k) { s.classList.toggle('on', k === i); }); $('.bx-snum', root).textContent = '0' + (i + 1) + ' / 04'; var bg = ['#f4ffc9', '#ffe9cf', '#dbe9ff', '#d8f7f1'][i]; root.style.setProperty('--sbg', bg); tgt = tgt.map(function (_, k) { return k === i ? 1 : 0; }); }
    st.tick.push(function (dt, t) {
      objs.forEach(function (o, k) { var cu = o.userData.cur || 0; cu += (tgt[k] - cu) * Math.min(1, dt * 5); o.userData.cur = cu; o.scale.setScalar(Math.max(0.001, o.userData.base * cu)); o.visible = cu > 0.01; o.rotation.y = prog * Math.PI * 2.4 + k + t * 0.25; o.position.y = Math.sin(t * 1.2 + k) * 0.1; });
    });
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: function (s) { prog = s.progress; setStep(Math.min(3, Math.floor(s.progress * 4))); var bar = $('.bx-sbar i', root); if (bar) bar.style.transform = 'scaleY(' + s.progress + ')'; } });
    setStep(0); st.loop();
  }

  /* ------------------------------------------------------------------ LINE-UP (snapshots) */
  function snapshots(root, kit) {
    var T = THREE, c = document.createElement('canvas'); c.width = c.height = 480; c.style.cssText = 'position:fixed;left:-9999px;width:480px;height:480px';
    document.body.appendChild(c); var st = Stage(c, { snap: true, dpr: 1.5 }); st.size();
    st.cam.position.set(0, 0.1, 6.6); st.cam.updateProjectionMatrix();
    $$('.bx-card', root).forEach(function (card) {
      var m = kit[card.dataset.model](); m.rotation.y = -0.45; st.scene.add(m); st.render(); var url = c.toDataURL('image/png'); st.scene.remove(m);
      var img = new Image(); img.alt = ''; img.src = url; card.querySelector('.bx-card-art').appendChild(img);
    });
    st.destroy(); c.remove(); root.classList.add('bx-snapped');
  }

  /* ------------------------------------------------------------------ 3D tilt (CSS) */
  function tilt() {
    if (RM() || !window.matchMedia('(hover:hover)').matches) return;
    $$('[data-tilt3d]').forEach(function (el) {
      var raf = 0, rect;
      el.addEventListener('pointerenter', function () { rect = el.getBoundingClientRect(); el.classList.add('bx-tilting'); });
      el.addEventListener('pointermove', function (e) {
        if (!rect) rect = el.getBoundingClientRect(); var x = (e.clientX - rect.left) / rect.width, y = (e.clientY - rect.top) / rect.height;
        cancelAnimationFrame(raf); raf = requestAnimationFrame(function () {
          var k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tilt-mult')) || 1;
          el.style.setProperty('--rx', ((0.5 - y) * 14 * k).toFixed(2) + 'deg'); el.style.setProperty('--ry', ((x - 0.5) * 16 * k).toFixed(2) + 'deg');
          el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        });
      });
      el.addEventListener('pointerleave', function () { rect = null; el.classList.remove('bx-tilting'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    var hero = $('#bxHero'); if (!hero) return;
    tilt();
    if (RM() || !webgl()) { hero.classList.add('bx-static'); $$('.bx-card-art').forEach(function (a) { a.classList.add('bx-fallback'); }); return; }
    libs().then(function () {
      var h = mountHero(hero), story = $('#bxStory'), line = $('#bxLine');
      if (story && !phone()) { try { mountStory(story); } catch (e) { story.classList.add('bx-static'); console.warn(e); } } else if (story) story.classList.add('bx-static');
      if (line) { try { snapshots(line, h.kit); } catch (e) { console.warn(e); } }
      if (window.ScrollTrigger) setTimeout(function () { ScrollTrigger.refresh(); }, 400);
    }).catch(function (e) { hero.classList.add('bx-static'); console.warn('3D unavailable', e); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
