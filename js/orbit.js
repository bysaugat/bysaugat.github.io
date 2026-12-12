/* Hero orbit: Saugat floats in the middle while short clips of his edits orbit around him.
   Scrolling spins the ring (with a little inertia and motion blur); it also drifts slowly on its own.

   Why one WebGL canvas: the cards behind him, him (a colour + matte video, so cards really pass
   behind his body) and the cards in front are drawn in one pass. All 12 card clips live in ONE
   small video (orbit-atlas.mp4), so a phone decodes two videos, not thirteen. Nothing reads the
   page layout per frame, and the loop stops completely when the hero is off screen. */
(() => {
  const section = document.querySelector(".orbit");
  if (!section) return;
  const stage = section.querySelector(".orbit__stage");
  const canvas = section.querySelector(".orbit__canvas");
  const word = section.querySelector(".orbit__word");
  const copy = section.querySelector(".orbit__copy");
  const fades = [...section.querySelectorAll(".orbit__clients, .orbit__hint, .orbit__role")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 700px)").matches;

  const BASE = section.dataset.assets || "hero/";
  const ASSETS = {
    person: BASE + (small ? "floating-me-alpha-sm.mp4" : "floating-me-alpha.mp4"), // left half colour, right half matte
    personPoster: BASE + "floating-me-alpha.jpg",
    atlas: BASE + "orbit-atlas.mp4", // 4 × 3 grid of 9:16 clips
    atlasPoster: BASE + "orbit-atlas.jpg",
    cols: 4, rows: 3,
  };
  const N = ASSETS.cols * ASSETS.rows;

  const geo = { cx: 0, cy: 0, persp: 1, R: 1, RZ: 1, cw: 1, ch: 1 }; // shared per-frame geometry (desktopCards / phoneCards)
  const ROLL = 0.35; // desktop ring's diagonal (v44): about 20°, left side up
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  let gl = null;
  try { gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: !small, powerPreference: "high-performance" }); } catch (e) {} // phones: dpr 2 is already sharp, so no MSAA
  if (!gl) { fallback(); return; }

  /* ───────── shaders ───────── */
  const VS = `
    attribute vec2 aPos; attribute vec2 aUv; attribute vec4 aRect; attribute vec4 aFx;
    varying vec2 vUv; varying vec4 vRect; varying vec4 vFx;
    void main() { vUv = aUv; vRect = aRect; vFx = aFx; gl_Position = vec4(aPos, 0.0, 1.0); }`;
  // aFx = (blur step in uv, light, card width px, card height px)
  const FS_CARD = `
    precision mediump float;
    uniform sampler2D uTex; uniform vec2 uTexel;
    varying vec2 vUv; varying vec4 vRect; varying vec4 vFx;
    void main() {
      vec2 size = vFx.zw;
      float r = min(size.x, size.y) * 0.07;
      vec2 p = (vUv - 0.5) * size;
      vec2 q = abs(p) - (size * 0.5 - r);
      float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      float a = clamp(0.5 - d, 0.0, 1.0);
      vec2 lo = vRect.xy + uTexel, hi = vRect.xy + vRect.zw - uTexel;
      vec2 uv = vRect.xy + vUv * vRect.zw;
      vec3 c = vec3(0.0);
      for (int i = -2; i <= 2; i++) c += texture2D(uTex, clamp(uv + vec2(float(i) * vFx.x, 0.0), lo, hi)).rgb;
      c = c * 0.2 * vFx.y;
      gl_FragColor = vec4(c * a, a);
    }`;
  const FS_PERSON = `
    precision mediump float;
    uniform sampler2D uTex; uniform vec2 uTexel;
    varying vec2 vUv; varying vec4 vRect; varying vec4 vFx;
    void main() {
      float u = clamp(vUv.x * 0.5, uTexel.x, 0.5 - uTexel.x);
      vec3 c = texture2D(uTex, vec2(u, vUv.y)).rgb;
      float m = texture2D(uTex, vec2(u + 0.5, vUv.y)).r;
      m = smoothstep(0.06, 0.94, m);
      gl_FragColor = vec4(c * m, m);
    }`;

  function program(fs) {
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, VS)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, "aPos"); gl.bindAttribLocation(p, 1, "aUv"); gl.bindAttribLocation(p, 2, "aRect"); gl.bindAttribLocation(p, 3, "aFx");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return { p, tex: gl.getUniformLocation(p, "uTex"), texel: gl.getUniformLocation(p, "uTexel") };
  }
  let cardProg, personProg;
  try { cardProg = program(FS_CARD); personProg = program(FS_PERSON); } catch (e) { console.warn(e); fallback(); return; }
  document.documentElement.classList.add("has-gl");

  const FLOATS = 12; // per vertex: pos2 uv2 rect4 fx4
  const cardData = new Float32Array(N * 6 * FLOATS);
  const personData = new Float32Array(6 * FLOATS);
  const cardBuf = gl.createBuffer(), personBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cardBuf); gl.bufferData(gl.ARRAY_BUFFER, cardData.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, personBuf); gl.bufferData(gl.ARRAY_BUFFER, personData.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
  const bindLayout = () => {
    const S = FLOATS * 4;
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, S, 0);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, S, 8);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, S, 16);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, S, 32);
  };
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // premultiplied

  /* ───────── textures: start from posters, switch to video frames once they decode ───────── */
  function texture() {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    return { t, w: 1, h: 1, ready: false, dirty: false };
  }
  const upload = (tx, src, w, h) => {
    gl.bindTexture(gl.TEXTURE_2D, tx.t);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); tx.w = w; tx.h = h; tx.ready = true; } catch (e) {}
  };
  const personTex = texture(), atlasTex = texture();
  const fromImage = (tx, url) => { const im = new Image(); im.decoding = "async";
    im.onload = () => { if (!tx.video) { upload(tx, im, im.naturalWidth, im.naturalHeight); kick(); } }; im.src = url; };
  fromImage(personTex, ASSETS.personPoster); fromImage(atlasTex, ASSETS.atlasPoster);

  // the videos sit (nearly invisible) inside the stage: iOS keeps decoding videos that are in the page
  function makeVideo(src, tx) {
    const v = document.createElement("video");
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = "auto";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.style.cssText = "position:absolute;left:0;top:0;width:2px;height:2px;opacity:0.01;pointer-events:none;z-index:-1";
    v.src = src;
    stage.appendChild(v);
    const hasRVFC = "requestVideoFrameCallback" in HTMLVideoElement.prototype;
    const onFrame = () => { tx.dirty = true; tx.video = v; if (hasRVFC) v.requestVideoFrameCallback(onFrame); };
    if (hasRVFC) v.requestVideoFrameCallback(onFrame);
    else v.addEventListener("playing", () => { tx.video = v; tx.everyFrame = true; });
    v.addEventListener("loadeddata", () => { tx.dirty = true; tx.video = v; kick(); });
    return v;
  }
  const personVideo = makeVideo(ASSETS.person, personTex);
  const atlasVideo = makeVideo(ASSETS.atlas, atlasTex);
  const videos = [personVideo, atlasVideo];
  const playAll = () => videos.forEach((v) => { const p = v.play(); if (p) p.catch(() => {}); });
  const pauseAll = () => videos.forEach((v) => v.pause());
  function refresh(tx) {
    const v = tx.video;
    if (!v || v.readyState < 2) return;
    if (tx.dirty || (tx.everyFrame && !v.paused)) { upload(tx, v, v.videoWidth, v.videoHeight); tx.dirty = false; }
  }

  /* ───────── state ───────── */
  let progress = 0, spin = 0, spinVel = 0, idle = 0, last = performance.now();
  let sidesSet = false; // which side of his face each card passes on (decided on the first frame)
  let running = false, raf = 0, inView = true;

  /* ───────── sizing (measured on resize only, never per frame) ───────── */
  let W = 1, H = 1, dpr = 1, secTop = 0, secRange = 1;
  function measure() {
    const r = stage.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    secTop = section.getBoundingClientRect().top + window.scrollY;
    secRange = Math.max(1, section.offsetHeight - H);
    sidesSet = false; // re-decide which side of his face each card passes on (new screen size)
    G = small ? fitPhone() : desktopGeom();
    kick();
  }

  // per-card layout: where it sits on the ring and how high (fixed, so the ring keeps its shape)
  // phones: 7 of the 12 clips, so the small ring isn't a pile of overlapping cards
  // desktop (v44): 10 clips on one path, so the single ellipse isn't crowded
  const LIST = small ? [0, 2, 3, 5, 7, 8, 10] : [0, 1, 2, 3, 4, 5, 7, 8, 9, 10];
  const M = LIST.length;
  const cards = LIST.map((i, j) => ({
    i,
    phase: (j / M) * Math.PI * 2,
    h: small ? 0 : (((j * 0.6180339) % 1) - 0.5),   // height in the ring, -0.5 … 0.5 (phones: all on one path)
    tilt: small ? 0 : (((j * 0.381966) % 1) - 0.5),  // a small personal lean
    z: 0,
  }));

  /* Phones (v38): a tilted ring, seen from a little above. The front of the ring runs below his face (over
     the laptop and legs), the back runs higher, behind his head and shoulders, where his body hides it.
     So no card ever has to swerve round his face: every card follows the same smooth ellipse, nothing jumps.
     The whole group is fitted once per screen size between the menu pill and the headline, and stays put. */
  let G = null;
  function phoneGeom(ph) {
    const cw = Math.min(W * 0.15, ph * 0.12), ch = cw * 16 / 9;
    const R = W * 0.34, RZ = R * 0.85, persp = Math.max(W, H) * 1.5;
    const k0 = persp / (persp - RZ), kb = persp / (persp + RZ);
    const T = ch * 0.9, spread = 0;                       // ring tilt (front lower, back higher); one path, no own heights
    const faceB = -0.08 * ph;                              // chin, 42 % down the cut-out, relative to his centre
    const cy = faceB + 16 + (ch * 0.5 + spread * 0.5 - T * 0.6) * k0; // front cards clear the chin from 60 % in front
    const top = Math.min(-0.3 * ph, cy - (T + spread / 2 + ch / 2) * kb) - 6;
    const bottom = Math.max(0.3 * ph, cy + (T + spread / 2 + ch / 2) * k0) + 6;
    return { ph, cw, ch, R, T, spread, cy, top, bottom };
  }
  function fitPhone() {
    const nav = document.querySelector(".nav");
    const navB = Math.max(70, nav ? nav.getBoundingClientRect().bottom + 6 : 80);
    const floor = Math.min(H - 20, copy.offsetTop - 14);   // the badge above the headline
    const room = Math.max(160, floor - navB);
    let g = null;
    for (let ph = Math.min(H * 0.78, W * 1.75); ph > 120; ph *= 0.97) { g = phoneGeom(ph); if (g.bottom - g.top <= room) break; }
    g.py = navB - g.top + Math.max(0, room - (g.bottom - g.top)) / 2;  // his centre, in stage px
    g.cy += g.py; g.groupBottom = g.py + g.bottom;
    spaceEvenly(g);
    const wh = (word && word.offsetHeight) || W * 0.2;              // the giant name fills the space the headline leaves
    g.wordTop = clamp((g.groupBottom + H) / 2 - wh * 0.55, g.groupBottom - wh * 0.1, H - wh - 12);
    return g;
  }

  /* Even spacing (phones, v39): equal angles on a ring look uneven on a flat screen (cards bunch at the sides,
     spread out in front). So each card's place on the ring is measured along the ellipse as it appears on screen,
     in steps of one card plus a fixed gap: horizontally a card's width, vertically its height. The gap is solved
     so the 7 cards close the loop exactly; neighbours then keep the same gap all the way round. */
  function spaceEvenly(g) {
    const persp = Math.max(W, H) * 1.5, RZ = g.R * 0.85, n = 720;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const th = (i / n) * Math.PI * 2, s = Math.sin(th), co = Math.cos(th), k = persp / (persp - co * RZ);
      const cr = Math.cos(g.roll || 0), sr = Math.sin(g.roll || 0), x = s * g.R, y = co * g.T;
      pts.push([(x * cr - y * sr) * k, (x * sr + y * cr) * k, g.cw * k * Math.abs(Math.cos(s * 0.45)), g.ch * k]);
    }
    const steps = (gap) => { const out = [0];
      for (let i = 1; i <= n; i++) { const a = pts[i - 1], b = pts[i];
        out.push(out[i - 1] + Math.max(Math.abs(b[0] - a[0]) / (b[2] + gap), Math.abs(b[1] - a[1]) / (b[3] + gap))); }
      return out; };
    let lo = -40, hi = 240;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (steps(m)[n] > M) lo = m; else hi = m; }
    g.cum = steps((lo + hi) / 2); g.gap = (lo + hi) / 2;
  }
  // a card's place along the loop (0…1) → its angle on the ring
  function ringAngle(u) {
    const cum = G.cum, n = cum.length - 1, L = cum[n];
    const t = (((u % 1) + 1) % 1) * L;
    let lo = 0, hi = n;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= t) lo = m; else hi = m; }
    const f = (t - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
    return ((lo + f) / n) * Math.PI * 2;
  }

  new ResizeObserver(measure).observe(stage);
  measure();

  const readScroll = () => { progress = clamp((window.scrollY - secTop) / secRange); };
  addEventListener("scroll", () => { readScroll(); kick(); }, { passive: true });
  readScroll();

  function put(buf, o, x, y, u, v, rect, fx) {
    buf[o] = (x / W) * 2 - 1; buf[o + 1] = 1 - (y / H) * 2; buf[o + 2] = u; buf[o + 3] = v;
    buf[o + 4] = rect[0]; buf[o + 5] = rect[1]; buf[o + 6] = rect[2]; buf[o + 7] = rect[3];
    buf[o + 8] = fx[0]; buf[o + 9] = fx[1]; buf[o + 10] = fx[2]; buf[o + 11] = fx[3];
  }
  // a quad from 4 projected corners: top-left, top-right, bottom-right, bottom-left
  function quad(buf, base, c, rect, fx) {
    const order = [0, 1, 2, 0, 2, 3], uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (let k = 0; k < 6; k++) { const j = order[k]; put(buf, base + k * FLOATS, c[j][0], c[j][1], uv[j][0], uv[j][1], rect, fx); }
  }

  // shared per-frame geometry, written by desktopCards / phoneCards
  function setPerson(px, py, ph, pS) {
    const pw = ph * 9 / 16, phw = pw * pS / 2, phh = ph * pS / 2;
    quad(personData, 0, [[px - phw, py - phh], [px + phw, py - phh], [px + phw, py + phh], [px - phw, py + phh]], [0, 0, 1, 1], [0, 1, pw, ph]);
  }

  /* Laptops and desktops (v44, 2026-12-12, Saugat: "the first page looks bad, the text and the carousel overlap;
     make it rotate on one path, an ellipse, diagonal"). Before, every card had its own height and bent over or
     under his face, so the cards wandered all over the screen and crossed the headline. Now every card rides ONE
     ellipse: tilted like the phone ring (front runs low, over his laptop and legs, the back runs high behind his
     head) and turned diagonally, high on the left and low on the right, so it stays clear of the headline in the
     bottom-left corner. Cards are evenly spaced along the ellipse as it looks on screen (spaceEvenly). */
  function desktopGeom() {
    const P = Object.assign({ roll: ROLL, rk: 0.35, rh: 0.9, tk: 0.6, cwk: 0.072, cyk: -0.03, cxk: 0.58 }, window.__orbitP || {}); // __orbitP: test overrides
    const cw = clamp(Math.min(W * P.cwk, H * 0.12), 80, 150), ch = cw * 16 / 9;
    const R = Math.min(W * P.rk, H * P.rh);
    const T = ch * P.tk;                                      // tilt: front lower, back higher
    const persp = Math.max(W, H) * 1.5, k0 = persp / (persp - R * 0.85);
    const ph = H * 0.97;
    const chin = H * 0.5 - ph / 2 + ph * 0.42;                 // face + headphones: 20–42 % down the cut-out
    const cy = Math.max(H * 0.5, chin + 18 + (ch / 2 - T * 0.55) * k0) + P.cyk * H; // front cards clear the chin
    const g = { cw, ch, R, T, roll: P.roll, cy, ph, cx: W * P.cxk };
    spaceEvenly(g);
    // Short, wide windows: if any card would touch the headline block (bottom left), move the group a little
    // further right until none does. Checked once per screen size over a whole turn of the ring, never per frame.
    if (copy) {
      const sr = stage.getBoundingClientRect(), cr = copy.getBoundingClientRect();
      const box = [cr.left - sr.left - 14, cr.top - sr.top - 14, cr.right - sr.left + 14, cr.bottom - sr.top + 14];
      const keep = G; G = g;
      for (let k = 0; k < 24; k++) {
        let hit = false, edge = false;
        for (let i = 0; i < 120 && !hit && !edge; i++) {
          desktopCards((i / 120) * Math.PI * 2, 0);
          for (const c of cards) {
            const q = geo.persp / (geo.persp - c.z), hw = geo.cw / 2 * q, hh = geo.ch / 2 * q, x = geo.cx + c.x * q, y = geo.cy + c.y * q;
            if (x - hw < box[2] && x + hw > box[0] && y - hh < box[3] && y + hh > box[1]) { hit = true; break; }
            if (x + hw > W - 28) { edge = true; break; }
          }
        }
        if (!hit && !edge) break;
        if (edge) { g.R *= 0.96; spaceEvenly(g); }           // too wide for the screen: a slightly smaller ring
        else g.cx += W * 0.01;                                 // touches the headline: a little further right
      }
      G = keep;
    }
    return g;
  }
  function desktopCards(angle, open) {
    const cx = G.cx, cy = G.cy;
    const persp = Math.max(W, H) * 1.5;
    const R = G.R * (1 + open * 0.35), RZ = R * 0.85;       // opens a little near the end (the headline is gone by then)
    Object.assign(geo, { cx, cy, persp, R, RZ, cw: G.cw, ch: G.ch });
    setPerson(cx, H * 0.5, G.ph, 1 - open * 0.08);
    const cr = Math.cos(G.roll), sr = Math.sin(G.roll);
    for (const c of cards) {
      const th = ringAngle((angle + c.phase) / (Math.PI * 2)); // evenly spaced on screen, not by angle
      const s = Math.sin(th), co = Math.cos(th);
      const x = s * R, y = co * G.T;
      c.x = x * cr - y * sr; c.y = x * sr + y * cr; c.z = co * RZ;
      c.yaw = -s * 0.45;                                       // a little turn so the ring reads as 3D; never rolled
      c.speed = Math.abs(spinVel + (reduced ? 0 : 0.16)) * R * Math.abs(co);
    }
  }

  /* test helper (console): window.__orbitCheck() runs every ring position at this screen size and returns the
     worst overlap, in px, of front cards with his face and of any card with the headline block and the menu pill */
  window.__orbitCheck = () => {
    G = small ? fitPhone() : desktopGeom();
    const stageR = stage.getBoundingClientRect();
    const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [r.left - stageR.left, r.top - stageR.top, r.right - stageR.left, r.bottom - stageR.top]; };
    const copyBox = box(copy), navBox = box(document.querySelector(".nav__pill, .nav .pill, .nav"));
    const ph = G.ph, pcx = small ? W / 2 : G.cx, fx0 = pcx - ph * 9 / 16 * 0.2, fx1 = pcx + ph * 9 / 16 * 0.2;
    const pcy = small ? G.py : H * 0.5, face = [fx0, pcy - ph / 2 + ph * 0.18, fx1, pcy - ph / 2 + ph * 0.42];
    const ov = (a, b) => (!a || !b) ? 0 : Math.max(0, Math.min(Math.min(a[2], b[2]) - Math.max(a[0], b[0]), Math.min(a[3], b[3]) - Math.max(a[1], b[1])));
    let worst = { face: 0, copy: 0, nav: 0, minX: 1e9, maxX: -1e9, minY: 1e9, maxY: -1e9, minGap: 1e9 };
    for (let i = 0; i < 360; i++) {
      const ang = (i / 360) * Math.PI * 2;
      if (small) phoneCards(ang, 0); else desktopCards(ang, 0);
      const rects = cards.map((c) => { const k = geo.persp / (geo.persp - c.z), hw = geo.cw / 2 * k * Math.abs(Math.cos(c.yaw)), hh = geo.ch / 2 * k;
        const x = geo.cx + c.x * k, y = geo.cy + c.y * k; return { r: [x - hw, y - hh, x + hw, y + hh], z: c.z }; });
      for (const { r, z } of rects) {
        if (z > 0) worst.face = Math.max(worst.face, ov(r, face));
        worst.copy = Math.max(worst.copy, ov(r, copyBox)); worst.nav = Math.max(worst.nav, ov(r, navBox));
        worst.minX = Math.min(worst.minX, r[0]); worst.maxX = Math.max(worst.maxX, r[2]); worst.minY = Math.min(worst.minY, r[1]); worst.maxY = Math.max(worst.maxY, r[3]);
      }
    }
    worst.gap = G.gap; worst.cy = G.cy; worst.W = W; worst.H = H; worst.copyBox = copyBox && copyBox.map(Math.round); worst.navBox = navBox && navBox.map(Math.round);
    return JSON.stringify(worst, (k, v) => typeof v === "number" ? Math.round(v) : v);
  };

  // phones (v38): the fitted tilted ring (see fitPhone); every card rides the same ellipse
  function phoneCards(angle, open) {
    const cx = W / 2, cy = G.cy;
    const persp = Math.max(W, H) * 1.5;
    const R = G.R * (1 + open * 0.1), RZ = R * 0.85;       // opens only a little: no card reaches the screen edge
    Object.assign(geo, { cx, cy, persp, R, RZ, cw: G.cw, ch: G.ch });
    setPerson(cx, G.py, G.ph, 1 - open * 0.05);
    for (const c of cards) {
      const th = ringAngle((angle + c.phase) / (Math.PI * 2)); // evenly spaced on screen, not by angle
      const s = Math.sin(th), co = Math.cos(th);
      c.x = s * R; c.z = co * RZ;
      c.y = co * G.T;   // front low (below his chin), back high (behind his head)
      c.yaw = -s * 0.45;
      c.speed = Math.abs(spinVel + (reduced ? 0 : 0.16)) * R * Math.abs(co);
    }
  }

  function frame(now) {
    raf = 0;
    const realDt = Math.max(0.001, (now - last) / 1000), dt = Math.min(0.1, realDt); last = now;

    // the scroll sets where the ring should be; the ring eases there (inertia) and keeps a slow drift of its own
    const target = progress * Math.PI * 2 * 0.8; // short section (175svh): less than one turn, so it never whips
    const prev = spin;
    spin += (target - spin) * (1 - Math.exp(-dt * (reduced ? 30 : small ? 4 : 5.5)));
    if (!reduced) idle += dt * 0.16;
    spinVel = (spin - prev) / realDt; // real elapsed time, so a slow or busy device never fakes a fast spin
    const angle = spin + idle;

    // scroll choreography
    const p = progress;
    const open = smooth(0.5, 1, p);           // the ring widens near the end
    const name = small ? smooth(0.12, 0.5, p) : smooth(0.06, 0.5, p); // the giant name rises (phones: as the headline leaves)
    if (word) word.style.opacity = name.toFixed(3);
    if (word) word.style.transform = small && G
      ? `translate(-50%, ${(G.wordTop + (1 - name) * 26).toFixed(1)}px) scale(${(0.94 + name * 0.06).toFixed(4)})` // phones: under the group
      : `translate(-50%, ${(-30 - name * 28).toFixed(2)}%) scale(${(0.92 + name * 0.08).toFixed(4)})`;
    const out = smooth(0, 0.22, p);
    copy.style.opacity = (1 - out).toFixed(3);
    copy.style.transform = `translateY(${(-out * 30).toFixed(1)}px)`;
    copy.style.pointerEvents = out > 0.9 ? "none" : "";
    for (const el of fades) el.style.opacity = (1 - out).toFixed(3);

    refresh(personTex); refresh(atlasTex);

    if (small) phoneCards(angle, open);
    else desktopCards(angle, open);
    const { cx, cy, persp, R, RZ, cw, ch } = geo;

    const sorted = cards.slice().sort((a, b) => a.z - b.z);
    let back = 0;
    sorted.forEach((c, k) => {
      if (c.z < 0) back = k + 1;
      const col = c.i % ASSETS.cols, row = Math.floor(c.i / ASSETS.cols);
      const rect = [col / ASSETS.cols, row / ASSETS.rows, 1 / ASSETS.cols, 1 / ASSETS.rows];
      const cosY = Math.cos(c.yaw), sinY = Math.sin(c.yaw), hw = cw / 2, hh = ch / 2;
      const corner = (dx, dy) => {
        const x = c.x + dx * cosY, z = c.z - dx * sinY, y = c.y + dy;
        const k2 = persp / (persp - z);
        return [cx + x * k2, cy + y * k2];
      };
      const pts = [corner(-hw, -hh), corner(hw, -hh), corner(hw, hh), corner(-hw, hh)];
      const scale = persp / (persp - c.z);
      const depth = c.z / RZ * 0.5 + 0.5;                       // 0 far … 1 near
      const light = 0.38 + 0.62 * depth;
      const blurPx = reduced ? 0 : Math.min(small ? 5 : 14, c.speed / 60 * (small ? 0.9 : 1.4)); // phones: a light smear only
      const blurUv = (blurPx / (cw * scale)) * rect[2] * 0.5;  // per tap
      quad(cardData, k * 6 * FLOATS, pts, rect, [blurUv, light, cw * scale * dpr, ch * scale * dpr]);
    });


    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, cardBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, cardData);
    const drawCards = (from, count) => {
      if (!count || !atlasTex.ready) return;
      gl.useProgram(cardProg.p); gl.bindBuffer(gl.ARRAY_BUFFER, cardBuf); bindLayout();
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex.t);
      gl.uniform1i(cardProg.tex, 0); gl.uniform2f(cardProg.texel, 0.5 / atlasTex.w, 0.5 / atlasTex.h);
      gl.drawArrays(gl.TRIANGLES, from * 6, count * 6);
    };
    drawCards(0, back);
    if (personTex.ready) {
      gl.useProgram(personProg.p); gl.bindBuffer(gl.ARRAY_BUFFER, personBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, personData); bindLayout();
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, personTex.t);
      gl.uniform1i(personProg.tex, 0); gl.uniform2f(personProg.texel, 0.5 / personTex.w, 0.5 / personTex.h);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    drawCards(back, M - back);
    if (personTex.ready && atlasTex.ready && !canvas.classList.contains("is-drawn")) canvas.classList.add("is-drawn"); // fade in once both pictures are there

    // keep going while on screen (the idle drift and the videos need frames); stop otherwise
    if (running) raf = requestAnimationFrame(frame);
  }

  function kick() { if (!raf && inView && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function setRunning(on) {
    running = on && !document.hidden;
    if (running) { playAll(); kick(); } else { pauseAll(); if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  }
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; setRunning(inView); }, { rootMargin: "80px" }).observe(section);
  document.addEventListener("visibilitychange", () => setRunning(inView));
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); setRunning(false); fallback(); });

  function fallback() {
    document.documentElement.classList.add("no-gl");
    const v = section.querySelector(".orbit__fallback");
    if (v) { v.preload = "auto"; const p = v.play(); if (p) p.catch(() => {}); }
  }
})();
