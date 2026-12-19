/* Bazarville — cinematic 3D homepage (v2)
 *  - hero: a closed gift box. Tap it: the lid launches, the walls fold open with a shockwave + confetti and the products burst out
 *    (tee, diary, pen, bottle, mug, cap). Hover an item to lift it, tap to shop it. Pack it again any time.
 *  - scroll story: products fly in, glow (logo applied), drop into the box, the lid closes and the box ships. All scrubbed by scroll.
 *  - line-up cards: snapshots of the same 3D models with tilt / pop-out hover; tilt + glare on the gate cards
 * three.js / GSAP load from cdnjs only on the home page. No WebGL / reduced motion: static fallback.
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
  var loaded = {}, LOGO = null;
  function loadLogo() { return new Promise(function (res) { var i = new Image(); i.onload = function () { LOGO = i; res(); }; i.onerror = res; i.src = 'assets/bv-logo.png?v=1'; }); }
  function load(src) {
    return loaded[src] || (loaded[src] = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.async = true; s.crossOrigin = 'anonymous';
      s.onload = res; s.onerror = function () { delete loaded[src]; rej(new Error('load ' + src)); }; document.head.appendChild(s);
    }));
  }
  function libs() { return Promise.all([loadLogo(), window.THREE ? 1 : load(CDN.three), (window.gsap ? Promise.resolve() : load(CDN.gsap)).then(function () { return window.ScrollTrigger ? 1 : load(CDN.st); })]); }
  function webgl() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

  /* where each product lands after the burst (stage units), its height, and what the click searches for */
  var ITEMS = [
    { m: 'tee', label: 'T-shirts & apparel', q: 't-shirt', p: [0.0, 1.2, -0.9], h: 1.8 },
    { m: 'diary', label: 'Diaries', q: 'diary', p: [-1.85, 0.25, 0.3], h: 1.55 },
    { m: 'bottle', label: 'Bottles', q: 'bottle', p: [1.85, 0.35, 0.1], h: 1.8 },
    { m: 'pen', label: 'Pens', q: 'pen', p: [-0.85, 1.0, 1.0], h: 2.0 },
    { m: 'mug', label: 'Mugs', q: 'mug', p: [0.95, 1.05, 1.1], h: 1.1 },
    { m: 'cap', label: 'Caps', q: 'cap', p: [2.15, -0.5, 0.9], h: 0.9 }
  ];

  /* soft studio reflections so metal / ceramic / leather read properly instead of flat grey */
  function studioEnv(T, r) {
    var pm = new T.PMREMGenerator(r), s = new T.Scene();
    s.add(new T.Mesh(new T.BoxGeometry(24, 14, 24), new T.MeshBasicMaterial({ color: 0x1d2018, side: T.BackSide })));
    function soft(w, h, x, y, z, v, c) { var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c ? c[0] * v : v, c ? c[1] * v : v, c ? c[2] * v : v), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
    soft(10, 6, 0, 11, 2, 5); soft(6, 8, 9, 2, 6, 3.2); soft(5, 7, -10, 1, 3, 2.2, [0.85, 1, 0.5]); soft(8, 3, 0, -3, 10, 1.4); soft(8, 5, 0, 3, -11, 2.4);
    var tex = pm.fromScene(s, 0.035).texture; pm.dispose(); return tex;
  }

  /* ------------------------------------------------------------------ models */
  function makeKit(T) {
    var tex = function (c) { var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; };
    var M = function (c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, metalness: 0.05, envMapIntensity: 0.8 }, o || {})); };
    function cv(w, h, fn) { var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
    function logoCanvas(light) {
      return cv(512, 512, function (g, w, h) {
        g.clearRect(0, 0, w, h); g.fillStyle = light; g.strokeStyle = light; g.textAlign = 'center';
        g.font = '800 170px "Plus Jakarta Sans",Inter,Arial'; g.fillText('B', w / 2, h / 2 + 40);
        g.font = '700 46px "Plus Jakarta Sans",Inter,Arial'; g.fillText('BAZARVILLE', w / 2, h / 2 + 106);
        g.lineWidth = 7; g.beginPath(); g.arc(w / 2, h / 2 - 6, 138, 0, Math.PI * 2); g.stroke();
      });
    }
    function mesh(geo, mat) { return new T.Mesh(geo, mat); }
    function logoTex(fallback) { if (!LOGO) return tex(logoCanvas(fallback)); var t = new T.Texture(LOGO); t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.needsUpdate = true; return t; }
    function fit(g, h) { var b = new T.Box3().setFromObject(g), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()); g.children.forEach(function (ch) { ch.position.sub(c); }); var k = h / s.y; g.scale.setScalar(k); return g; }
    var B = {}, DARK = 0x0d0d0d, LIME = 0xc6f000;

    /* gift box with hinged walls + lid so it can burst open */
    B.box = function () {
      var S = 1.7, H = 1.1, W = 0.07, root = new T.Group(), walls = [];
      var dark = M(DARK, { roughness: 0.34, metalness: 0.25, envMapIntensity: 0.55 }), lime = M(LIME, { roughness: 0.3, metalness: 0.1 }), lining = M(0x9bc900, { roughness: 0.6, side: T.DoubleSide });
      var floor = mesh(new T.BoxGeometry(S, 0.08, S), dark); floor.position.y = 0.04; root.add(floor);
      var inner = mesh(new T.PlaneGeometry(S - 0.1, S - 0.1), lining); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.085; root.add(inner);
      [['f', 0, S / 2, 0], ['r', S / 2, 0, Math.PI / 2], ['b', 0, -S / 2, Math.PI], ['l', -S / 2, 0, -Math.PI / 2]].forEach(function (d) {
        var yaw = new T.Group(); yaw.rotation.y = d[3]; yaw.position.set(d[1], 0.08, d[2]);
        var pivot = new T.Group(); yaw.add(pivot);
        var wall = mesh(new T.BoxGeometry(S, H, W), dark); wall.position.y = H / 2; pivot.add(wall);
        var lin = mesh(new T.PlaneGeometry(S - 0.12, H - 0.1), lining); lin.rotation.y = Math.PI; lin.position.set(0, H / 2, -W / 2 - 0.003); pivot.add(lin);
        var band = mesh(new T.BoxGeometry(S + 0.01, 0.16, W + 0.012), lime); band.position.y = H * 0.62; pivot.add(band);
        if (d[0] === 'f') { var lg = new T.Mesh(new T.PlaneGeometry(0.66, 0.66), new T.MeshBasicMaterial({ map: logoTex('#c6f000'), transparent: true })); lg.position.set(0, H * 0.3, W / 2 + 0.004); pivot.add(lg); }
        root.add(yaw); walls.push(pivot);
      });
      var lid = new T.Group(); lid.position.y = H + 0.08 + 0.17; root.add(lid);
      lid.add(mesh(new T.BoxGeometry(S + 0.16, 0.34, S + 0.16), M(0x1a1a1a, { roughness: 0.34, metalness: 0.2 })));
      lid.add(mesh(new T.BoxGeometry(0.3, 0.37, S + 0.2), lime)); lid.add(mesh(new T.BoxGeometry(S + 0.2, 0.37, 0.3), lime));
      var bow = new T.Group(); bow.position.y = 0.2; lid.add(bow);
      [-1, 1].forEach(function (s) { var lp = mesh(new T.TorusGeometry(0.34, 0.085, 16, 36), lime); lp.position.set(s * 0.34, 0.2, 0); lp.rotation.set(0.15, 0, s * 0.95); lp.scale.set(1, 1.3, 1); bow.add(lp); var tl = mesh(new T.BoxGeometry(0.14, 0.62, 0.03), lime); tl.position.set(s * 0.2, -0.05, 0.28); tl.rotation.z = s * 0.4; bow.add(tl); });
      var kn = mesh(new T.SphereGeometry(0.17, 24, 24), lime); kn.position.y = 0.06; bow.add(kn);
      root.userData = { walls: walls, lid: lid, bow: bow, lidY: lid.position.y };
      return root;
    };
    B.bat = function () {
      var g = new T.Group(), wood = M(0xe2b97a, { roughness: 0.55, metalness: 0.02 }), dark = M(0x161616, { roughness: 0.7 }), lime = M(LIME, { roughness: 0.4 });
      var blade = mesh(new T.BoxGeometry(0.62, 2.1, 0.26), wood); blade.position.y = -2.15; g.add(blade);
      var edge = mesh(new T.BoxGeometry(0.64, 0.09, 0.28), M(0xa87a3c, { roughness: 0.6 })); edge.position.y = -3.2; g.add(edge);
      var sh = mesh(new T.BoxGeometry(0.36, 0.32, 0.22), wood); sh.position.y = -0.94; g.add(sh);
      var neck = mesh(new T.CylinderGeometry(0.09, 0.11, 0.9, 20), wood); neck.position.y = -0.45; g.add(neck);
      var grip = mesh(new T.CylinderGeometry(0.12, 0.12, 0.62, 24), dark); grip.position.y = -0.1; g.add(grip);
      for (var i = 0; i < 3; i++) { var r = mesh(new T.TorusGeometry(0.122, 0.014, 8, 24), lime); r.rotation.x = Math.PI / 2; r.position.y = 0.12 - i * 0.2; g.add(r); }
      var cap = mesh(new T.SphereGeometry(0.125, 16, 12), dark); cap.position.y = 0.22; g.add(cap);
      var band = mesh(new T.BoxGeometry(0.64, 0.12, 0.28), lime); band.position.y = -1.18; g.add(band);
      var lg = new T.Mesh(new T.PlaneGeometry(0.5, 0.5), new T.MeshBasicMaterial({ map: logoTex('#c6f000'), transparent: true })); lg.position.set(0, -2.0, 0.135); g.add(lg);
      return g;
    };
    B.coin = function () {
      var side = M(0xc6f000, { roughness: 0.28, metalness: 0.5 }), face = new T.MeshStandardMaterial({ map: logoTex('#c6f000'), transparent: true, roughness: 0.35, metalness: 0.1 });
      var g = new T.Group(), disc = mesh(new T.CylinderGeometry(1.2, 1.2, 0.2, 72), [side, M(0xc6f000, { roughness: 0.3, metalness: 0.2 }), M(0xc6f000, { roughness: 0.3, metalness: 0.2 })]);
      disc.rotation.x = Math.PI / 2; g.add(disc);
      [1, -1].forEach(function (d) { var f = new T.Mesh(new T.CircleGeometry(1.2, 72), new T.MeshBasicMaterial({ map: logoTex('#c6f000'), transparent: true })); f.position.z = d * 0.103; if (d < 0) f.rotation.y = Math.PI; g.add(f); });
      var rim = mesh(new T.TorusGeometry(1.2, 0.07, 16, 72), M(0x1a1a1a, { roughness: 0.3, metalness: 0.6 })); g.add(rim);
      return g;
    };
    B.gift = function () { var g = B.box(), wrap = new T.Group(); wrap.add(g); wrap.rotation.set(0.22, -0.5, 0); return fit(wrap, 2.1); };

    B.diary = function () {
      var g = new T.Group(), leather = M(0x8a5429, { roughness: 0.62, metalness: 0.04 }), page = M(0xfaf3e3, { roughness: 0.9 });
      var W = 1.3, H = 1.8;
      var back = mesh(new T.BoxGeometry(W, H, 0.07), leather); back.position.z = -0.15; g.add(back);
      var front = mesh(new T.BoxGeometry(W, H, 0.07), leather); front.position.z = 0.15; g.add(front);
      var spine = mesh(new T.BoxGeometry(0.09, H, 0.37), M(0x70411d, { roughness: 0.62 })); spine.position.x = -W / 2 + 0.02; g.add(spine);
      var pages = mesh(new T.BoxGeometry(W - 0.12, H - 0.1, 0.26), page); pages.position.set(0.03, 0, 0); g.add(pages);
      for (var i = 0; i < 6; i++) { var ln = mesh(new T.BoxGeometry(W - 0.1, 0.004, 0.265), M(0xd9ceb4)); ln.position.set(0.03, -H / 2 + 0.1 + i * ((H - 0.2) / 5), 0); g.add(ln); }
      var band = mesh(new T.BoxGeometry(0.07, H + 0.02, 0.4), M(0x1a1a1a, { roughness: 0.4 })); band.position.x = W / 2 - 0.16; g.add(band);
      var rb = mesh(new T.BoxGeometry(0.05, 0.5, 0.02), M(LIME, { roughness: 0.4 })); rb.position.set(0.2, -H / 2 - 0.2, 0.0); g.add(rb);
      var logo = new T.Mesh(new T.PlaneGeometry(0.8, 0.8), new T.MeshBasicMaterial({ map: tex(logoCanvas('#f0d27a')), transparent: true, opacity: 0.95 })); logo.position.set(-0.05, 0.25, 0.192); g.add(logo);
      g.rotation.set(0.1, -0.5, 0.05); return fit(g, 2.2);
    };

    B.pen = function () {
      var g = new T.Group(), steel = M(0x1d2a4a, { metalness: 0.9, roughness: 0.22 }), gold = M(0xd9b24a, { metalness: 1, roughness: 0.2 });
      g.add(mesh(new T.CylinderGeometry(0.1, 0.1, 1.7, 40), steel));
      var top = mesh(new T.CylinderGeometry(0.1, 0.1, 0.5, 40), M(0x243359, { metalness: 0.9, roughness: 0.22 })); top.position.y = 0.95; g.add(top);
      var btn = mesh(new T.CylinderGeometry(0.045, 0.05, 0.14, 24), gold); btn.position.y = 1.27; g.add(btn);
      var ring = mesh(new T.TorusGeometry(0.102, 0.022, 12, 40), gold); ring.rotation.x = Math.PI / 2; ring.position.y = 0.66; g.add(ring);
      var clip = mesh(new T.BoxGeometry(0.045, 0.7, 0.03), gold); clip.position.set(0, 0.95, 0.12); g.add(clip);
      var grip = mesh(new T.CylinderGeometry(0.1, 0.07, 0.55, 40), gold); grip.position.y = -1.1; g.add(grip);
      var cone = mesh(new T.ConeGeometry(0.07, 0.4, 32), steel); cone.position.y = -1.57; cone.rotation.x = Math.PI; g.add(cone);
      var tip = mesh(new T.CylinderGeometry(0.012, 0.03, 0.14, 16), M(0xcfd4dc, { metalness: 1, roughness: 0.15 })); tip.position.y = -1.84; g.add(tip);
      var txt = new T.Mesh(new T.PlaneGeometry(0.16, 0.9), new T.MeshBasicMaterial({ map: tex(cv(64, 360, function (c, w, h) { c.fillStyle = '#f0d27a'; c.font = '700 30px Inter,Arial'; c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText('BAZARVILLE', 0, 10); })), transparent: true })); txt.position.set(0, 0.1, 0.103); g.add(txt);
      g.rotation.z = 0.42; return fit(g, 2.5);
    };

    B.bottle = function () {
      var g = new T.Group(), teal = M(0x12a898, { metalness: 0.7, roughness: 0.26 });
      var pts = [[0, -1.0], [0.5, -1.0], [0.55, -0.95], [0.55, 0.55], [0.5, 0.78], [0.27, 0.95], [0.24, 1.15], [0, 1.15]].map(function (p) { return new T.Vector2(p[0], p[1]); });
      g.add(mesh(new T.LatheGeometry(pts, 56), teal));
      var cap = mesh(new T.CylinderGeometry(0.27, 0.27, 0.34, 40), M(DARK, { roughness: 0.4, metalness: 0.2 })); cap.position.y = 1.3; g.add(cap);
      var lc = mesh(new T.TorusGeometry(0.2, 0.035, 12, 32), M(LIME)); lc.position.set(0, 1.56, 0); g.add(lc);
      var ring = mesh(new T.CylinderGeometry(0.565, 0.565, 0.05, 56), M(LIME, { roughness: 0.3, metalness: 0.3 })); ring.position.y = -0.7; g.add(ring);
      var lab = new T.Mesh(new T.CylinderGeometry(0.562, 0.562, 0.9, 56, 1, true, -1.1, 2.2), new T.MeshStandardMaterial({ map: tex(logoCanvas('#ffffff')), transparent: true, roughness: 0.4 })); lab.position.y = -0.05; g.add(lab);
      return fit(g, 2.5);
    };

    B.mug = function () {
      var g = new T.Group(), cer = M(0xffffff, { roughness: 0.18, metalness: 0.02 });
      g.add(mesh(new T.CylinderGeometry(0.62, 0.56, 1.15, 56, 1, true), cer));
      g.add(mesh(new T.CylinderGeometry(0.575, 0.52, 1.12, 56, 1, true), M(0xf1f1f1, { side: T.BackSide, roughness: 0.3 })));
      var bot = mesh(new T.CircleGeometry(0.56, 48), cer); bot.rotation.x = -Math.PI / 2; bot.position.y = -0.575; g.add(bot);
      var rim = mesh(new T.TorusGeometry(0.6, 0.032, 14, 56), cer); rim.rotation.x = Math.PI / 2; rim.position.y = 0.575; g.add(rim);
      var cof = mesh(new T.CircleGeometry(0.55, 48), M(0x3b1f10, { roughness: 0.15 })); cof.rotation.x = -Math.PI / 2; cof.position.y = 0.38; g.add(cof);
      var h = mesh(new T.TorusGeometry(0.34, 0.075, 16, 40, Math.PI * 1.15), cer); h.position.set(0.7, 0.02, 0); h.rotation.z = -Math.PI * 0.575; g.add(h);
      var lab = new T.Mesh(new T.CylinderGeometry(0.623, 0.563, 1.15, 56, 1, true, -1.15, 2.3), new T.MeshStandardMaterial({ map: tex(logoCanvas('#ff6a2b')), transparent: true, roughness: 0.3 })); g.add(lab);
      g.rotation.x = 0.28; return fit(g, 1.9);
    };

    B.tee = function () {
      var g = new T.Group(), s = new T.Shape();
      s.moveTo(-0.34, 1.0); s.lineTo(-0.9, 0.86); s.lineTo(-1.58, 0.42); s.lineTo(-1.3, 0.0); s.lineTo(-0.84, 0.24); s.lineTo(-0.84, -1.0); s.lineTo(0.84, -1.0); s.lineTo(0.84, 0.24); s.lineTo(1.3, 0.0); s.lineTo(1.58, 0.42); s.lineTo(0.9, 0.86); s.lineTo(0.34, 1.0); s.quadraticCurveTo(0, 0.62, -0.34, 1.0);
      var geo = new T.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 12 });
      var body = mesh(geo, M(0x1b1b1b, { roughness: 0.95, metalness: 0 })); body.material.envMapIntensity = 0.4; body.position.z = -0.08; g.add(body);
      var print = new T.Mesh(new T.PlaneGeometry(1.0, 1.0), new T.MeshBasicMaterial({ map: logoTex('#c6f000'), transparent: true })); print.position.set(0, -0.05, 0.145); g.add(print);
      var col = mesh(new T.TorusGeometry(0.27, 0.035, 12, 40, Math.PI), M(0x2b2b2b, { roughness: 0.9 })); col.position.set(0, 0.9, 0.1); col.rotation.z = Math.PI; g.add(col);
      return fit(g, 2.3);
    };

    B.cap = function () {
      var g = new T.Group(), c = M(0x14325c, { roughness: 0.85 }), c2 = M(0x0f2748, { roughness: 0.8 });
      g.add(mesh(new T.SphereGeometry(0.62, 40, 28, 0, Math.PI * 2, 0, Math.PI / 2), c));
      var vis = mesh(new T.CylinderGeometry(0.66, 0.66, 0.04, 40, 1, false, -Math.PI / 2 - 0.9 + Math.PI / 2 * 0, 1.8), c2);
      vis.geometry.rotateY(0); vis.scale.set(1, 1, 1.25); vis.position.set(0, 0.0, 0.0); vis.rotation.y = Math.PI / 2 - 0.9 + 0.0; vis.rotation.y = 0; g.add(vis);
      var btn = mesh(new T.SphereGeometry(0.05, 16, 16), M(LIME)); btn.position.y = 0.62; g.add(btn);
      var lg = new T.Mesh(new T.PlaneGeometry(0.34, 0.34), new T.MeshBasicMaterial({ map: logoTex('#c6f000'), transparent: true })); lg.position.set(0, 0.3, 0.6); lg.rotation.x = -0.35; g.add(lg);
      g.rotation.set(0.15, 0.4, 0); return fit(g, 1.2);
    };
    return B;
  }

  /* ------------------------------------------------------------------ stage */
  function Stage(canvas, opt) {
    var T = THREE; opt = opt || {};
    var r = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opt.snap });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, opt.dpr || 2)); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.92;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.1, 100); cam.position.set(0, 1.0, 7.6); cam.lookAt(0, 0.1, 0);
    scene.environment = studioEnv(T, r);
    scene.add(new T.HemisphereLight(0xffffff, 0x2a2a26, 0.14));
    var key = new T.DirectionalLight(0xffffff, 0.7); key.position.set(3, 5, 5); scene.add(key);
    var rim = new T.DirectionalLight(0xd8ff4a, 0.5); rim.position.set(-5, 2, -3); scene.add(rim);
    var st = { r: r, scene: scene, cam: cam, T: T, tick: [], dead: false, w: 0, h: 0, camZ: 7.6 };
    st.size = function () { var w = canvas.clientWidth || 600, h = canvas.clientHeight || 600; if (w === st.w && h === st.h) return; st.w = w; st.h = h; r.setSize(w, h, false); cam.aspect = w / h; st.camZ = h > w ? (opt.camP || 9.2) : 7.6; cam.position.z = st.camZ; cam.lookAt(0, 0.1, 0); cam.updateProjectionMatrix(); if (st.onSize) st.onSize(w, h); };
    st.size(); var ro = window.ResizeObserver ? new ResizeObserver(function () { st.size(); }) : null; if (ro) ro.observe(canvas);
    var clock = new T.Clock(), vis = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(canvas);
    st.loop = function () { if (st.dead) return; requestAnimationFrame(st.loop); if (!vis || document.hidden) return; var dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime; st.tick.forEach(function (f) { f(dt, t); }); r.render(scene, cam); };
    st.render = function () { r.render(scene, cam); };
    st.destroy = function () { st.dead = true; if (ro) ro.disconnect(); r.dispose(); };
    return st;
  }

  function softShadow(T) {
    var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    var m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m;
  }

  /* confetti + shockwave ring */
  function Burst(st) {
    var T = st.T, N = phone() ? 140 : 260, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), vel = [], life = new Float32Array(N), geo = new T.BufferGeometry();
    var pal = [[0.78, 0.94, 0], [1, 1, 1], [0.1, 0.1, 0.1], [0.55, 0.85, 0.2]];
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
    var dc = document.createElement('canvas'); dc.width = dc.height = 32; var dg = dc.getContext('2d'); dg.fillStyle = '#fff'; dg.beginPath(); dg.arc(16, 16, 15, 0, 7); dg.fill();
    var pts = new T.Points(geo, new T.PointsMaterial({ size: 0.13, map: new T.CanvasTexture(dc), alphaTest: 0.4, vertexColors: true, transparent: true, opacity: 1, depthWrite: false })); pts.frustumCulled = false; st.scene.add(pts);
    for (var i = 0; i < N; i++) { vel.push(new T.Vector3()); pos[i * 3 + 1] = -99; }
    var ring = new T.Mesh(new T.RingGeometry(0.92, 1.0, 64), new T.MeshBasicMaterial({ color: 0xc6f000, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; st.scene.add(ring);
    var b = {
      fire: function (o) {
        for (var i = 0; i < N; i++) { var a = Math.random() * Math.PI * 2, u = Math.random() * 0.9 + 0.1, sp = 2.5 + Math.random() * 5.5; vel[i].set(Math.cos(a) * sp * u * 0.8, 3 + Math.random() * 5, Math.sin(a) * sp * u * 0.6); pos[i * 3] = o.x; pos[i * 3 + 1] = o.y; pos[i * 3 + 2] = o.z; var c = pal[i % pal.length]; col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2]; life[i] = 1.4 + Math.random() * 1.0; }
        geo.attributes.color.needsUpdate = true; ring.position.copy(o); ring.position.y -= 0.35; ring.scale.setScalar(0.3); ring.material.opacity = 0.95;
        gsap.to(ring.scale, { x: 7, y: 7, z: 7, duration: 1.0, ease: 'power3.out', overwrite: true }); gsap.to(ring.material, { opacity: 0, duration: 1.0, ease: 'power2.out', overwrite: true });
      },
      tick: function (dt) {
        for (var i = 0; i < N; i++) { if (life[i] <= 0) { pos[i * 3 + 1] = -99; continue; } life[i] -= dt; vel[i].y -= 9 * dt; vel[i].multiplyScalar(1 - dt * 0.6); pos[i * 3] += vel[i].x * dt; pos[i * 3 + 1] += vel[i].y * dt; pos[i * 3 + 2] += vel[i].z * dt; }
        geo.attributes.position.needsUpdate = true;
      }
    };
    st.tick.push(function (dt) { b.tick(dt); }); return b;
  }

  /* ------------------------------------------------------------------ HERO: the box that bursts */
  function mountHero(root) {
    var T = THREE, canvas = $('.bx-canvas', root), st = Stage(canvas), kit = makeKit(T), burst = Burst(st);
    var stage = new T.Group(); st.scene.add(stage);
    var shadow = softShadow(T); shadow.scale.set(3.6, 3.6, 1); shadow.position.y = -1.35; stage.add(shadow);
    var box = kit.box(), bu = box.userData, boxG = new T.Group(); boxG.add(box); boxG.position.y = -1.3; stage.add(boxG);
    var glow = new T.PointLight(0xc6f000, 0, 9); glow.position.set(0, -0.2, 1.2); stage.add(glow);
    var items = ITEMS.map(function (d) {
      var m = kit[d.m](), wrap = new T.Group(); wrap.add(m); m.scale.multiplyScalar(d.h / 2.2);
      wrap.userData = { d: d, hover: 0, tgt: new T.Vector3(d.p[0], d.p[1], d.p[2]), ph: Math.random() * 6 };
      wrap.visible = false; stage.add(wrap); return wrap;
    });
    var state = 'closed', busy = false, mx = 0, my = 0, hov = null, baseY = -0.05, ry = 0;
    var bub = $('.bx-bubble', root), tip = $('.bx-tip', root), rp = $('.bx-replay', root), sub = $('.bx-sub', root), word = $('.bx-word', root), tmp = new T.Vector3();
    function layout() {
      var asp = st.w / st.h;
      if (asp > 1.15) { stage.scale.setScalar(0.84); stage.position.x = Math.min(2.3, (asp - 1) * 1.75); baseY = 0.3; }
      else { stage.scale.setScalar(Math.min(0.88, 0.5 + 0.4 * asp)); stage.position.x = 0; baseY = 0.15; }
    }
    st.onSize = layout; layout();

    st.tick.push(function (dt, t) {
      var sp = Math.min(1, Math.max(0, (window.scrollY || 0) / (root.offsetHeight || 800)));
      ry += ((mx * 0.22 + sp * 1.3) - ry) * 0.06; stage.rotation.y = ry; stage.rotation.x += (my * 0.08 + sp * 0.18 - stage.rotation.x) * 0.06; stage.position.y += ((baseY + sp * 0.9) - stage.position.y) * 0.1;
      if (state === 'closed' && !busy) {
        var pulse = Math.max(0, Math.sin(t * 2.2)); bu.lid.position.y = bu.lidY + pulse * 0.05; bu.lid.rotation.z = Math.sin(t * 1.1) * 0.015; boxG.position.y = -1.3 + Math.sin(t * 1.3) * 0.05;
        var k = t % 3.2; boxG.rotation.z = k < 0.5 ? Math.sin(k / 0.5 * Math.PI * 3) * (1 - k / 0.5) * 0.05 : 0; bu.bow.scale.setScalar(1 + pulse * 0.05);
      }
      items.forEach(function (w) {
        if (!w.visible || state !== 'open' || busy) return; var u = w.userData;
        u.hover += ((hov === w ? 1 : 0) - u.hover) * Math.min(1, dt * 9);
        w.position.x = u.tgt.x; w.position.y = u.tgt.y + Math.sin(t * 1.2 + u.ph) * 0.1 + u.hover * 0.22; w.position.z = u.tgt.z + u.hover * 0.5;
        w.rotation.y += (Math.sin(t * 0.5 + u.ph) * 0.35 + u.hover * 0.6 - w.rotation.y) * 0.06; w.rotation.z = Math.sin(t * 0.7 + u.ph) * 0.06; w.scale.setScalar(1 + u.hover * 0.14);
      });
      if (bub) { boxG.getWorldPosition(tmp); tmp.y += 1.15; tmp.project(st.cam); bub.style.transform = 'translate(' + (canvas.offsetLeft + (tmp.x * 0.5 + 0.5) * st.w) + 'px,' + (canvas.offsetTop + (-tmp.y * 0.5 + 0.5) * st.h) + 'px) translate(-50%,-100%)'; }
    });

    function copy(open) {
      if (sub) gsap.to(sub, { opacity: 0, y: 8, duration: 0.2, overwrite: true, onComplete: function () {
        sub.textContent = open ? 'Diaries, pens, bottles, mugs, tees and caps, all printed with your logo. Tap one to shop it.' : 'Tap the box: every item inside can carry your logo.';
        gsap.to(sub, { opacity: 1, y: 0, duration: 0.4 });
      } });
      if (rp) rp.hidden = !open; if (word) word.textContent = open ? 'UNBOXED' : 'GIFTING';
      if (bub) gsap.to(bub, { autoAlpha: open ? 0 : 1, duration: 0.3 });
    }

    function open() {
      if (state !== 'closed' || busy) return; busy = true; state = 'open'; copy(true); root.classList.add('bx-opened'); canvas.style.cursor = 'default';
      var tl = gsap.timeline({ onComplete: function () { busy = false; } });
      boxG.rotation.z = 0; bu.lid.rotation.z = 0; bu.bow.scale.setScalar(1);
      tl.to(boxG.scale, { x: 1.1, y: 0.82, z: 1.1, duration: 0.2, ease: 'power2.in', overwrite: true })
        .to(boxG.position, { x: '+=0.04', duration: 0.03, yoyo: true, repeat: 5 }, 0)
        .add(function () { var o = new T.Vector3(); boxG.getWorldPosition(o); o.y += 0.2; burst.fire(o); glow.intensity = 9; gsap.to(glow, { intensity: 0.7, duration: 1.4, ease: 'power2.out' }); }, 0.2)
        .to(boxG.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1,0.35)' }, 0.2)
        .to(bu.lid.position, { y: bu.lidY + 5.2, z: -1.5, duration: 0.9, ease: 'power3.out' }, 0.2)
        .to(bu.lid.rotation, { x: -2.6, z: 1.2, duration: 0.9, ease: 'power2.out' }, 0.2)
        .to(bu.lid.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.35, ease: 'power2.in' }, 0.85)
        .to(st.cam.position, { z: st.camZ - 0.7, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out' }, 0.2)
        .to(st.cam.position, { x: 0.12, y: '+=0.12', duration: 0.04, yoyo: true, repeat: 7 }, 0.2);
      bu.walls.forEach(function (w, i) { tl.to(w.rotation, { x: 1.2, duration: 0.75, ease: 'back.out(2.2)' }, 0.22 + i * 0.03); });
      items.forEach(function (w, i) {
        var u = w.userData, o = { u: 0 }, start = new T.Vector3(0, -0.6, 0), arc = 1.3 + i * 0.18;
        w.visible = true; w.position.copy(start); w.scale.setScalar(0.001); w.rotation.set(0, 0, 0);
        tl.to(o, { u: 1, duration: 1.15, ease: 'power3.out', onUpdate: function () {
          var e = o.u; w.position.set(start.x + (u.tgt.x - start.x) * e, start.y + (u.tgt.y - start.y) * e + Math.sin(Math.PI * e) * arc, start.z + (u.tgt.z - start.z) * e);
          w.scale.setScalar(Math.max(0.001, e)); w.rotation.y = (1 - e) * (i % 2 ? 7 : -7); w.rotation.z = (1 - e) * (i % 2 ? 1.5 : -1.5);
        } }, 0.3 + i * 0.07);
      });
    }

    function close() {
      if (state !== 'open' || busy) return; busy = true; state = 'closing'; hov = null; tip.hidden = true; root.classList.remove('bx-opened');
      var tl = gsap.timeline({ onComplete: function () { state = 'closed'; busy = false; items.forEach(function (w) { w.visible = false; }); copy(false); } });
      items.forEach(function (w, i) { tl.to(w.position, { x: 0, y: -0.4, z: 0, duration: 0.55, ease: 'power3.in' }, i * 0.05).to(w.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.5, ease: 'power3.in' }, i * 0.05); });
      bu.walls.forEach(function (w, i) { tl.to(w.rotation, { x: 0, duration: 0.55, ease: 'power3.inOut' }, 0.4 + i * 0.05); });
      tl.set(bu.lid.scale, { x: 1, y: 1, z: 1 }, 0.7).set(bu.lid.position, { y: bu.lidY + 4, z: 0 }, 0.7).set(bu.lid.rotation, { x: 0, y: 0, z: 0 }, 0.7)
        .to(bu.lid.position, { y: bu.lidY, duration: 0.55, ease: 'bounce.out' }, 0.72).to(boxG.scale, { y: 0.9, x: 1.06, z: 1.06, duration: 0.12, yoyo: true, repeat: 1 }, 1.05)
        .to(st.cam.position, { x: 0, y: 1.0, z: st.camZ, duration: 0.3 }, 0.9);
    }

    var ray = new T.Raycaster(), ndc = new T.Vector2(), downX = 0, downY = 0;
    function pick(e) {
      var b = canvas.getBoundingClientRect(); ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ndc, st.cam);
      if (state === 'closed') return ray.intersectObject(boxG, true).length ? 'box' : null;
      if (state !== 'open' || busy) return null;
      var best = null, bd = 1e9; items.forEach(function (w) { var h = ray.intersectObject(w, true); if (h.length && h[0].distance < bd) { bd = h[0].distance; best = w; } }); return best;
    }
    root.addEventListener('pointermove', function (e) {
      var b = root.getBoundingClientRect(); mx = ((e.clientX - b.left) / b.width - 0.5) * 2; my = ((e.clientY - b.top) / b.height - 0.5) * 2;
      if (e.target !== canvas) { hov = null; tip.hidden = true; return; }
      var h = pick(e); canvas.style.cursor = h ? 'pointer' : 'default';
      if (h === 'box') gsap.to(boxG.scale, { x: 1.05, y: 1.05, z: 1.05, duration: 0.25, overwrite: 'auto' }); else if (state === 'closed') gsap.to(boxG.scale, { x: 1, y: 1, z: 1, duration: 0.25, overwrite: 'auto' });
      if (h && h !== 'box') { hov = h; tip.hidden = false; tip.textContent = h.userData.d.label; tip.style.transform = 'translate(' + (e.clientX - b.left + 14) + 'px,' + (e.clientY - b.top + 14) + 'px)'; } else { hov = null; tip.hidden = true; }
    });
    root.addEventListener('pointerleave', function () { mx = my = 0; hov = null; tip.hidden = true; });
    canvas.addEventListener('pointerdown', function (e) { downX = e.clientX; downY = e.clientY; });
    canvas.addEventListener('pointerup', function (e) {
      if (Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 10) return; var h = pick(e);
      if (h === 'box') open(); else if (h && h.userData) location.href = 'products.html?q=' + encodeURIComponent(h.userData.d.q);
    });
    if (rp) rp.addEventListener('click', close);
    if (bub) bub.addEventListener('click', open);
    canvas.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); state === 'closed' ? open() : close(); } });
    canvas.tabIndex = 0; canvas.setAttribute('role', 'button'); canvas.setAttribute('aria-label', 'Gift box. Press Enter to open it and see the products inside.');
    boxG.scale.setScalar(0.001); gsap.to(boxG.scale, { x: 1, y: 1, z: 1, duration: 1.1, ease: 'elastic.out(1,0.5)', delay: document.documentElement.classList.contains('bx-intro-on') ? 3.0 : 0.15 });
    st.loop(); root.classList.add('bx-live');
    return { st: st, kit: kit, open: open, close: close };
  }

  /* ------------------------------------------------------------------ INTRO (cricket): the Bazarville logo is the ball, a bat smashes it out of the screen */
  function mountIntro(kit) {
    var T = THREE, wrap = $('#bxIntro'), canvas = $('canvas', wrap), html = document.documentElement, done = false, tl;
    var flash = document.createElement('div'); flash.className = 'bx-flash'; var six = document.createElement('div'); six.className = 'bx-six'; six.textContent = 'SIX!'; var stag = document.createElement('div'); stag.className = 'bx-sixtag'; stag.innerHTML = '<b>Gifts that clear the boundary.</b><span>Your logo on every diary, pen, bottle and tee.</span>'; wrap.appendChild(flash); wrap.appendChild(six); wrap.appendChild(stag);
    var st = Stage(canvas, { dpr: 2 }), burst = Burst(st), ball = kit.coin(), bat = kit.bat(), c = new T.Group(), pivot = new T.Group();
    function finish() { if (done) return; done = true; try { sessionStorage.setItem('bxIntro', '1'); } catch (e) {} html.classList.remove('bx-intro-on'); st.destroy(); wrap.remove(); }
    function skip() { if (done) return; if (tl) tl.kill(); gsap.to(wrap, { opacity: 0, duration: 0.35, onComplete: finish }); }
    var asp = st.w / st.h, k = asp < 1 ? 0.62 : 0.8;
    c.add(ball); c.scale.setScalar(k * 0.62); c.position.set(0.1, 0.5, -34); st.scene.add(c);
    var bs = asp < 1 ? 0.62 : 0.9; pivot.scale.setScalar(bs); pivot.position.set(asp < 1 ? 1.5 : 2.3, 1.15, 0.5); pivot.add(bat); bat.rotation.y = 0.35; pivot.rotation.z = 2.6; st.scene.add(pivot);
    pivot.position.x += 6;
    var spin = { v: 0 }; st.tick.push(function (dt) { ball.rotation.z += spin.v * dt; });
    tl = gsap.timeline({ onComplete: finish });
    tl.to(pivot.position, { x: pivot.position.x - 6, duration: 0.6, ease: 'power2.out' }, 0.15)
      .to(pivot.rotation, { z: 2.35, duration: 0.7, ease: 'sine.inOut' }, 0.3)
      .to(c.position, { x: 0.1, y: 0.5, z: 0.2, duration: 1.05, ease: 'power1.in' }, 0.2)
      .to(spin, { v: 14, duration: 0.3, ease: 'none' }, 0.2)
      .to(pivot.rotation, { z: -1.2, duration: 0.3, ease: 'power2.in' }, 0.95)
      /* CONTACT */
      .add(function () {
        gsap.to(tl, { timeScale: 0.12, duration: 0.04 }); setTimeout(function () { if (!done) gsap.to(tl, { timeScale: 1, duration: 0.15 }); }, 150);
        burst.fire(new T.Vector3(0, 0.1, 0.6)); gsap.fromTo(flash, { opacity: 0.95 }, { opacity: 0, duration: 0.5, ease: 'power2.out' });
        gsap.fromTo(canvas, { x: 0, y: 0 }, { x: 'random(-16,16)', y: 'random(-12,12)', duration: 0.04, repeat: 9, yoyo: true, ease: 'none', onComplete: function () { gsap.set(canvas, { x: 0, y: 0 }); } });
        gsap.fromTo(six, { autoAlpha: 1, scale: 0.2, rotation: -10 }, { scale: 1, rotation: -6, duration: 0.5, ease: 'elastic.out(1,0.4)' });
        gsap.fromTo(stag, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', delay: 0.55 });
        spin.v = 30; gsap.to(spin, { v: 8, duration: 1.4 });
        gsap.to(c.position, { x: -13, y: 9, z: -48, duration: 1.5, ease: 'power2.out' }); gsap.to(c.scale, { x: k * 0.45, y: k * 0.45, z: k * 0.45, duration: 1.5, ease: 'power1.out' });
      }, 1.25)
      .to(pivot.rotation, { z: -2.7, duration: 0.55, ease: 'power2.out' }, 1.27)
      .to(pivot.position, { x: '+=7', y: '-=1.2', duration: 0.6, ease: 'power2.in' }, 1.9).to({}, { duration: 0.1 }, 4.1)
      .to(wrap, { opacity: 0, duration: 0.6, ease: 'power1.in' }, 3.5);
    var sk = $('.bx-skip', wrap); if (sk) sk.addEventListener('click', function (e) { e.stopPropagation(); skip(); }); wrap.addEventListener('pointerdown', skip);
    st.loop();
  }

  /* ------------------------------------------------------------------ SCROLL STORY: pick, brand, pack, ship */
  function mountStory(root) {
    var T = THREE, st = Stage($('.bx-scanvas', root), { dpr: phone() ? 1.5 : 2, camP: phone() ? 8.4 : 9.2 }), kit = makeKit(T), burst = Burst(st);
    var steps = $$('.bx-step', root), cur = -1, world = new T.Group(); st.scene.add(world);
    var shadow = softShadow(T); shadow.scale.set(3.4, 3.4, 1); shadow.position.y = -1.32; world.add(shadow);
    var boxG = new T.Group(), box = kit.box(), bu = box.userData; boxG.add(box); boxG.position.y = -1.3; world.add(boxG);
    var lidOff = 3.2; bu.lid.position.y = bu.lidY + lidOff; bu.lid.rotation.x = -0.5; bu.bow.scale.setScalar(0.001);
    var ring = { a: 0 }, mouth = new T.Vector3(0, -0.6, 0), ringR = 2.5;
    st.onSize = function (w, h) { var a = w / h; if (phone()) { world.scale.setScalar(1.0); world.position.y = a < 1 ? -0.15 : 0; lidOff = a < 1 ? 1.5 : 3.2; ringR = a < 1 ? 1.0 : 1.9; } else { world.scale.setScalar(a < 1 ? 0.85 : 0.9); world.position.y = 0; lidOff = 3.2; ringR = a < 1.2 ? 1.9 : 2.5; } }; st.onSize(st.w, st.h);
    var list = ITEMS.map(function (d, i) {
      var m = kit[d.m](), w = new T.Group(); w.add(m); m.scale.multiplyScalar(d.h / 2.2 * 0.92); w.scale.setScalar(0.001); world.add(w);
      var mats = []; w.traverse(function (o) { if (o.material && o.material.emissive) { mats.push(o.material); o.material.emissive.setHex(0xc6f000); o.material.emissiveIntensity = 0; } });
      var side = i % 2 ? 1 : -1;
      return { w: w, mats: mats, s: { fly: 0, glow: 0, drop: 0 }, ang: i / ITEMS.length * Math.PI * 2, from: new T.Vector3(side * 9, 3 + (i % 3), -2), i: i };
    });
    var lidS = { down: 0 }, boxS = { spin: 0, hop: 0 }, squash = 0, pA = new T.Vector3(), pB = new T.Vector3(), pC = new T.Vector3();
    st.tick.push(function (dt, t) {
      var sq = 0;
      list.forEach(function (o) {
        var a = o.ang + ring.a; pA.set(Math.cos(a) * ringR * 1.15, 0.5 + Math.sin(a * 2 + t * 0.6) * 0.18, Math.sin(a) * ringR * 0.55 - 0.2);
        var f = o.s.fly, e = f * f * (3 - 2 * f); pB.lerpVectors(o.from, pA, e); pB.y += Math.sin(Math.PI * f) * 1.2;
        var d = o.s.drop, de = d * d * (3 - 2 * d); pC.lerpVectors(pB, mouth, de); pC.y += Math.sin(Math.PI * d) * 1.6; if (d > 0 && d < 1) sq += Math.sin(Math.PI * d);
        o.w.position.copy(pC); o.w.scale.setScalar(Math.max(0.001, e) * (1 - 0.5 * de) * (1 + o.s.glow * 0.16));
        o.w.rotation.y = (1 - f) * 6 + t * 0.5 + o.i + de * 3; o.w.rotation.z = Math.sin(t + o.i) * 0.08 * (1 - de);
        o.mats.forEach(function (m) { m.emissiveIntensity = o.s.glow * 0.55; }); o.w.visible = d < 0.995;
      });
      squash += (sq * 0.045 - squash) * Math.min(1, dt * 12); boxG.scale.set(1 + squash * 0.6, 1 - squash, 1 + squash * 0.6);
      var l = lidS.down, le = l * l * (3 - 2 * l); bu.lid.position.y = bu.lidY + lidOff * (1 - le); bu.lid.rotation.x = -0.5 * (1 - le);
      boxG.rotation.y = boxS.spin * Math.PI * 2; boxG.position.y = -1.3 + Math.sin(boxS.hop * Math.PI) * 1.1; shadow.scale.setScalar(3.4 * (1 - Math.sin(boxS.hop * Math.PI) * 0.25));
      world.rotation.y += ((window.__bxMx || 0) * 0.16 - world.rotation.y) * 0.05;
    });
    gsap.registerPlugin(ScrollTrigger);
    var tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    list.forEach(function (o, i) {
      tl.to(o.s, { fly: 1, duration: 0.2, ease: 'power2.out' }, i * 0.018)
        .to(o.s, { glow: 1, duration: 0.05, ease: 'sine.inOut' }, 0.3 + i * 0.03).to(o.s, { glow: 0, duration: 0.07, ease: 'sine.inOut' }, 0.35 + i * 0.03)
        .to(o.s, { drop: 1, duration: 0.1, ease: 'power1.in' }, 0.55 + i * 0.03);
    });
    tl.to(ring, { a: Math.PI * 2, duration: 0.55 }, 0.04).to(lidS, { down: 1, duration: 0.09, ease: 'power2.in' }, 0.78)
      .to(bu.bow.scale, { x: 1, y: 1, z: 1, duration: 0.05, ease: 'back.out(3)' }, 0.88)
      .to(boxS, { spin: 1, duration: 0.1, ease: 'power2.inOut' }, 0.9).to(boxS, { hop: 1, duration: 0.1, ease: 'none' }, 0.9);
    var bursted = false, num = $('.bx-snum', root), bar = $('.bx-sbar i', root);
    ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.9, animation: tl, onUpdate: function (s) {
      var p = s.progress, i = p < 0.27 ? 0 : p < 0.52 ? 1 : p < 0.78 ? 2 : 3;
      if (i !== cur) { cur = i; steps.forEach(function (e, k) { e.classList.toggle('on', k === i); }); num.textContent = '0' + (i + 1) + ' / 04'; root.style.setProperty('--sbg', ['#f4ffc9', '#ffe9cf', '#dff0ff', '#e4fbe0'][i]); }
      if (bar) bar.style.transform = 'scaleY(' + p + ')';
      if (p > 0.9 && !bursted) { bursted = true; var o = new T.Vector3(); boxG.getWorldPosition(o); burst.fire(o); } if (p < 0.8) bursted = false;
    } });
    root.addEventListener('pointermove', function (e) { var b = root.getBoundingClientRect(); window.__bxMx = ((e.clientX - b.left) / b.width - 0.5) * 2; });
    st.loop();
  }

  /* ------------------------------------------------------------------ line-up (snapshots of the models) */
  function snapshots(root, kit) {
    var T = THREE, c = document.createElement('canvas'); c.width = c.height = 480; c.style.cssText = 'position:fixed;left:-9999px;width:480px;height:480px';
    document.body.appendChild(c); var st = Stage(c, { snap: true, dpr: 1.5 }); st.size(); st.cam.position.set(0, 0.1, 6.6); st.cam.lookAt(0, 0, 0); st.cam.updateProjectionMatrix();
    $$('.bx-card', root).forEach(function (card) {
      var m = kit[card.dataset.model](); m.rotation.y = (m.rotation.y || 0) - 0.35; st.scene.add(m); st.render(); var url = c.toDataURL('image/png'); st.scene.remove(m);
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
  function fallback(hero) {
    document.documentElement.classList.remove('bx-intro-on');
    hero.classList.add('bx-static'); var sb = $('.bx-sub', hero); if (sb) sb.textContent = 'Diaries, pens, bottles, mugs, tees and caps, all printed with your logo.';
    var s = $('#bxStory'); if (s) s.classList.add('bx-static'); $$('.bx-card-art').forEach(function (a) { a.classList.add('bx-fallback'); });
  }
  function boot() {
    var hero = $('#bxHero'); if (!hero) return;
    tilt();
    if (RM() || !webgl()) { fallback(hero); return; }
    libs().then(function () {
      var h = mountHero(hero), story = $('#bxStory'), line = $('#bxLine'); if (document.documentElement.classList.contains('bx-intro-on') && $('#bxIntro')) { try { mountIntro(h.kit); } catch (e) { document.documentElement.classList.remove('bx-intro-on'); console.warn(e); } }
      if (story) { try { mountStory(story); } catch (e) { story.classList.add('bx-static'); console.warn(e); } }
      if (line) { try { snapshots(line, h.kit); } catch (e) { console.warn(e); } }
      setTimeout(function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); }, 400);
    }).catch(function (e) { fallback(hero); console.warn('3D unavailable', e); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
