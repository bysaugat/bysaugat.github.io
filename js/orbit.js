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
    kick();
  }
  new ResizeObserver(measure).observe(stage);
  measure();

  // per-card layout: where it sits on the ring and how high (fixed, so the ring keeps its shape)
  const cards = Array.from({ length: N }, (_, i) => ({
    i,
    phase: (i / N) * Math.PI * 2,
    h: (((i * 0.6180339) % 1) - 0.5),   // height in the ring, -0.5 … 0.5
    tilt: (((i * 0.381966) % 1) - 0.5),  // a small personal lean
    z: 0,
  }));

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

  function frame(now) {
    raf = 0;
    const realDt = Math.max(0.001, (now - last) / 1000), dt = Math.min(0.1, realDt); last = now;

    // the scroll sets where the ring should be; the ring eases there (inertia) and keeps a slow drift of its own
    const target = progress * Math.PI * 2 * 0.8; // short section (175svh): less than one turn, so it never whips
    const prev = spin;
    spin += (target - spin) * (1 - Math.exp(-dt * (reduced ? 30 : 5.5)));
    if (!reduced) idle += dt * 0.16;
    spinVel = (spin - prev) / realDt; // real elapsed time, so a slow or busy device never fakes a fast spin
    const angle = spin + idle;

    // scroll choreography
    const p = progress;
    const open = smooth(0.5, 1, p);           // the ring widens near the end
    const name = smooth(0.06, 0.5, p);        // the giant name rises behind him (early: the section is short now)
    word.style.opacity = name.toFixed(3);
    word.style.transform = `translate(-50%, ${(-30 - name * 28).toFixed(2)}%) scale(${(0.92 + name * 0.08).toFixed(4)})`;
    const out = smooth(0, 0.22, p);
    copy.style.opacity = (1 - out).toFixed(3);
    copy.style.transform = `translateY(${(-out * 30).toFixed(1)}px)`;
    copy.style.pointerEvents = out > 0.9 ? "none" : "";
    for (const el of fades) el.style.opacity = (1 - out).toFixed(3);

    refresh(personTex); refresh(atlasTex);

    // geometry (CSS px)
    // phones: him and the ring sit higher, so the title and buttons at the bottom stay readable
    // phones: the group starts a little high (the title sits under it), then glides to the middle as the title fades
    const mid = small ? 0.41 + 0.09 * out : 0;
    const cx = W / 2, cy = H * (small ? mid : 0.52);
    const persp = Math.max(W, H) * 1.5;
    // phones: a narrow ring (fits inside the screen) that only opens a little, so no card is ever cut off
    const R = (small ? W * 0.3 : Math.min(W * 0.34, H * 0.66)) * (1 + open * (small ? 0.3 : 0.75));
    const RZ = R * 0.85;
    const cw = small ? Math.max(58, W * 0.165) : clamp(W * 0.082, 92, 176);
    const ch = cw * 16 / 9;
    const spread = H * (small ? 0.28 : 0.6); // phones: cards stay above the title and buttons

    // him: the colour + matte video, centred
    const ph = small ? Math.min(H * 0.52, W * 1.35) : H * 0.97;
    const pw = ph * 9 / 16, pS = 1 - open * 0.1;
    const px = cx, py = H * (small ? mid : 0.5);
    const phw = pw * pS / 2, phh = ph * pS / 2;
    quad(personData, 0, [[px - phw, py - phh], [px + phw, py - phh], [px + phw, py + phh], [px - phw, py + phh]], [0, 0, 1, 1], [0, 1, pw, ph]);

    // His face + headphones sit at 20-42 % down the cut-out (measured from the matte). Every card's orbit is
    // bent once, as part of its path: as it comes round to the front it glides over or under his face along a
    // smooth curve (like a tilted ring) and is back on its own height by the sides. Nothing reacts or jumps.
    const k0 = persp / (persp - RZ);                       // perspective scale right in front
    const faceT = (py - phh + ph * pS * 0.20 - cy) / k0;     // face top / bottom, in ring units
    const faceB = (py - phh + ph * pS * 0.42 - cy) / k0;
    const gap = (small ? 18 : 26) / k0, hh0 = ch / 2;
    // phones (narrow ring): keep the full bend while the card is in line with his face, ease it out beside him
    const s0 = Math.min(0.9, ((pw * pS * 0.17) / k0 + cw / 2 + 8 / k0) / R), s1 = Math.min(1, s0 + 0.65);
    if (!sidesSet) {                                       // which side each card passes on: fixed, never flips
      const faceMid = (faceT + faceB) / 2;
      for (const c of cards) c.over = c.h * spread + H * 0.04 < faceMid;
      sidesSet = true;
    }
    for (const c of cards) {
      const th = angle + c.phase;
      const s = Math.sin(th), co = Math.cos(th);
      const front = c.h * spread + H * 0.04;                 // its height when it is right in front of him
      const bend = c.over ? Math.min(0, faceT - gap - hh0 - front) : Math.max(0, faceB + gap + hh0 - front);
      c.x = s * R; c.z = co * RZ;
      const w = co <= 0 ? 0 : small ? 1 - smooth(s0, s1, Math.abs(s)) : Math.pow(co, 1.5);
      c.y = c.h * spread + co * H * 0.04 + bend * w;
      c.yaw = -s * 0.5 + c.tilt * 0.2;   // a little turn so the ring reads as 3D
      c.speed = Math.abs(spinVel + (reduced ? 0 : 0.16)) * R * Math.abs(co);
    }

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
      const blurPx = reduced ? 0 : Math.min(14, c.speed / 60 * 1.4);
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
    drawCards(back, N - back);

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
