/* Saugat — v51 (2026-12-14): the first page is an ASCII showreel (Content Architecture). One file, no libraries. Reel walls play from atlas videos (assets/atlas, tools/build_atlas.py). Text from content.js, videos from works.js. */
(function () {
  'use strict';
  var S = window.SITE || {}, W = (window.WORKS || []).slice();
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (txt !== undefined && txt !== null) { e.textContent = txt; } return e; };
  var mqPhone = matchMedia('(max-width: 760px)');
  var PHONE = mqPhone.matches, REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };

  /* the layout grid uses the real page width (scrollbars included or not) */
  function setVW() { root.style.setProperty('--vw', root.clientWidth + 'px'); }
  setVW();

  /* ---------------------------------------------------------------- text */
  function bind(attr, obj) {
    if (!obj) { return; }
    $$('[' + attr + ']').forEach(function (n) { var v = obj[n.getAttribute(attr)]; if (typeof v === 'string') { n.textContent = v.replace(/\n/g, ' '); } });
  }
  bind('data-site', S); bind('data-hero', S.hero); bind('data-cta', S.cta); bind('data-about', S.about); bind('data-services', S.services); bind('data-process', S.process);
  $$('.year').forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* ---------------------------------------------------------------- works */
  var info = S.workInfo || {}, bySlug = {};
  W.forEach(function (w) {
    var i = info[w.slug] || {};
    w.client = i.client || w.client || w.title; w.name = i.title || w.title;
    w.order = i.order !== undefined ? i.order : 999; bySlug[w.slug] = w;
  });
  W.sort(function (a, b) { return a.order - b.order; });
  var vert = W.filter(function (w) { return w.h > w.w; }), wide = W.filter(function (w) { return w.w > w.h; });
  function dur(s) { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + pad2(s % 60); }

  function video(w) {
    var v = el('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = 'none'; v.dataset.src = w.loop || w.src; if (w.poster) { v.dataset.poster = w.poster; }
    return v;
  }
  function wake(v) { if (v && !v.getAttribute('poster') && v.dataset.poster) { v.poster = v.dataset.poster; } }
  /* v57: play() reports a refused play (iPhone Low Power Mode, data saver) through v._blocked, so nothing waits for a reel that will never move */
  function play(v) { if (!v) { return; } wake(v); if (!v.getAttribute('src') && v.dataset.src) { v.src = v.dataset.src; } var p = v.play(); if (p && p.then) { p.then(function () { v._blocked = false; }, function (er) { if (er && er.name === 'NotAllowedError') { v._blocked = true; if (v._onBlock) { v._onBlock(); } } }); } }
  function pause(v) { if (v && !v.paused) { v.pause(); } }
  function img(src, cls) { var i = el('img', cls); i.src = src; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; return i; }

  /* ---------------------------------------------------------------- lightbox */
  var lb = $('.lightbox');
  function openLB(w) {
    var m = $('.lightbox__media', lb); m.innerHTML = '';
    var v = el('video'); v.src = w.src; v.controls = true; v.autoplay = true; v.playsInline = true; v.setAttribute('playsinline', ''); if (w.poster) { v.poster = w.poster; }
    m.appendChild(v); $('.lightbox__cap', lb).textContent = w.client + ' — ' + w.name;
    lb.hidden = false; root.style.overflow = 'hidden';
    var p = v.play(); if (p && p.catch) { p.catch(function () {}); }
  }
  function closeLB() { lb.hidden = true; $('.lightbox__media', lb).innerHTML = ''; root.style.overflow = ''; }
  $('.lightbox__x').addEventListener('click', closeLB);
  lb.addEventListener('click', function (e) { if (e.target === lb) { closeLB(); } });

  /* ---------------------------------------------------------------- menu */
  var menu = $('.menu');
  function setMenu(open) { if (open) { fillMenu(); } menu.classList.toggle('open', open); menu.setAttribute('aria-hidden', open ? 'false' : 'true'); $$('.js-menu').forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); }); }
  $$('.js-menu').forEach(function (b) { b.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); }); });
  $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); if (!lb.hidden) { closeLB(); } } });
  var mtrack = $('.menu__track');
  var mFilled = false;
  function fillMenu() { if (mFilled) { return; } mFilled = true; [0, 1].forEach(function () { vert.slice(0, 8).forEach(function (w) { mtrack.appendChild(img(w.poster)); }); }); }

  var links = [];
  if (S.email) { links.push(['Email', 'mailto:' + S.email]); }
  if (S.whatsapp) { links.push(['WhatsApp', 'https://wa.me/' + S.whatsapp]); }
  if (S.instagram) { links.push(['Instagram', S.instagram]); }
  if (S.linkedin) { links.push(['LinkedIn', S.linkedin]); }
  [$('.menu__foot'), $('.card__links')].forEach(function (box) {
    links.forEach(function (l) { var a = el('a', null, l[0]); a.href = l[1]; if (!/^mailto/.test(l[1])) { a.target = '_blank'; a.rel = 'noopener'; } box.appendChild(a); });
  });

  /* ---------------------------------------------------------------- 1 hero */
  var hero = $('.hero');
  var heroWorks = (S.heroVideos || []).map(function (s) { return bySlug[s]; }).filter(function (w) { return w && w.h > w.w; }).slice(0, 3);
  vert.forEach(function (w) { if (heroWorks.length < 3 && heroWorks.indexOf(w) < 0) { heroWorks.push(w); } });
  var stats = S.stats || [];
  var statLine = stats.map(function (s) { return s.value + (s.plus ? '+' : '') + ' ' + s.label; }).join(' · ');
  var NOTES = [
    [(S.role || 'Video editor & motion designer') + ' from ' + (S.location || 'Nepal') + '. ' + ((S.hero && S.hero.text) || ''), statLine],
    ['Hooks in the first second, pacing that never drops, captions that land on the beat. Cut for retention, not just for looks.', 'Reels · TikTok · Shorts · brand ads'],
    ['Motion graphics, colour and sound, all in one place. You send the footage, I send back something ready to post.', (S.tools || []).slice(0, 2).join(' · ')]
  ];
  var screen = $('.phone__screen'), dots = $('.phone__steps'), heroVids = [];
  var PC = S.phoneClips || {};
  heroWorks.forEach(function (w, i) { var c = PC[w.slug], v = video(c ? { loop: c.src, poster: c.poster } : w); if (i === 0) { v.classList.add('on'); } screen.appendChild(v); heroVids.push(v); dots.appendChild(el('i', i === 0 ? 'on' : '')); });
  var noteL = $('.note--l p'), noteR = $('.note--r p'), idxL = $('.note--l .idx'), idxR = $('.note--r .idx');
  var typeTimer = null;
  function typeInto(node, text) {
    var i = 0, n = text.length, step = Math.max(1, Math.round(n / 28)), cur = el('span', 'cur');
    (function tick() { i = Math.min(n, i + step); node.textContent = text.slice(0, i); node.appendChild(cur); if (i < n) { typeTimer = setTimeout(tick, 16); } })();
  }
  var heroStep = -1, heroOn = false;
  function setStep(k) {
    if (k === heroStep) { return; }
    if (heroStep >= 0 && heroOn) { var hw = heroWorks[k], hc = PC[hw.slug]; asciiReveal(screen, (hc && hc.poster) || hw.poster, { dur: 560, cols: PHONE ? 22 : 26, over: true }); }
    var prev = heroVids[heroStep]; heroStep = k;
    var nv = heroVids[k];
    function swap() {
      heroVids.forEach(function (v, i) { v.classList.toggle('on', i === k); v.classList.toggle('was', v === prev && i !== k); if (i !== k && v !== prev) { pause(v); } });
      if (heroOn && heroStep === k) { play(nv); }
      if (prev && prev !== nv) { setTimeout(function () { prev.classList.remove('was'); if (heroStep !== heroVids.indexOf(prev)) { pause(prev); } }, 750); }
    }
    if (heroOn) { play(nv); }
    if (!prev || nv.readyState >= 2 || !heroOn) { swap(); } else { var once = function () { nv.removeEventListener('loadeddata', once); if (heroStep === k) { swap(); } }; nv.addEventListener('loadeddata', once); setTimeout(once, 900); }
    var nx = heroVids[(k + 1) % heroVids.length];   /* the next reel loads now, so its first frame is ready when it is its turn */
    if (heroOn && nx && !nx.getAttribute('src') && nx.dataset.src) { wake(nx); nx.preload = 'auto'; nx.src = nx.dataset.src; nx.load(); }
    $$('i', dots).forEach(function (d, i) { d.classList.toggle('on', i === k); });
    clearTimeout(typeTimer); idxL.textContent = '/0' + (k + 1); idxR.textContent = '0' + (k + 1);
    typeInto(noteL, NOTES[k][0]); noteR.textContent = NOTES[k][1];
  }
  /* the contact wordmark is fitted to the card's inner width */
  function fit(node, target) { node.style.fontSize = '100px'; var rg = document.createRange(); rg.selectNodeContents(node); var w = rg.getBoundingClientRect().width || 1; node.style.fontSize = (100 * target / w).toFixed(2) + 'px'; }
  function fitAll() {
    var pad = parseFloat(getComputedStyle($('.contact')).paddingLeft) || 0, inner = root.clientWidth - 2 * pad;
    var gpad = parseFloat(getComputedStyle(root).getPropertyValue('--pad')) || 0; if (/vw/.test(getComputedStyle(root).getPropertyValue('--pad'))) { gpad = gpad * root.clientWidth / 100; }
    fit($('.card__word'), inner - (mqPhone.matches ? 32 : 48));
  }
  function fitReady() { fitAll(); root.classList.add('fitted'); }

  /* ---------------------------------------------------------------- 2 film */
  var film = $('.film'), fw = bySlug[S.featured] || wide[0], fVid = null;
  if (fw) {
    fVid = $('.film__player video'); fVid.dataset.src = fw.loop || fw.src; if (fw.poster) { fVid.dataset.poster = fw.poster; }
    $('.film__client').textContent = 'Featured · ' + fw.client; $('.film__name').textContent = fw.name;
    $('.film__player').addEventListener('click', function () { openLB(fw); });
  } else { $('.film__box').hidden = true; }

  /* ---------------------------------------------------------------- atlas videos: every reel of a section in ONE video */
  var A = window.ATLAS || null;
  function atlasVideo(src) {
    var v = el('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = 'auto'; v.crossOrigin = 'anonymous'; v.src = src; return v;
  }
  /* calls fn whenever the video shows a new frame (falls back to every animation frame) */
  function onFrames(v, fn) {
    if (v.requestVideoFrameCallback) { (function loop() { v.requestVideoFrameCallback(function () { fn(); loop(); }); })(); return true; }
    return false;
  }

  /* ---------------------------------------------------------------- 1 opening (Content Architecture): the showreel as live characters.
     v52 (2026-12-17): same look as before, but drawn by the GPU in one pass (the old 2D canvas drew up to 41k glyphs one by one,
     ~46 ms a frame at the finest size, so the end of the transition stuttered). The glyphs read a tiny copy of the reel
     (opening-*-ascii.mp4, 0.1 MB) and the sharp reel loads only when it is about to be needed. At the end of the hold the
     video shrinks into a rounded card while black turns to paper, so the page hands over to the next section without a hard edge. */
  var oExit = -1, opening = $('.opening'), oStick = $('.opening__stick'), oVid = $('.opening__vid'), oCv = $('.opening__asc');
  var RAMP = ' .:-=+*#%@', oT = 0, oC = 0, oLast = 0, oPrev = 0, oOn = true, oRaf = 0, settle = 0, oJit = [], oRes = $('.opening__res b');
  for (var oj = 0; oj < 400; oj++) { oJit.push(Math.random() * .18); }   /* ragged settle edge, one offset per row (2D fallback) */
  oVid.dataset.src = PHONE ? 'assets/hero/opening-tall.mp4?v=52' : 'assets/hero/opening-wide.mp4?v=52';
  oVid.poster = PHONE ? 'assets/hero/opening-tall.jpg?v=52' : 'assets/hero/opening-wide.jpg?v=52';
  var oAsc = el('video'); oAsc.muted = true; oAsc.loop = true; oAsc.playsInline = true; oAsc.setAttribute('playsinline', ''); oAsc.setAttribute('muted', ''); oAsc.preload = 'auto';
  oAsc.src = PHONE ? 'assets/hero/opening-tall-ascii.mp4?v=55' : 'assets/hero/opening-wide-ascii.mp4?v=55';
  var oPost = new Image(); oPost.decoding = 'async'; oPost.src = oVid.poster;   /* if the glyph reel can't load or play, the glyphs read the still */
  var sharpAsked = false;
  function wantSharp() {
    if (sharpAsked) { return; } sharpAsked = true;
    oVid.addEventListener('loadeddata', function () { try { if (oAsc.readyState >= 1) { oVid.currentTime = oAsc.currentTime % (oVid.duration || 10); } } catch (eT) {} }, { once: true });
    if (oOn) { play(oVid); } else { oVid.preload = 'auto'; oVid.src = oVid.dataset.src; }
  }
  oAsc.addEventListener('error', function () { oAsc = oVid; wantSharp(); });   /* no tiny copy: read the sharp reel instead */
  /* v56 (2026-12-18): load queue, so nothing waits for its own moment: tiny glyph reel → sharp reel → first phone reel.
     (v55 asked for the sharp reel 2.5 s after the intro and the phone reel only when the phone arrived: on a slow line
     both showed a frozen still right after the hand-off.) */
  oAsc.addEventListener('canplaythrough', function () { setTimeout(wantSharp, 250); }, { once: true });
  var phonePre = false;
  function preloadPhone() {
    if (phonePre) { return; } phonePre = true;
    var v0 = heroVids[0]; if (v0 && !v0.getAttribute('src') && v0.dataset.src) { wake(v0); v0.preload = 'auto'; v0.src = v0.dataset.src; v0.load(); }
  }
  oVid.addEventListener('canplaythrough', preloadPhone, { once: true });
  setTimeout(preloadPhone, 6000);
  /* the characters hand over to the sharp reel only once it is really playing (a still poster never shows in between) */
  var oReady = 0, oMix = 0;
  function oKick() { if (!oRaf && oOn) { oRaf = requestAnimationFrame(oFrame); } }
  function oLive() { return (oVid.readyState >= 3 && !oVid.paused) || !!oVid._blocked; }   /* playing, or play refused: then its still (poster / first frame) takes over */
  function oCheck() { var r = oLive() ? 1 : 0; if (r !== oReady) { oReady = r; oKick(); } }
  oVid._onBlock = oCheck;
  ['playing', 'canplaythrough', 'progress'].forEach(function (ev) { oVid.addEventListener(ev, oCheck); });
  oVid.addEventListener('waiting', function () { oReady = 0; oKick(); });   /* a stall mid-play: back to the moving characters until it can play on */
  var oDpr = Math.min(PHONE ? 1.5 : 2, devicePixelRatio || 1);
  var oGL = null, oG = null, oOff = document.createElement('canvas'), oOG = null;
  try { oGL = oCv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false }); } catch (eG) { oGL = null; }
  if (oGL) {
    oOG = oOff.getContext('2d');
    var ogSh = function (type, src) { var s = oGL.createShader(type); oGL.shaderSource(s, src); oGL.compileShader(s); if (!oGL.getShaderParameter(s, oGL.COMPILE_STATUS)) { throw new Error(oGL.getShaderInfoLog(s)); } return s; };
    try {
      var oPr = oGL.createProgram();
      oGL.attachShader(oPr, ogSh(oGL.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }'));
      oGL.attachShader(oPr, ogSh(oGL.FRAGMENT_SHADER, [
        '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
        'uniform sampler2D uLum, uGlyph; uniform vec2 uGrid, uCell, uTile, uView; uniform float uTint, uM, uSettle, uSeed, uHave;',
        'float h(vec2 q){ q = fract(q * vec2(.1031, .1030)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x); }',
        'void main(){',
        '  vec2 px = vec2(gl_FragCoord.x, uView.y - gl_FragCoord.y);',
        '  vec2 c = floor(px / uCell);',
        '  if (c.x >= uGrid.x || c.y >= uGrid.y) { gl_FragColor = vec4(0., 0., 0., 1.); return; }',
        '  vec2 loc = (px - c * uCell) / uCell; float gi; vec3 col;',
        '  float jit = h(vec2(c.y, 17.3)) * .18;',
        '  if (uHave < .5 || c.x / uGrid.x > uSettle * 1.2 - jit) {',
        '    vec2 s = c + uSeed;',
        '    if (h(s) < .55) { gl_FragColor = vec4(0., 0., 0., 1.); return; }',
        '    gi = 1. + floor(h(s + 41.7) * 9.);',
        '    col = h(s + 93.1) < .08 ? vec3(0., 0., .7686) : vec3(.2353, .2353, .251);',
        '  } else {',
        '    vec3 v = texture2D(uLum, (c + .5) / uGrid).rgb;',
        '    float L = dot(v, vec3(.3, .59, .11));',
        '    gi = min(9., floor(L * 11.5));',
        '    if (gi <= 0.) { gl_FragColor = vec4(0., 0., 0., 1.); return; }',
        '    col = vec3(uM + v.r * 255. * uTint, uM + v.g * 255. * uTint, uM * .98 + v.b * 255. * uTint) / 255.;',
        '  }',
        '  float a = texture2D(uGlyph, vec2((gi + loc.x * uTile.x) / 10., loc.y * uTile.y)).a;',
        '  gl_FragColor = vec4(col * a, 1.);',
        '}'].join('\n')));
      oGL.linkProgram(oPr);
      if (!oGL.getProgramParameter(oPr, oGL.LINK_STATUS)) { throw new Error(oGL.getProgramInfoLog(oPr)); }
      oGL.useProgram(oPr);
      var oBuf = oGL.createBuffer(); oGL.bindBuffer(oGL.ARRAY_BUFFER, oBuf);
      oGL.bufferData(oGL.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), oGL.STATIC_DRAW);
      var oPa = oGL.getAttribLocation(oPr, 'p'); oGL.enableVertexAttribArray(oPa); oGL.vertexAttribPointer(oPa, 2, oGL.FLOAT, false, 0, 0);
      var oU = {}; ['uLum', 'uGlyph', 'uGrid', 'uCell', 'uTile', 'uView', 'uTint', 'uM', 'uSettle', 'uSeed', 'uHave'].forEach(function (k) { oU[k] = oGL.getUniformLocation(oPr, k); });
      var oTex = function (unit, filter) { var t = oGL.createTexture(); oGL.activeTexture(oGL.TEXTURE0 + unit); oGL.bindTexture(oGL.TEXTURE_2D, t);
        oGL.texParameteri(oGL.TEXTURE_2D, oGL.TEXTURE_MIN_FILTER, filter); oGL.texParameteri(oGL.TEXTURE_2D, oGL.TEXTURE_MAG_FILTER, filter);
        oGL.texParameteri(oGL.TEXTURE_2D, oGL.TEXTURE_WRAP_S, oGL.CLAMP_TO_EDGE); oGL.texParameteri(oGL.TEXTURE_2D, oGL.TEXTURE_WRAP_T, oGL.CLAMP_TO_EDGE); return t; };
      var oLumT = oTex(0, oGL.NEAREST), oGlyT = oTex(1, oGL.LINEAR);
      oGL.uniform1i(oU.uLum, 0); oGL.uniform1i(oU.uGlyph, 1);
      oGL.pixelStorei(oGL.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    } catch (eP) { oGL = null; }
  }
  /* no shader, or the GPU drops the context (iPhones do this after the app sleeps): a fresh canvas with the 2D drawing */
  function oTo2D() {
    var n = oCv.cloneNode(false); if (oCv.parentNode) { oCv.parentNode.replaceChild(n, oCv); } oCv = n; oGL = null;
    oG = oCv.getContext('2d'); oOG = oOff.getContext('2d', { willReadFrequently: true });
    oSize();
  }
  if (!oGL) { oTo2D(); }
  else { oCv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); oTo2D(); oKick(); }); }
  var oAtlasCell = 0, oAtlas = document.createElement('canvas');
  function oGlyphs(cell) {   /* the 10 ramp characters, drawn once per cell size, exactly as the 2D version drew them */
    var cw = cell * oDpr, ch = cell * 1.25 * oDpr, tw = Math.ceil(cw), th = Math.ceil(ch), g = oAtlas.getContext('2d');
    oAtlas.width = tw * 10; oAtlas.height = th; g.clearRect(0, 0, oAtlas.width, th);
    g.font = '500 ' + (cell * 1.12 * oDpr).toFixed(1) + 'px "JetBrains Mono", ui-monospace, monospace'; g.textBaseline = 'top'; g.fillStyle = '#fff';
    for (var i = 1; i < 10; i++) { g.save(); g.beginPath(); g.rect(i * tw, 0, tw, th); g.clip(); g.fillText(RAMP[i], i * tw, 0); g.restore(); }
    oGL.activeTexture(oGL.TEXTURE1); oGL.texImage2D(oGL.TEXTURE_2D, 0, oGL.RGBA, oGL.RGBA, oGL.UNSIGNED_BYTE, oAtlas);
    oGL.uniform2f(oU.uTile, cw / tw, ch / th); oAtlasCell = cell;
  }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { oAtlasCell = 0; oLast = 0; }); }
  function oSize() { oCv.width = Math.round(innerWidth * oDpr); oCv.height = Math.round(oStick.clientHeight * oDpr); if (oGL) { oGL.viewport(0, 0, oCv.width, oCv.height); } oLast = 0; }
  oSize(); addEventListener('resize', oSize);
  function oFrame(now) {
    oRaf = 0; if (!oOn) { oPrev = 0; return; }
    var dt = oPrev ? Math.min(100, now - oPrev) : 16.7; oPrev = now;
    oC += (oT - oC) * (1 - Math.pow(.9, dt / 16.67)); if (Math.abs(oT - oC) < .0005) { oC = oT; }   /* the same ease as before (.1 a frame at 60 Hz), on any screen rate */
    var raw = clamp((oC - .4) / .45, 0, 1);   /* the earlier (v51 live) transition, his pick 2026-12-14 */
    if (!oReady && oLive()) { oReady = 1; }
    oMix = oReady ? Math.min(1, oMix + dt / 420) : Math.max(0, oMix - dt / 420);   /* the sharp reel eases in (or out, if it stalls) over ~0.4 s */
    var res = raw * oMix;
    if (!(oC === oT && res >= 1)) { oRaf = requestAnimationFrame(oFrame); } else { oPrev = 0; }   /* sleeps only once the video is fully in and the scroll is still */
    oStick.style.setProperty('--op', oC.toFixed(4)); oStick.style.setProperty('--vid', (res * res).toFixed(4));
    if (raw > 0 || oC > .2) { wantSharp(); }
    if (oVid.paused && !oVid._blocked && sharpAsked && oOn && raw > 0) { play(oVid); }
    if (res >= 1) { if (oAsc !== oVid) { pause(oAsc); } return; }
    if (oAsc.paused && !oAsc._blocked) { play(oAsc); }
    if (now - oLast < 45) { return; } oLast = now;
    var W = innerWidth, H = oStick.clientHeight, cell = Math.max(5, Math.round((PHONE ? 9 : 11) - oC * 6));
    if (oRes) { oRes.textContent = pad2(cell); }
    var cols = Math.ceil(W / cell), rows = Math.ceil(H / (cell * 1.25)), d = null, oSrc = oAsc.readyState >= 2 ? oAsc : (oPost.complete && oPost.naturalWidth ? oPost : null), have = !!oSrc && settle > 0;
    if (have) {
      oOff.width = cols; oOff.height = rows;
      var vw = oSrc.videoWidth || oSrc.naturalWidth, vhh = oSrc.videoHeight || oSrc.naturalHeight, sr = cols / (rows * 1.25), sw = vw, sh = vhh, sx = 0, sy = 0;
      if (vw / vhh > sr) { sw = sh * sr; sx = (vw - sw) / 2; } else { sh = sw / sr; sy = (vhh - sh) / 2; }
      oOG.drawImage(oSrc, sx, sy, sw, sh, 0, 0, cols, rows);
      if (!oGL) { d = oOG.getImageData(0, 0, cols, rows).data; }
    }
    var tint = Math.min(1, oC * 1.6), m = 205 * (1 - tint);
    if (oGL) {
      if (oAtlasCell !== cell) { oGlyphs(cell); }
      if (have) { oGL.activeTexture(oGL.TEXTURE0); oGL.texImage2D(oGL.TEXTURE_2D, 0, oGL.RGBA, oGL.RGBA, oGL.UNSIGNED_BYTE, oOff); }
      oGL.uniform2f(oU.uGrid, cols, rows); oGL.uniform2f(oU.uCell, cell * oDpr, cell * 1.25 * oDpr); oGL.uniform2f(oU.uView, oCv.width, oCv.height);
      oGL.uniform1f(oU.uTint, tint); oGL.uniform1f(oU.uM, m); oGL.uniform1f(oU.uSettle, settle); oGL.uniform1f(oU.uSeed, REDUCE ? 3 : Math.random() * 97);
      oGL.uniform1f(oU.uHave, have ? 1 : 0);
      oGL.drawArrays(oGL.TRIANGLE_STRIP, 0, 4);
      return;
    }
    var cw = cell * oDpr, ch = cell * 1.25 * oDpr;   /* 2D fallback: the original drawing, unchanged */
    oG.fillStyle = '#000'; oG.fillRect(0, 0, oCv.width, oCv.height);
    oG.font = '500 ' + (cell * 1.12 * oDpr).toFixed(1) + 'px "JetBrains Mono", ui-monospace, monospace'; oG.textBaseline = 'top';
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < cols; x++) {
        if (!d || x / cols > settle * 1.2 - oJit[y % 400]) {            /* not settled yet: flickering static */
          if (Math.random() < .55) { continue; }
          oG.fillStyle = Math.random() < .08 ? '#0000c4' : '#3c3c40'; oG.fillText(RAMP[1 + ((Math.random() * 9) | 0)], x * cw, y * ch); continue;
        }
        var i = (y * cols + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2], L = (r * .3 + g * .59 + b * .11) / 255;
        var k = Math.min(RAMP.length - 1, Math.floor(L * 1.15 * RAMP.length)); if (k <= 0) { continue; }
        oG.fillStyle = 'rgb(' + ((m + r * tint) | 0) + ',' + ((m + g * tint) | 0) + ',' + ((m * .98 + b * tint) | 0) + ')';
        oG.fillText(RAMP[k], x * cw, y * ch);
      }
    }
  }
  function oStart() { if (!oRaf && oOn) { oRaf = requestAnimationFrame(oFrame); } if (oOn) { play(oAsc); if (sharpAsked) { play(oVid); } } }

  /* ---------------------------------------------------------------- 4 selected work: wall of reels, all playing, lens in WebGL */
  var mosaicSec = $('.mosaic'), mosaic = $('.mosaic__grid');
  var mMeta = A && (PHONE ? A.mosaicSm : A.mosaic);
  var mSlugs = mMeta ? mMeta.slugs : vert.slice(0, PHONE ? 8 : 12).map(function (w) { return w.slug; });
  var BLOCK = [[[1, 3, 0, 6], [4, 2, 0, 3], [4, 2, 3, 3], [6, 3, 0, 6]], [[1, 3, 0, 6], [4, 3, 0, 6], [7, 2, 0, 3], [7, 2, 3, 3]]];
  var tiles = [], glOn = false;
  $('.mosaic__count').textContent = W.length + ' films and reels · all playing · click any to watch with sound';
  mSlugs.forEach(function (slug, i) {
    var w = bySlug[slug]; if (!w) { return; }
    var b = el('button', 'tile'); b.type = 'button'; b.setAttribute('aria-label', 'Watch ' + w.client + ', ' + w.name + ' with sound');
    var m = el('div', 'tile__media'); var v = video(w); m.appendChild(v); b.appendChild(m);
    b.appendChild(el('span', 'idx idx--blue tile__tag', w.client));
    b.appendChild(el('span', 'idx idx--paper tile__no', pad2(i + 1)));
    var cap = el('span', 'tile__cap'); cap.appendChild(el('b', null, w.name)); cap.appendChild(el('span', 'mono', dur(w.duration))); b.appendChild(cap);
    var t = { b: b, m: m, v: v, w: w, cell: i, hov: 0, over: false };
    b.addEventListener('mouseenter', function () { t.over = true; if (!glOn && !PHONE) { b.classList.add('play'); play(v); } });
    b.addEventListener('mouseleave', function () { t.over = false; if (!glOn && !PHONE) { b.classList.remove('play'); pause(v); } });
    b.addEventListener('click', function () { openLB(w); });
    tiles.push(t); mosaic.appendChild(b);
  });
  function placeTiles() {
    var ph = mqPhone.matches;
    tiles.forEach(function (t, i) {
      var b = t.b;
      if (ph) { b.style.gridColumn = (i % 2 ? 3 : 1) + ' / span 2'; b.style.gridRow = (Math.floor(i / 2) * 6 + (i % 2 ? 4 : 1)) + ' / span 6'; }
      else { var q = BLOCK[Math.floor(i / 4) % 2][i % 4], r0 = Math.floor(i / 4) * 6 + 1; b.style.gridColumn = q[0] + ' / span ' + q[1]; b.style.gridRow = (r0 + q[2]) + ' / span ' + q[3]; }
    });
  }
  placeTiles();
  /* fallback (no WebGL): the old way, phones play the two most visible reels */
  var fallbackIO = null;
  var covered = false;
  function coverTiles() { if (covered) { return; } covered = true; tiles.forEach(function (t) { t.m.insertBefore(img(t.w.poster), t.v); }); }
  coverTiles();   /* v57: the posters are always underneath, so a slow line or a lost GPU never shows empty boxes */
  function startFallback() {
    coverTiles();
    if (!PHONE || fallbackIO || !('IntersectionObserver' in window)) { return; }
    var playing = [];
    fallbackIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var t = e.target._t;
        if (e.intersectionRatio > .65) { if (playing.indexOf(t) < 0) { playing.push(t); } t.b.classList.add('play'); play(t.v); }
        else { var k = playing.indexOf(t); if (k >= 0) { playing.splice(k, 1); } t.b.classList.remove('play'); pause(t.v); }
      });
      while (playing.length > 2) { var o = playing.shift(); o.b.classList.remove('play'); pause(o.v); }
    }, { threshold: [0, .65] });
    tiles.forEach(function (t) { t.b._t = t; fallbackIO.observe(t.b); });
  }

  var LENS = (function () {
    var cv = $('.lens'), gl = null;
    if (!mMeta || REDUCE) { return null; }
    try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); } catch (e) { gl = null; }
    if (!gl) { return null; }
    var VS = [
      'attribute vec2 aUV;',
      'uniform vec4 uRect; uniform vec2 uView; uniform vec2 uCenter; uniform float uK; uniform float uBend; uniform float uHover;',
      'varying vec2 vUV;',
      'void main(){',
      '  vec2 p = uRect.xy + aUV * uRect.zw;',
      '  vec2 c = uRect.xy + uRect.zw * .5; p = c + (p - c) * (1. + .03 * uHover);',
      '  float R = length(uView) * .5;',
      '  vec2 d = (p - uCenter) / R;',
      '  float r2 = dot(d, d);',
      '  d *= 1. - uK * r2;',                                   /* barrel lens: the further from the centre, the more it bends */
      '  d.y += uBend * (1. - d.x * d.x * .35);',             /* rows bow in the scroll direction */
      '  p = uCenter + d * R;',
      '  gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.);',
      '  vUV = aUV;',
      '}'].join('\n');
    var FS = [
      'precision mediump float;',
      'uniform sampler2D uTex; uniform vec4 uCell; uniform vec2 uSize; uniform float uRGB; uniform float uLift;',
      'varying vec2 vUV;',
      'void main(){',
      '  vec2 uv = uCell.xy + vUV * uCell.zw;',
      '  float s = uRGB * uCell.z;',
      '  vec3 col = vec3(texture2D(uTex, uv + vec2(s, 0.)).r, texture2D(uTex, uv).g, texture2D(uTex, uv - vec2(s, 0.)).b);',
      '  col *= .92 + .08 * uLift;',
      '  vec2 q = abs(vUV - .5) * uSize - (uSize * .5 - vec2(7.));',
      '  float dd = length(max(q, 0.)) - 7.;',
      '  float a = clamp(.5 - dd, 0., 1.);',
      '  gl_FragColor = vec4(col * a, a);',
      '}'].join('\n');
    function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(o)); } return o; }
    var pr = gl.createProgram();
    try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); } catch (e) { return null; }
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (window.console) { console.warn('lens', gl.getProgramInfoLog(pr)); } return null; }
    gl.useProgram(pr);
    /* one subdivided quad, reused for every tile, so its edges can curve */
    var N = 24, verts = [];
    for (var yy = 0; yy < N; yy++) { for (var xx = 0; xx < N; xx++) {
      var u0 = xx / N, v0 = yy / N, u1 = (xx + 1) / N, v1 = (yy + 1) / N;
      verts.push(u0, v0, u1, v0, u0, v1, u1, v0, u1, v1, u0, v1);
    } }
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    var aUV = gl.getAttribLocation(pr, 'aUV'); gl.enableVertexAttribArray(aUV); gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uRect', 'uView', 'uCenter', 'uK', 'uBend', 'uHover', 'uLift', 'uTex', 'uCell', 'uSize', 'uRGB'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(U.uTex, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var vid = null, src = null, srcW = 1, srcH = 1, fresh = false, ready = false, hasRVFC = false, drawn = false, lastCb = 0, lost = false;
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; on = false; ready = false; glOn = false; document.body.classList.remove('gl'); if (vid) { pause(vid); } startFallback(); });
    var still = new Image(); still.decoding = 'async';
    still.onload = function () { if (!lost && (src !== vid || !vid)) { src = still; srcW = still.naturalWidth; srcH = still.naturalHeight; ready = true; fresh = true; document.body.classList.add('gl'); glOn = true; } };
    function prime() {
      if (vid) { return; }
      if (mMeta.poster) { still.src = mMeta.poster; }
      vid = atlasVideo(mMeta.file); hasRVFC = onFrames(vid, function () { fresh = true; lastCb = performance.now(); });
      vid.addEventListener('loadeddata', function () { if (lost) { return; } src = vid; srcW = vid.videoWidth; srcH = vid.videoHeight; ready = true; fresh = true; document.body.classList.add('gl'); glOn = true; });
      vid.addEventListener('error', function () { if (!ready) { startFallback(); } });
    }
    var vel = 0, lastY = scrollY, k = .045, on = false, raf = 0, W0 = 0, H0 = 0;
    function frame() {
      raf = 0; if (!on) { return; }
      var dpr = Math.min(2, devicePixelRatio || 1), cw = cv.clientWidth, chh = cv.clientHeight;
      if (cw !== W0 || chh !== H0) { W0 = cw; H0 = chh; cv.width = Math.round(cw * dpr); cv.height = Math.round(chh * dpr); drawn = false; }
      var dy = scrollY - lastY; lastY = scrollY; vel += (dy - vel) * .18;
      var av = Math.min(Math.abs(vel), 70) / 70, kt = .045 + av * .13; k += (kt - k) * .1;
      mosaicSec.classList.toggle('fast', Math.abs(vel) > 14);
      /* nothing moved and no new video frame: keep the last picture, skip the work */
      var hovering = tiles.some(function (t) { return Math.abs((t.over ? 1 : 0) - t.hov) > .003; });
      var live = src === vid && (!hasRVFC || (!vid.paused && performance.now() - lastCb > 150));   /* frame callbacks stalled (Safari): read the video anyway */
      if (drawn && !fresh && !live && !hovering && Math.abs(dy) < .5 && Math.abs(vel) < .05 && Math.abs(kt - k) < .0005) { raf = requestAnimationFrame(frame); return; }
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (ready) {
        drawn = true;
        if (fresh || live) { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); fresh = false; }
        var cr = cv.getBoundingClientRect();
        gl.uniform2f(U.uView, cw, chh);
        gl.uniform2f(U.uCenter, innerWidth / 2 - cr.left, innerHeight / 2 - cr.top);
        gl.uniform1f(U.uK, k);
        gl.uniform1f(U.uBend, Math.max(-.045, Math.min(.045, -vel * .0009)));
        gl.uniform1f(U.uRGB, Math.min(.006, Math.abs(vel) * .00015));
        var cols = mMeta.cols, rows = mMeta.rows, tw = srcW / cols, th = srcH / rows, cellA = tw / th;
        tiles.forEach(function (t) {
          var r = t.m.getBoundingClientRect(); var x = r.left - cr.left, y = r.top - cr.top;
          if (y > chh + 80 || y + r.height < -80) { return; }
          t.hov += ((t.over ? 1 : 0) - t.hov) * .15;
          var u0 = (t.cell % cols) / cols, v0 = Math.floor(t.cell / cols) / rows, du = 1 / cols, dv = 1 / rows, ra = r.width / r.height;
          if (ra > cellA) { var ndv = dv * cellA / ra; v0 += (dv - ndv) / 2; dv = ndv; } else { var ndu = du * ra / cellA; u0 += (du - ndu) / 2; du = ndu; }
          var hu = .5 / srcW, hv = .5 / srcH;
          gl.uniform4f(U.uRect, x, y, r.width, r.height);
          gl.uniform4f(U.uCell, u0 + hu, v0 + hv, du - 2 * hu, dv - 2 * hv);
          gl.uniform2f(U.uSize, r.width, r.height);
          gl.uniform1f(U.uHover, t.hov); gl.uniform1f(U.uLift, t.hov);
          gl.drawArrays(gl.TRIANGLES, 0, N * N * 6);
        });
      }
      raf = requestAnimationFrame(frame);
    }
    return {
      prime: prime,
      start: function () { if (lost) { return; } prime(); on = true; drawn = false; lastY = scrollY; if (vid.paused) { play(vid); } if (!raf) { raf = requestAnimationFrame(frame); } },
      stop: function () { on = false; if (vid) { pause(vid); } }
    };
  })();
  if (!LENS) { startFallback(); }

  /* ---------------------------------------------------------------- 4 stats + logos */
  stats.forEach(function (s) {
    var d = el('div', 'stat'); d.setAttribute('data-r', '');
    var b = el('b'), n = el('span', 'count', '0'); n.dataset.to = s.value; b.appendChild(n); if (s.plus) { b.appendChild(el('sup', null, '+')); }
    d.appendChild(b); d.appendChild(el('span', 'mono', s.label)); $('.stats').appendChild(d);
  });
  /* ---------------------------------------------------------------- long-form: the wide film opens out of a slit as it arrives */
  var long = $('.long'), LF = S.longForm || {}, lw = bySlug[LF.slug] || wide.filter(function (w) { return w.slug !== S.featured; })[0], lVid = null;
  if (lw) {
    lVid = $('.long__player video'); lVid.dataset.src = LF.clip || lw.loop || lw.src; lVid.dataset.poster = LF.poster || lw.poster || '';
    $('.long__client').textContent = lw.client; $('.long__name').textContent = lw.name; $('.long__dur').textContent = 'Film · ' + dur(lw.duration);
    $('.long__side').textContent = PHONE ? 'Tap to watch the full film with sound' : 'Click to watch the full film with sound';
    $('.long__player').setAttribute('aria-label', 'Watch ' + lw.client + ', ' + lw.name + ' with sound');
    $('.long__player').addEventListener('click', function () { openLB(lw); });
  } else { long.hidden = true; }

  /* ---------------------------------------------------------------- brands: a slow drum of names (turns by itself, scrolling nudges it) */
  var drum = $('.drum'), drumIn = $('.drum__in'), dItems = [], drumOn = false, drumA = 0, drumV = 0, drumRaf = 0, drumT = 0, drumSY = 0, DR = null;
  (S.clients || []).forEach(function (n) { dItems.push(drumIn.appendChild(el('span', 'drum__it', n))); });
  $('.brands__count').textContent = pad2(dItems.length) + ' brands · reels, ads and films';
  function drumSize() {
    var fs = parseFloat(getComputedStyle(drumIn).fontSize) || 60, step = Math.PI * 2 / Math.max(3, dItems.length);
    var R = fs * 1.18 / 2 / Math.tan(step / 2); drum.style.height = (R * 2 + fs * 1.2).toFixed(0) + 'px';
    DR = { R: R, step: step };
  }
  function drumTick(now) {
    drumRaf = 0; if (!drumOn) { return; }
    if (!DR) { drumSize(); }
    var dt = Math.min(64, now - (drumT || now)); drumT = now;
    var dy = scrollY - drumSY; drumSY = scrollY; drumV += (dy * .0016 - drumV) * .06;
    drumA += (REDUCE ? 0 : dt * .00016) + drumV;
    var TAU = Math.PI * 2;
    dItems.forEach(function (s, i) {
      var a = ((i * DR.step - drumA) % TAU + TAU * 1.5) % TAU - Math.PI, c = Math.cos(a);
      s.style.transform = 'translate(-50%, -50%) rotateX(' + (-a * 180 / Math.PI).toFixed(2) + 'deg) translateZ(' + DR.R.toFixed(1) + 'px)';
      s.style.opacity = c > 0 ? Math.pow(c, 2.4).toFixed(3) : '0';
      s.classList.toggle('front', Math.abs(a) < DR.step / 2);
    });
    drumRaf = requestAnimationFrame(drumTick);
  }
  function drumStart() { if (!drumRaf && drumOn) { drumT = 0; drumSY = scrollY; drumRaf = requestAnimationFrame(drumTick); } }

  /* ---------------------------------------------------------------- liquid hover rows (AUGE): a band with wavy edges slides to the row
     under the mouse, two thin bars trail behind it, the edges ripple more the faster it moves */
  function waveRows(list, color) {
    if (PHONE || REDUCE || !list) { return; }
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'rows__wave'); svg.setAttribute('aria-hidden', 'true');
    var bands = [{ k: .055, d: .8, f: 1 }, { k: .034, d: .83, f: .16 }, { k: .024, d: .85, f: .09 }].map(function (b) {
      var path = document.createElementNS(NS, 'path'); path.setAttribute('fill', color); svg.insertBefore(path, svg.firstChild);
      b.p = path; b.y = 0; b.h = 0; b.vy = 0; b.vh = 0; return b;
    });
    list.appendChild(svg);
    var target = null, lit = null, raf = 0, phase = 0, W0 = 0, H0 = 0;
    function edge(y, amp, ph, dir, Wd) {
      var pts = [], n = Math.max(8, Math.round(Wd / 28));
      for (var i = 0; i <= n; i++) { var x = i / n * Wd; pts.push(x.toFixed(1) + ',' + (y + Math.sin(i / n * 9.5 + ph) * amp * (0.4 + 0.6 * Math.sin(i / n * Math.PI))).toFixed(1)); }
      if (dir < 0) { pts.reverse(); }
      return pts;
    }
    function tick() {
      raf = 0;
      var Wd = list.clientWidth, Hd = list.clientHeight;
      if (Wd !== W0 || Hd !== H0) { W0 = Wd; H0 = Hd; svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + Hd); }
      var ty, th, moving = false;
      if (target) { var lr = list.getBoundingClientRect(), tr = target.getBoundingClientRect(); ty = tr.top - lr.top; th = tr.height; } else { ty = bands[0].y + bands[0].h / 2; th = 0; }
      phase += .045;
      bands.forEach(function (b, i) {
        var tH = th * b.f, tY = ty + (th - tH) / 2;
        if (!b.h && th) { b.y = tY + tH / 2; }
        b.vy = (b.vy + (tY - b.y) * b.k) * b.d; b.vh = (b.vh + (tH - b.h) * b.k) * b.d;
        b.y += b.vy; b.h += b.vh; if (b.h < .3 && !th) { b.h = 0; }
        var sp = Math.abs(b.vy) + Math.abs(b.vh), amp = Math.min(i ? 4 : 9, 1 + sp * .55) * (b.h > 1 ? 1 : 0);
        if (sp > .03 || (th && Math.abs(tY - b.y) > .3)) { moving = true; }
        if (b.h <= .3) { b.p.setAttribute('d', ''); return; }
        var top = edge(b.y, amp, phase + i, 1, Wd), bot = edge(b.y + b.h, amp, phase * 1.3 + i + 2, -1, Wd);
        b.p.setAttribute('d', 'M' + top.join('L') + 'L' + bot.join('L') + 'Z');
      });
      if (moving || target) { raf = requestAnimationFrame(tick); }
    }
    function go() { if (!raf) { raf = requestAnimationFrame(tick); } }
    list.addEventListener('mouseover', function (e) {
      var r = e.target.closest && e.target.closest('.row'); if (!r || !list.contains(r) || r === target) { return; }
      if (lit) { lit.classList.remove('lit'); } target = r; lit = r; r.classList.add('lit'); go();
    });
    list.addEventListener('mouseleave', function () { if (lit) { lit.classList.remove('lit'); } lit = null; target = null; go(); });
    /* a still band still ripples gently while it sits on a row */
  }

  /* ---------------------------------------------------------------- 5 services */
  ((S.services && S.services.items) || []).forEach(function (it, i) {
    var li = el('li'), r = el('div', 'row');
    r.appendChild(el('span', 'mono c1', pad2(i + 1)));
    r.appendChild(el('span', 'c2', it.value));
    r.appendChild(el('span', 'mono c3', it.text));
    r.appendChild(el('span', 'c4 row__end')).appendChild(el('span', 'idx', it.label));
    li.appendChild(r); $('.rows--services').appendChild(li);
  });
  waveRows($('.rows--services'), '#0000c4');

  /* ---------------------------------------------------------------- 6 process stage */
  var procSteps = (S.process && S.process.steps) || [], stepEls = [];
  procSteps.forEach(function (s, i) {
    var li = el('li'), top = el('div', 'step__top');
    top.appendChild(el('span', 'idx', pad2(i + 1))); top.appendChild(el('span', 'mono', s.note));
    li.appendChild(top); li.appendChild(el('h3', null, s.title)); li.appendChild(el('p', 'mono', s.text));
    $('.stage__steps').appendChild(li); stepEls.push(li);
  });
  var process = $('.process'), stageCount = $('.stage__count'), stageTitle = $('.stage__title'), stageNote = $('.stage__note'), procStep = -1;
  var NS = 'http://www.w3.org/2000/svg', dial = $('.stage__dial'), dFills = [], dLabels = [], dHand = $('.dial__hand'), dTip = $('.dial__tip');
  function svgEl(tag, at, parent) { var n = document.createElementNS(NS, tag); for (var k in at) { n.setAttribute(k, at[k]); } parent.appendChild(n); return n; }
  function pt(r, deg) { var a = deg * Math.PI / 180; return [(r * Math.cos(a)).toFixed(1), (r * Math.sin(a)).toFixed(1)]; }
  function arc(r0, r1, a, b) {
    var lg = b - a > 180 ? 1 : 0, p1 = pt(r1, a), p2 = pt(r1, b), p3 = pt(r0, b), p4 = pt(r0, a);
    return 'M' + p1 + 'A' + r1 + ',' + r1 + ' 0 ' + lg + ' 1 ' + p2 + 'L' + p3 + 'A' + r0 + ',' + r0 + ' 0 ' + lg + ' 0 ' + p4 + 'Z';
  }
  /* the four arcs run clockwise from the left, so arc 1 points at the top-left card, 2 top-right, 3 bottom-right, 4 bottom-left */
  var DA = 180, GAP = 2.5, NSEG = Math.max(1, procSteps.length), SPAN = 360 / NSEG;
  if (dial) {
    for (var ti = 0; ti < 72; ti++) { var big = ti % 6 === 0, q0 = pt(330, ti * 5), q1 = pt(big ? 350 : 340, ti * 5); svgEl('line', { x1: q0[0], y1: q0[1], x2: q1[0], y2: q1[1], 'class': big ? 'big' : '' }, $('.dial__ticks')); }
    for (var si = 0; si < NSEG; si++) {
      var a0 = DA + si * SPAN + GAP, a1 = DA + (si + 1) * SPAN - GAP;
      svgEl('path', { d: arc(232, 300, a0, a1) }, $('.dial__segs'));
      dFills.push(svgEl('path', { d: '' }, $('.dial__fills')));
      var lp = pt(395, DA + (si + .5) * SPAN), tx = svgEl('text', { x: lp[0], y: lp[1] }, $('.dial__labels')); tx.textContent = pad2(si + 1); dLabels.push(tx);
    }
  }
  function dialPaint(p) {
    if (!dial) { return; }
    var cur = DA + p * 360;
    dFills.forEach(function (f, i) {
      var a0 = DA + i * SPAN + GAP, a1 = DA + (i + 1) * SPAN - GAP, e = Math.min(Math.max(cur, a0), a1);
      f.setAttribute('d', e > a0 + .2 ? arc(232, 300, a0, e) : '');
    });
    var h0 = pt(220, cur), h1 = pt(360, cur), tp = pt(266, cur);
    dHand.setAttribute('x1', h0[0]); dHand.setAttribute('y1', h0[1]); dHand.setAttribute('x2', h1[0]); dHand.setAttribute('y2', h1[1]);
    dTip.setAttribute('cx', tp[0]); dTip.setAttribute('cy', tp[1]);
  }
  function setProc(k) {
    if (k === procStep) { return; } procStep = k;
    stepEls.forEach(function (li, i) { li.classList.toggle('on', i === k); });
    dFills.forEach(function (f, i) { f.classList.toggle('on', i === k); });
    dLabels.forEach(function (t, i) { t.classList.toggle('on', i === k); });
    var s = procSteps[k] || {};
    stageCount.textContent = 'Step ' + pad2(k + 1) + ' / ' + pad2(procSteps.length);
    [stageTitle, stageNote].forEach(function (n, j) { n.classList.remove('in'); void n.offsetWidth; n.textContent = j ? (s.note || '') : (s.title || ''); n.classList.add('in'); });
  }
  dialPaint(0);
  if (procSteps.length) { setProc(0); }

  /* ---------------------------------------------------------------- 7 about + experience */
  var at = $('.about__text'), atText = at.textContent; at.textContent = '';
  atText.split(/\s+/).forEach(function (wd) { at.appendChild(el('span', 'w', wd)); at.appendChild(document.createTextNode(' ')); });
  var aWords = $$('.w', at);
  (S.tools || []).forEach(function (t) { $('.about__tools').appendChild(el('span', null, t)); });
  var xp = S.experience || [];
  $('.xp__n').textContent = pad2(xp.length);
  xp.forEach(function (x) {
    var li = el('li'), r = el('div', 'row');
    r.appendChild(el('span', 'mono', x.period));
    var mid = el('div'); mid.appendChild(el('b', null, x.role + ' · ' + x.company)); mid.appendChild(el('small', null, x.text)); r.appendChild(mid);
    li.appendChild(r); $('.rows--xp').appendChild(li);
  });
  waveRows($('.rows--xp'), '#111111');

  /* ---------------------------------------------------------------- 8 faq */
  (S.faq || []).forEach(function (f, i) {
    var li = el('li'), b = el('button', 'row'); b.type = 'button'; b.setAttribute('aria-expanded', 'false');
    b.appendChild(el('span', 'mono c1', pad2(i + 1))); b.appendChild(el('span', 'c2', f.q)); b.appendChild(el('span', 'c3 row__end')).appendChild(el('i', 'plus'));
    var a = el('div', 'faq__a'), inner = el('div'); inner.appendChild(el('p', 'mono', f.a)); a.appendChild(inner);
    b.addEventListener('click', function () { var o = li.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    li.appendChild(b); li.appendChild(a); $('.rows--faq').appendChild(li);
  });
  waveRows($('.rows--faq'), '#0000c4');

  /* ---------------------------------------------------------------- 9 contact */
  var cword = $('.card__word'), cwText = cword.textContent; cword.textContent = '';
  cwText.split('').forEach(function (c, i) { var sp = el('span', 'cw', c); sp.style.setProperty('--i', i); cword.appendChild(sp); });
  var chosen = [];
  (S.needs || []).forEach(function (n) {
    var b = el('button', null, n); b.type = 'button';
    b.addEventListener('click', function () { var k = chosen.indexOf(n); if (k >= 0) { chosen.splice(k, 1); } else { chosen.push(n); } b.classList.toggle('on', k < 0); });
    $('.chips').appendChild(b);
  });
  $('.ask').addEventListener('submit', function (e) {
    e.preventDefault();
    var body = (chosen.length ? 'I need: ' + chosen.join(', ') + '\n\n' : '') + $('.ask input').value.trim();
    location.href = 'mailto:' + (S.email || '') + '?subject=' + encodeURIComponent('New project') + '&body=' + encodeURIComponent(body);
  });

  /* ---------------------------------------------------------------- reveal, counters, scramble */
  var GLYPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ/#%*0123456789';
  function scramble(n) {
    var to = n.getAttribute('data-text') || n.textContent, t0 = performance.now(), D = 750;
    n.textContent = ''; n.classList.add('scr'); var live = n.appendChild(el('span', 'scr__ghost', to)).appendChild(el('span', 'scr__live'));
    (function f(now) {
      var p = clamp((now - t0) / D, 0, 1), out = '';
      for (var i = 0; i < to.length; i++) { out += (to[i] === ' ' || i / to.length < p) ? to[i] : GLYPH[(Math.random() * GLYPH.length) | 0]; }
      live.textContent = out;
      if (p < 1) { requestAnimationFrame(f); } else { n.classList.remove('scr'); n.textContent = to; }
    })(t0);
  }
  function count(n) {
    var to = parseFloat(n.dataset.to) || 0, t0 = performance.now(), D = 1300;
    (function f(now) { var p = clamp((now - t0) / D, 0, 1); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) { requestAnimationFrame(f); } })(t0);
  }
  /* subtle reveals: titles wipe up out of a line, everything else rises 22 px and fades, one after another */
  function tag(sel, kind) { $$(sel).forEach(function (n) { if (!n.hasAttribute('data-r')) { n.setAttribute('data-r', kind || ''); } }); }
  tag('.sec-head__title', 'title'); tag('.process__stick > header h2', 'title'); tag('.card__title', 'title');
  tag('.sec-head__side'); tag('.process__stick > header p'); tag('.clients'); tag('.rows > li'); tag('.about__left > *'); tag('.xp');
  tag('.card__right > *'); tag('.card__left .idx'); tag('.mosaic__count'); tag('.long__meta'); tag('.brands__label'); tag('.brands__count'); tag('.card__word', 'word');
  var filmOn = false, longOn = false, mosOn = false;
  if ('IntersectionObserver' in window) {
    if (REDUCE) { $$('[data-r]').forEach(function (n) { n.classList.add('in'); }); $$('.count').forEach(function (n) { n.textContent = n.dataset.to; }); }
    var io = REDUCE ? null : new IntersectionObserver(function (es) {
      var k = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        var t = e.target; io.unobserve(t);
        if (t.classList.contains('scramble') && !t.hasAttribute('data-r')) { scramble(t); }
        else { t.style.setProperty('--d', (Math.min(k, 7) * .07).toFixed(2) + 's'); k++; t.classList.add('in'); if (t.classList.contains('sec-head__side')) { typeMono(t); } }
        $$('.count', t).forEach(count);
      });
    }, { rootMargin: '0px 0px 4% 0px' });
    if (io) { $$('[data-r]').forEach(function (n) { io.observe(n); }); $$('.scramble').forEach(function (n) { if (!n.closest('[data-r]')) { io.observe(n); } }); }
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.target === hero && e.isIntersecting) { heroVids.forEach(wake); }
        if (e.target === film) { filmOn = e.isIntersecting; film.classList.toggle('live', e.isIntersecting); if (e.isIntersecting) { wake(fVid); } }
        if (e.target === long && e.isIntersecting) { wake(lVid); }
        if (e.target === hero) { heroOn = e.isIntersecting; if (heroOn) { play(heroVids[heroStep]); var n1 = heroVids[(heroStep + 1) % heroVids.length]; if (n1 && !n1.getAttribute('src') && n1.dataset.src) { wake(n1); n1.preload = 'auto'; n1.src = n1.dataset.src; n1.load(); } } else { pause(heroVids[heroStep]); } }
        if (e.target === film && fVid) { if (e.isIntersecting) { play(fVid); } else { pause(fVid); } }
        if (e.target === opening) { oOn = e.isIntersecting; if (oOn) { oStart(); } else { pause(oVid); pause(oAsc); } }
        if (e.target === mosaicSec) { mosOn = e.isIntersecting; }
        if (e.target === mosaicSec && LENS) { if (e.isIntersecting) { LENS.start(); } else { LENS.stop(); } }
        if (e.target === long) { longOn = e.isIntersecting; }
        if (e.target === long && lVid) { if (e.isIntersecting) { play(lVid); } else { pause(lVid); } }
        if (e.target === drum) { drumOn = e.isIntersecting; if (drumOn) { drumStart(); } }
      });
    }, { rootMargin: '10% 0px' });
    if (LENS) { var pio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { LENS.prime(); pio.disconnect(); } }, { rootMargin: '140% 0px' }); pio.observe(mosaicSec); }
    vio.observe(hero); vio.observe(film); vio.observe(opening); vio.observe(mosaicSec); vio.observe(long); vio.observe(drum);
    /* the film headline rises once its section is well on screen */
    var fio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { film.classList.add('in'); fio.disconnect(); if (fw) { asciiReveal($('.film__player'), fw.poster, { dur: 850, bg: '#111' }); } } }); }, { rootMargin: '0px 0px -12% 0px' });
    fio.observe(film);
  } else {
    $$('[data-r]').forEach(function (n) { n.classList.add('in'); });
    $$('.count').forEach(function (n) { n.textContent = n.dataset.to; });
    film.classList.add('in'); film.classList.add('live'); heroOn = true;
    if (fVid) { play(fVid); }
    if (LENS) { LENS.start(); }
    if (lVid) { play(lVid); }
    drumOn = true; drumStart();
  }

  /* ---------------------------------------------------------------- scroll: one rAF per scroll frame, only on-screen parts */
  var vh = innerHeight, ticking = false, filmSeen = false, longSeen = false, oSeen = false;
  function prog(sec) { var r = sec.getBoundingClientRect(); return { p: clamp(-r.top / Math.max(1, r.height - vh), 0, 1), on: r.bottom > 0 && r.top < vh }; }
  function update() {
    ticking = false;
    var h = prog(hero);
    if (h.on) { hero.style.setProperty('--hp', h.p.toFixed(4)); setStep(Math.min(heroWorks.length - 1, Math.floor(h.p * heroWorks.length * .999))); }
    var f = prog(film);
    if (f.on) { filmT = f.p; if (!filmSeen) { filmC = filmT; } filmGo(); } filmSeen = f.on;   /* v57: arriving by a jump starts from where you are, not from the last visit */
    var lr = long.getBoundingClientRect();
    var lOn = lr.bottom > 0 && lr.top < vh;
    if (lOn) { longT = clamp((vh - lr.top) / (vh * .95), 0, 1); if (!longSeen) { longC = longT; } longGo(); } longSeen = lOn;
    var o = prog(opening);
    if (o.on) {
      var oSpan = Math.max(1, opening.offsetHeight - vh), oY = Math.max(0, -opening.getBoundingClientRect().top);
      oT = Math.min(1, Math.min(oY, oSpan) / (vh * (PHONE ? .9 : 1.3))); if (!oSeen) { oC = oT; } if (!oRaf && oOn) { oRaf = requestAnimationFrame(oFrame); }
      /* hand-over: over the last half screen of the hold (and a little after it lets go) the video becomes a card on paper */
      var ox = clamp((oY - (oSpan - vh * .5)) / (vh * .8), 0, 1); ox = ox < .5 ? 4 * ox * ox * ox : 1 - Math.pow(-2 * ox + 2, 3) / 2;
      if (ox !== oExit) { oExit = ox; oStick.style.setProperty('--ex', ox.toFixed(4)); }
    }
    oSeen = o.on;
    if (!mqPhone.matches) {
      var pr = prog(process);
      if (pr.on) { process.style.setProperty('--pp', pr.p.toFixed(4)); dialPaint(pr.p); setProc(Math.min(procSteps.length - 1, Math.floor(pr.p * procSteps.length * .999))); }
    } else {
      var sl = $('.stage__steps'), sb = sl.getBoundingClientRect(), mark = vh * .62;
      if (sb.bottom > 0 && sb.top < vh) {
        sl.style.setProperty('--pp', clamp((mark - sb.top - 18) / Math.max(1, sb.height - 36), 0, 1).toFixed(4));
        stepEls.forEach(function (li) { li.classList.toggle('on', li.getBoundingClientRect().top + 15 < mark); });
      }
    }
    var ar = at.getBoundingClientRect();
    if (ar.bottom > 0 && ar.top < vh) {
      var k = Math.round(clamp((vh * .85 - ar.top) / (ar.height + vh * .35), 0, 1) * aWords.length);
      aWords.forEach(function (w, i) { w.classList.toggle('in', i < k); });
    }
  }
  /* the film follows the scroll with a little lag (eased, never jerky), and every stage has its own ease:
     paper to black, grow to full screen, hold, then settle back and dim as the work wall arrives */
  var filmT = 0, filmC = -1, filmRaf = 0;
  var inOut = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var outQuint = function (x) { return 1 - Math.pow(1 - x, 5); };
  function filmPaint() {
    var p = filmC;
    film.style.setProperty('--fd', inOut(clamp(p / .2, 0, 1)).toFixed(4));
    film.style.setProperty('--fu', outQuint(clamp((p - .04) / .4, 0, 1)).toFixed(4));   /* rise + come upright */
    film.style.setProperty('--fg', inOut(clamp((p - .24) / .46, 0, 1)).toFixed(4));
    film.style.setProperty('--fx', outQuint(clamp((p - .8) / .2, 0, 1)).toFixed(4));
    if (p > .3 && !offImg) { offImg = new Image(); offImg.src = 'assets/hero/media-offline.jpg'; }   /* the real Media Offline frame, ready before the gag */
    offCheck();
  }
  function filmTick() {
    filmRaf = 0;
    if (filmC < 0 || REDUCE) { filmC = filmT; } else { filmC += (filmT - filmC) * .14; }
    if (Math.abs(filmT - filmC) < .0004) { filmC = filmT; }
    filmPaint();
    if (filmC !== filmT) { filmRaf = requestAnimationFrame(filmTick); }
  }
  function filmGo() { if (!filmRaf) { filmRaf = requestAnimationFrame(filmTick); } }
  var longT = 0, longC = -1, longRaf = 0, longBox = $('.long__box'), longAsc = false;
  function longTick() {
    longRaf = 0;
    if (longC < 0 || REDUCE) { longC = longT; } else { longC += (longT - longC) * .12; }
    if (Math.abs(longT - longC) < .0004) { longC = longT; }
    longBox.style.setProperty('--lo', inOut(clamp((longC - .08) / .8, 0, 1)).toFixed(4));
    if (!longAsc && longC > .03 && lw) { longAsc = true; asciiReveal($('.long__player'), LF.poster || lw.poster, { dur: 950, bg: '#0b0b0d' }); }
    if (longC !== longT) { longRaf = requestAnimationFrame(longTick); }
  }
  function longGo() { if (!longRaf) { longRaf = requestAnimationFrame(longTick); } }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  var rt = 0;
  addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { vh = innerHeight; setVW(); fitAll(); DR = null; update(); }, 120); });
  /* crossing the phone breakpoint (a phone turned sideways) re-lays the wall instead of reloading the page */
  if (mqPhone.addEventListener) { mqPhone.addEventListener('change', function () { procStep = -1; stepEls.forEach(function (li) { li.classList.remove('on'); }); placeTiles(); setVW(); fitAll(); update(); }); }

  /* v57: back from another tab or app (or the first tap after the phone refused to autoplay): whatever is on screen plays again */
  function resumeAll() {
    [oVid, oAsc, fVid, lVid].concat(heroVids).forEach(function (v) { if (v) { v._blocked = false; } });
    if (oOn) { oStart(); oKick(); }
    if (heroOn && heroVids[heroStep]) { play(heroVids[heroStep]); }
    if (filmOn && fVid) { play(fVid); }
    if (longOn && lVid) { play(lVid); }
    if (mosOn && LENS) { LENS.start(); }
    update();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { resumeAll(); } });
  addEventListener('pageshow', function (e) { if (e.persisted) { resumeAll(); } });
  var anyBlocked = function () { return [oVid, oAsc, fVid, lVid].concat(heroVids).some(function (v) { return v && v._blocked; }); };
  ['touchend', 'click'].forEach(function (ev) { document.addEventListener(ev, function () { if (anyBlocked()) { resumeAll(); } }, { passive: true }); });

  /* ---------------------------------------------------------------- play cursor (desktop): over anything that plays, the pointer becomes a "Watch" disc */
  if (!PHONE && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var cur = $('.cursor'), curL = $('.cursor span'), cx = 0, cy = 0, kx = 0, ky = 0, craf = 0, cfirst = true;
    var cmove = function () {
      cx += (kx - cx) * .22; cy += (ky - cy) * .22;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      craf = (Math.abs(kx - cx) > .2 || Math.abs(ky - cy) > .2) ? requestAnimationFrame(cmove) : 0;
    };
    document.addEventListener('mousemove', function (e) {
      kx = e.clientX; ky = e.clientY; if (cfirst) { cx = kx; cy = ky; cfirst = false; }
      var t = e.target.closest && e.target.closest('.tile, .film__player, [data-cursor]');
      if (t) { var l = t.getAttribute('data-cursor') || 'Watch'; if (curL.textContent !== l) { curL.textContent = l; } }
      cur.classList.toggle('on', !!t); root.classList.toggle('cur-on', !!t);
      if (!craf) { craf = requestAnimationFrame(cmove); }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { cur.classList.remove('on'); root.classList.remove('cur-on'); });
    addEventListener('scroll', function () { if (cur.classList.contains('on')) { var t = document.elementFromPoint(kx, ky); var hit = t && t.closest && t.closest('.tile, .film__player, [data-cursor]'); if (!hit) { cur.classList.remove('on'); root.classList.remove('cur-on'); } } }, { passive: true });
  }

  /* ---------------------------------------------------------------- ASCII (Content Architecture): a picture resolves out of characters
     host = any positioned box; draws the cover as coloured glyphs that settle left to right, then fades into the real media */
  var RAMP = ' .:-=+*#%@', GLY = '01/\\|<>[]{}#%*+=-:.';
  function asciiReveal(host, src, o) {
    o = o || {};
    if (REDUCE || !src || !host) { return; }
    var Wd = host.clientWidth, Hd = host.clientHeight; if (Wd < 20 || Hd < 20) { return; }
    var old = host.querySelector('canvas.ascii'); if (old && old.parentNode) { old.parentNode.removeChild(old); }
    var cols = o.cols || Math.round(clamp(Wd / 9, 24, PHONE ? 56 : 120)), cw = Wd / cols, chh = cw * 1.7, rows = Math.ceil(Hd / chh);
    var c = el('canvas', 'ascii'), dpr = Math.min(2, devicePixelRatio || 1); c.width = Math.round(Wd * dpr); c.height = Math.round(Hd * dpr);
    var g = c.getContext('2d'); g.scale(dpr, dpr);
    var finished = false;
    function done() { if (finished) { return; } finished = true; c.classList.add('out'); setTimeout(function () { if (c.parentNode) { c.parentNode.removeChild(c); } }, 450); }
    var im = new Image(); im.decoding = 'async';
    im.onerror = done;
    im.onload = function () {
      var sc = document.createElement('canvas'); sc.width = cols; sc.height = rows; var sg = sc.getContext('2d');
      var iw = im.naturalWidth, ih = im.naturalHeight, sx = 0, sy = 0, sw = iw, sh = ih, ha = Wd / Hd;
      if (iw / ih > ha) { sw = ih * ha; sx = (iw - sw) / 2; } else { sh = iw / ha; sy = (ih - sh) / 2; }
      sg.drawImage(im, sx, sy, sw, sh, 0, 0, cols, rows);
      var d; try { d = sg.getImageData(0, 0, cols, rows).data; } catch (eA) { done(); return; }
      var cells = [];
      for (var q = 0; q < cols * rows; q++) {
        var r = d[q * 4], gg = d[q * 4 + 1], b = d[q * 4 + 2], l = (r * .3 + gg * .59 + b * .11) / 255;
        cells.push({ x: (q % cols) * cw, y: Math.floor(q / cols) * chh, ch: RAMP[Math.round(l * (RAMP.length - 1))],
          col: 'rgb(' + ((r + 90) / 1.35 | 0) + ',' + ((gg + 90) / 1.35 | 0) + ',' + ((b + 90) / 1.35 | 0) + ')', t: Math.random() * .55 + (q % cols) / cols * .45 });
      }
      g.font = '500 ' + (chh * .8).toFixed(1) + 'px "JetBrains Mono", ui-monospace, monospace'; g.textBaseline = 'top';
      host.appendChild(c);
      var D = o.dur || 1200, t0 = performance.now(), shown = false;
      (function f(now) {
        var p = clamp((now - t0) / D, 0, 1), a = p / .42;   /* v51: every glyph is in by 42 %, then it holds briefly and fades */
        if (o.over) { g.clearRect(0, 0, Wd, Hd); g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,' + (.5 * (1 - p)).toFixed(3) + ')'; g.fillRect(0, 0, Wd, Hd); g.globalAlpha = 1 - clamp((p - .4) / .35, 0, 1); }
        else { g.fillStyle = o.bg || '#0b0b0d'; g.fillRect(0, 0, Wd, Hd); }
        for (var i = 0; i < cells.length; i++) {
          var e = cells[i]; if (e.t > a) { continue; }
          var hot = a - e.t < .1, ch = hot ? GLY[(Math.random() * GLY.length) | 0] : e.ch;
          if (ch === ' ') { continue; }
          g.fillStyle = hot ? (o.hot || '#4d63ff') : e.col; g.fillText(ch, e.x, e.y);
        }
        if (!shown && p > .64) { shown = true; done(); }
        if (p < 1) { requestAnimationFrame(f); }
      })(t0);
    };
    im.src = src;
  }

  /* mono side notes type in like a terminal (the full text holds the space, so nothing moves) */
  function typeMono(n) {
    if (REDUCE || n._typed) { return; } n._typed = true;
    var txt = n.textContent; n.textContent = '';
    var spans = txt.split('').map(function (ch) { return n.appendChild(el('span', 'tc', ch)); });
    var i = 0, step = Math.max(1, Math.round(spans.length / 40));
    (function tick() { for (var j = 0; j < step && i < spans.length; j++, i++) { spans[i].classList.add('on'); } if (i < spans.length) { setTimeout(tick, 18); } })();
  }

  /* ---------------------------------------------------------------- character dither: the dark brands section dissolves into paper */
  var dith = $('.dither'), dRows = 0, dCols = 0, dNoise = null, dOn = false, dLastY = -1, dRaf = 0;
  function dSize() {
    var w = dith.clientWidth, h = dith.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), cs = PHONE ? 9 : 11;
    dith.width = Math.round(w * dpr); dith.height = Math.round(h * dpr);
    dCols = Math.ceil(w / (cs * .62)); dRows = Math.ceil(h / cs); dNoise = []; for (var i = 0; i < dCols * dRows; i++) { dNoise.push(Math.random()); }
    dith._cs = cs; dith._dpr = dpr;
  }
  function dDraw() {
    if (!dNoise) { dSize(); }
    var g = dith.getContext('2d'), cs = dith._cs, cw = cs * .62, w = dith.clientWidth;
    g.setTransform(dith._dpr, 0, 0, dith._dpr, 0, 0); g.clearRect(0, 0, w, dith.clientHeight);
    g.font = '500 ' + cs + 'px "JetBrains Mono", ui-monospace, monospace'; g.textBaseline = 'top'; g.fillStyle = '#cdccc7';
    for (var y = 0; y < dRows; y++) {
      var base = Math.pow((y + 1) / dRows, 1.5);
      for (var x = 0; x < dCols; x++) {
        var v = base + (dNoise[y * dCols + x] - .5) * .45;
        if (y === dRows - 1 || v > .97) { g.fillRect(x * cw, y * cs, cw + .6, cs + .6); continue; }
        if (v < .06) { continue; }
        g.fillText(RAMP[Math.min(RAMP.length - 1, Math.ceil(v * (RAMP.length - 1)))], x * cw, y * cs);
      }
    }
  }
  function dTick() {
    dRaf = 0; if (!dOn) { return; }
    if (scrollY !== dLastY) { dLastY = scrollY; if (dNoise) { for (var i = 0; i < dNoise.length * .06; i++) { dNoise[(Math.random() * dNoise.length) | 0] = Math.random(); } } dDraw(); }
    dRaf = setTimeout(function () { requestAnimationFrame(dTick); }, 70);
  }
  if (dith && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { dOn = es[es.length - 1].isIntersecting; if (dOn && !dRaf) { dLastY = -1; dTick(); } }).observe(dith);
    addEventListener('resize', function () { dNoise = null; if (dOn) { dDraw(); } });
  }

  /* ---------------------------------------------------------------- phone dock: where you are + Let's talk, under the thumb */
  var dock = $('.dock'), dockName = $('.dock__name');
  if (dock && 'IntersectionObserver' in window) {
    var dio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        var nm = e.target.getAttribute('data-name');
        if (dockName.textContent !== nm) { dockName.classList.remove('in'); void dockName.offsetWidth; dockName.textContent = nm; dockName.classList.add('in'); }
        dock.classList.toggle('hide', e.target.classList.contains('opening') || e.target.id === 'contact');
      });
    }, { rootMargin: '-49% 0px -49% 0px' });   /* a thin band, not a zero-height line, so it always reports */
    $$('main > section[data-name]').forEach(function (sec) { dio.observe(sec); });
  }

  /* ---------------------------------------------------------------- opening intro, once per visit: static settles into the
     reels left to right, my name decodes out of scrambled letters, then the second line types (3.5 s, Skip jumps to the end) */
  var seen = false; try { seen = sessionStorage.getItem('v51-intro') === '1'; sessionStorage.setItem('v51-intro', '1'); } catch (eS) {}
  var started = false, introDone = false, oSkip = $('.opening__skip'), tLive = $('.typed__live'), TL = $('.typed__ghost').textContent;
  var dNodes = [], dWalk = document.createTreeWalker($('.opening__title .dec'), NodeFilter.SHOW_TEXT), dN;
  while ((dN = dWalk.nextNode())) { dNodes.push({ n: dN, o: dN.nodeValue }); }
  var dLen = dNodes.reduce(function (a, b) { return a + b.o.length; }, 0), POOL = 'ABCDEFGHJKLMNPRSTUVXYZ#%@*+=';
  function decodeTo(k) {
    var g0 = 0;
    dNodes.forEach(function (o) { o.n.nodeValue = o.o.split('').map(function (c, i) { return (g0 + i < k || c === ' ') ? c : POOL[(Math.random() * POOL.length) | 0]; }).join(''); g0 += o.o.length; });
  }
  function start() {
    if (started) { return; } started = true;
    setStep(0); fitAll(); update(); oStart();
  }
  function endIntro() { if (introDone) { return; } introDone = true; settle = 1; decodeTo(dLen); tLive.textContent = TL; oSkip.classList.add('gone'); setTimeout(wantSharp, 2500); }
  function runIntro() {
    var t0 = performance.now(), sp = PHONE ? .75 : 1;
    oSkip.addEventListener('click', endIntro);
    decodeTo(0);
    (function f(now) {
      if (introDone) { return; }
      var t = (now - t0) / sp, x = clamp((t - 450) / 1300, 0, 1);
      settle = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      decodeTo(Math.floor(clamp((t - 250) / 1200, 0, 1) * dLen));
      if (t > 1700) { tLive.textContent = TL.slice(0, Math.floor(clamp((t - 1700) / 1800, 0, 1) * TL.length)); }
      if (t >= 3500) { endIntro(); return; }
      requestAnimationFrame(f);
    })(t0);
  }
  start();
  if (seen || REDUCE || /[?&]skip/.test(location.search)) { endIntro(); } else { runIntro(); }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fitReady); setTimeout(fitReady, 2500); } else { fitReady(); }

  /* ---------------------------------------------------------------- surprises (v52 2026-12-17; v56 2026-12-18: J K L removed, editor gags added) */
  var T0 = performance.now();
  function tcode() { var f = Math.floor((performance.now() - T0) / 40), s = Math.floor(f / 25); return pad2(Math.floor(s / 3600)) + ':' + pad2(Math.floor(s / 60) % 60) + ':' + pad2(s % 60) + ':' + pad2(f % 25); }
  var toastEl = $('.toast'), toastT = 0;
  function toast(msg) { if (!toastEl) { return; } toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2600); }

  /* 1 the render bar: the page is a timeline. Red = not rendered yet; each section renders green as you reach it,
       a blue playhead follows the scroll, and you can click or drag the bar to scrub the page. */
  (function () {
    var bar = $('.rbar'), segs = [], head = $('.rbar__head'), lab = $('.rbar__lab'), secs = $$('main > section'), done = 0, dragging = false;
    if (!bar || !secs.length) { return; }
    secs.forEach(function (sec) { var g = el('i', 'rbar__seg'); g.appendChild(el('b')); bar.insertBefore(g, head); segs.push({ sec: sec, el: g, on: false }); });
    function lay() { var total = Math.max(1, root.scrollHeight); segs.forEach(function (g) { g.top = g.sec.offsetTop; g.el.style.width = (100 * g.sec.offsetHeight / total).toFixed(3) + '%'; }); paint(); }
    function paint() {
      var span = Math.max(1, root.scrollHeight - innerHeight), f = clamp(scrollY / span, 0, 1), lim = scrollY + innerHeight * .6;
      head.style.left = (f * 100).toFixed(3) + '%';
      segs.forEach(function (g) {
        if (!g.on && g.top < lim) {
          g.on = true; g.el.classList.add('on'); done++;
          if (done === segs.length) { setTimeout(function () { toast('Render complete · 100 % · 0 dropped frames'); }, 900); }
        }
      });
    }
    function scrub(e) { var r = bar.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width, 0, 1); scrollTo({ top: x * (root.scrollHeight - innerHeight), behavior: dragging ? 'auto' : 'smooth' }); }
    bar.addEventListener('pointerdown', function (e) { dragging = false; scrub(e); dragging = true; if (bar.setPointerCapture) { bar.setPointerCapture(e.pointerId); } bar.classList.add('drag'); });
    bar.addEventListener('pointermove', function (e) {
      var r = bar.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width, 0, 1), y = x * root.scrollHeight, name = '';
      segs.forEach(function (g) { if (y >= g.top) { name = g.sec.getAttribute('data-name') || ''; } });
      lab.textContent = name; lab.style.left = (clamp(x, .05, .95) * 100).toFixed(2) + '%';
      if (dragging) { scrub(e); }
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) { bar.addEventListener(ev, function () { dragging = false; bar.classList.remove('drag'); }); });
    addEventListener('scroll', paint, { passive: true });   /* cheap: positions are cached in lay() */
    addEventListener('resize', lay); addEventListener('load', lay); setTimeout(lay, 1500); lay();
  })();

  /* 2 the razor: click (or tap) any empty spot and the page gets a cut there, stamped with its timecode.
       Cut too fast and the timeline crashes. */
  var crashed = false, crashEl = $('.crash');
  function crash() {
    if (crashed || !crashEl) { return; } crashed = true;
    root.classList.add('hang');   /* a second of "not responding" first */
    setTimeout(function () {
      root.classList.remove('hang'); crashEl.hidden = false;
      requestAnimationFrame(function () { crashEl.classList.add('on'); });
      try { $('.crash__go', crashEl).focus({ preventScroll: true }); } catch (eF) {}
    }, 1100);
  }
  function closeCrash(go) {
    crashEl.classList.remove('on'); setTimeout(function () { crashEl.hidden = true; }, 350);
    if (go) { var c = $('#contact'); if (c) { c.scrollIntoView({ behavior: 'smooth' }); } }
    else { root.classList.add('reboot'); setTimeout(function () { root.classList.remove('reboot'); toast('Timeline restored · autosave saved you again'); }, 700); }
    setTimeout(function () { crashed = false; }, 20000);
  }
  if (crashEl) {
    $('.crash__go', crashEl).addEventListener('click', function () { closeCrash(true); });
    $('.crash__re', crashEl).addEventListener('click', function () { closeCrash(false); });
    crashEl.addEventListener('click', function (e) { if (e.target === crashEl) { closeCrash(false); } });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !crashEl.hidden) { closeCrash(false); } });
  }
  (function () {
    var cuts = [], SKIP = 'a, button, video, input, textarea, select, label, summary, details, [data-cursor], .tile, .phone, .rbar, .crash, .lightbox, .menu, .dock, .drum, .faq, .nav, header.top';
    document.addEventListener('click', function (e) {
      if (e.button !== 0 || e.defaultPrevented || (e.target.closest && e.target.closest(SKIP)) || !$('.lightbox').hidden) { return; }
      var sel = window.getSelection && getSelection(); if (sel && String(sel).length) { return; }
      var c = el('div', 'cut'), tag = el('span', 'cut__tag mono'); tag.textContent = 'CUT  ' + tcode();
      c.style.left = e.clientX + 'px'; c.style.setProperty('--y', e.clientY + 'px'); tag.style.top = e.clientY + 'px';
      c.appendChild(tag); document.body.appendChild(c);
      requestAnimationFrame(function () { c.classList.add('on'); });
      setTimeout(function () { c.classList.add('off'); }, 900);
      setTimeout(function () { if (c.parentNode) { c.parentNode.removeChild(c); } }, 1500);
      var now = performance.now(); cuts.push(now); cuts = cuts.filter(function (t) { return now - t < 2600; });
      if (cuts.length >= 6) { cuts = []; crash(); }
    });
  })();

  /* 3 media offline (v58; v61: no tear/glitch, a straight cut): the first time the featured film fills the screen it cuts to
       his Media Offline frame, then the camera pulls back: the film was the viewer of a DaVinci Resolve Edit page all along, showing the red
       "Media Offline" frame, its clip red in the timeline. A cursor right-clicks the clip, Relink Clips…, the Relink Media
       dialog runs a Disk Search (FINAL.mov, FINAL_v2.mov, FINAL_REAL.mov… FINAL_v7_REAL_final_(2).mov ✓), the clip turns
       blue, play is pressed and the camera pushes back into the viewer: the film plays on. ~6 s, once a visit.
       Scroll away mid-gag and it cleans up at once. */
  /* v61: it used to fire only inside a narrow scroll window, only while the film was already playing and only from the
       scroll easing, and scrolling on during it cancelled it for good, so it often never showed. Now: checked on scroll
       AND every 300 ms while the film is on screen, any time the film fills the screen (no need for the film to be
       playing), it waits for the Media Offline photo, and if it was cut short it plays again the next time (twice max). */
  var offDone = false, offImg = null, offBusy = false, offTries = 0, offWait = 0;
  function offCheck() {
    if (offDone || offBusy || REDUCE || !fVid || !fw || !filmOn || document.hidden || !lb.hidden) { return; }
    if (!offImg) { offImg = new Image(); offImg.src = 'assets/hero/media-offline.jpg'; }
    if (filmC < .62 || filmT < .62 || filmT > .93) { return; }   /* only once the film fills the screen */
    if (!offImg.complete && !offWait) { offWait = performance.now(); }
    if (!offImg.complete && performance.now() - offWait < 1500) { return; }   /* the red frame must be his real photo */
    mediaOffline();
  }
  setInterval(function () { if (filmOn) { offCheck(); } }, 300);
  /* while it runs the page holds still (wheel, touch and scroll keys wait), so nobody scrolls past the punchline;
     three tries to scroll on and it wraps up at once */
  var offLock = null;
  function holdScroll(on, done) {
    var KEYS = { ' ': 1, PageDown: 1, PageUp: 1, ArrowDown: 1, ArrowUp: 1, Home: 1, End: 1 };
    if (on && !offLock) {
      var tries = 0, lastTry = 0;
      var stop = function (e) {
        if (e.type === 'keydown' && (!KEYS[e.key] || (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)))) { return; }
        if (e.cancelable) { e.preventDefault(); }
        var now = performance.now(); if (now - lastTry > 300) { tries++; } lastTry = now;
        if (tries >= 3) { done(); }
      };
      offLock = stop;
      addEventListener('wheel', stop, { passive: false }); addEventListener('touchmove', stop, { passive: false }); addEventListener('keydown', stop);
    } else if (!on && offLock) {
      removeEventListener('wheel', offLock, { passive: false }); removeEventListener('touchmove', offLock, { passive: false }); removeEventListener('keydown', offLock);
      offLock = null;
    }
  }
  function mediaOffline() {
    if (offDone || offBusy) { return; }
    var box = $('.film__player'); if (!box) { return; }
    offBusy = true; offTries++;
    var touch = matchMedia('(hover: none)').matches, NAME = 'FINAL_v7_REAL_final_(2).mov';
    function ic(d, c) { return '<i' + (c ? ' class="' + c + '"' : '') + '><svg viewBox="0 0 16 16"><path d="' + d + '"/></svg></i>'; }
    var PAGES = [['Media', 'M2 3h12v10H2zM3.5 4.5v7h9v-7z'], ['Cut', 'M2 4h7v2H2zM10 4h4v2h-4zM2 8h4v2H2zM7 8h7v2H7zM2 12h12v1.5H2z'],
      ['Edit', 'M2 3h6v2.2H2zM9 3h5v2.2H9zM2 7h9v2.2H2zM2 11h4v2.2H2zM7 11h7v2.2H7z'], ['Fusion', 'M8 1.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13zm0 3a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7z'],
      ['Color', 'M8 1.5a3.2 3.2 0 1 0 0 6.4a3.2 3.2 0 1 0 0-6.4zM4.8 7.6a3.2 3.2 0 1 0 0 6.4a3.2 3.2 0 1 0 0-6.4zM11.2 7.6a3.2 3.2 0 1 0 0 6.4a3.2 3.2 0 1 0 0-6.4z'],
      ['Fairlight', 'M2 6h1.8v4H2zM5 3h1.8v10H5zM8 5h1.8v6H8zM11 2h1.8v12H11z'], ['Deliver', 'M8 1.5l5.5 6.5H10v6.5H6V8H2.5z']];
    var pages = PAGES.map(function (p) { return '<span' + (p[0] === 'Edit' ? ' class="on"' : '') + '><svg viewBox="0 0 16 16"><path d="' + p[1] + '"/></svg><b>' + p[0] + '</b></span>'; }).join('');
    var o = el('div', 'moff' + (touch ? ' moff--touch' : '')); o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<div class="dv">' +
        '<div class="dv__top"><span class="dv__tools"><span>Media Pool</span><span>Effects</span><span>Edit Index</span><span>Sound Library</span></span><b>Client_Film_FINAL</b><span class="dv__tools"><span>Mixer</span><span>Metadata</span><span>Inspector</span></span></div>' +
        '<div class="dv__mid">' +
          '<div class="dv__pool"><p>Master</p><div class="dv__grid">' +
            '<figure class="dv__clip"><i></i><figcaption>A001_C014.mov</figcaption></figure>' +
            '<figure class="dv__clip t2"><i></i><figcaption>Interview_B.mov</figcaption></figure>' +
            '<figure class="dv__clip off"><i></i><figcaption>' + NAME + '</figcaption></figure>' +
            '<figure class="dv__clip au"><i></i><figcaption>Music_bed.wav</figcaption></figure>' +
          '</div></div>' +
          '<div class="dv__view"><div class="dv__vh"><span>' + NAME + '</span><b class="dv__tc">01:00:12:04</b></div>' +
            '<div class="dv__stage"><div class="dv__frame"></div></div>' +
            '<div class="dv__tp">' + ic('M3 3h1.6v10H3zM13 3v10L5.6 8z') + ic('M12 3v10L4 8z') + ic('M4 4h8v8H4z') + ic('M4 3v10l8.5-5z', 'dv__play') + ic('M11.4 3H13v10h-1.6zM3 3v10l7.4-5z') + '</div></div>' +
        '</div>' +
        '<div class="dv__tl"><span class="dv__hd"></span><div class="dv__rul"><span style="left:0">01:00:00:00</span><span style="left:25%">01:00:06:00</span><span style="left:50%">01:00:12:00</span><span style="left:75%">01:00:18:00</span></div>' +
          '<span class="dv__hd">V1</span><div class="dv__lane"><i class="dv__c v" style="left:1%;width:20.6%">A001_C014.mov</i><i class="dv__c v" style="left:21.8%;width:18.6%">Interview_B.mov</i><i class="dv__c v off" style="left:40.6%;width:24%">' + NAME + '</i><i class="dv__c v" style="left:64.8%;width:23%">A001_C022.mov</i></div>' +
          '<span class="dv__hd">A1</span><div class="dv__lane"><i class="dv__c a" style="left:1%;width:39.4%">Interview_B.wav</i><i class="dv__c a" style="left:40.6%;width:47.2%">' + NAME + '</i></div>' +
          '<span class="dv__hd">A2</span><div class="dv__lane"><i class="dv__c a" style="left:1%;width:86.8%">Music_bed.wav</i></div>' +
          '<i class="dv__phd"></i></div>' +
        '<div class="dv__pages"><span class="dv__brand">DaVinci Resolve 20</span><div class="dv__pg">' + pages + '</div><span></span></div>' +
      '</div>' +
      '<div class="moff__menu"><i>Cut</i><i>Copy</i><i class="dim">Paste</i><hr><i>Disable Clip</i><i class="moff__hit">Relink Clips…</i><i>Reveal in Media Pool</i><hr><i>Clip Attributes…</i></div>' +
      '<div class="moff__dlg"><div class="moff__bar">Relink Media</div><div class="moff__body"><p>1 clip is offline. Pick its folder or search the disks.</p>' +
        '<div class="moff__fold"><span>/Volumes/Client SSD/Exports</span><em>1 missing</em></div>' +
        '<ol class="moff__list"><li><span>FINAL.mov</span><em>no match</em></li><li><span>FINAL_v2.mov</span><em>no match</em></li><li><span>FINAL_REAL.mov</span><em>no match</em></li><li><span>' + NAME + '</span><em>found</em></li></ol>' +
        '<div class="moff__prog"><i></i></div></div>' +
        '<div class="moff__foot"><b>Cancel</b><b>Locate</b><b class="moff__go">Disk Search</b></div></div>' +
      '<i class="moff__cur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.9-6.5h6.1z"/></svg></i>';
    box.appendChild(o);
    var W = box.clientWidth, H = box.clientHeight, dv = $('.dv', o), frame = $('.dv__frame', o), cur = $('.moff__cur', o), menu = $('.moff__menu', o), rows = $$('.moff__list li', o);
    /* the frozen frame: once relinked the viewer shows it (the poster if the film had no picture yet) */
    var shot = null;
    try {
      if (fVid.readyState >= 2 && fVid.videoWidth) {
        var full = document.createElement('canvas'), vw = fVid.videoWidth, vhh = fVid.videoHeight; full.width = 640; full.height = Math.round(640 * vhh / vw);
        full.getContext('2d').drawImage(fVid, 0, 0, full.width, full.height); shot = full.toDataURL('image/jpeg', .82);
      }
    } catch (eS) { shot = null; }
    if (!shot && fw.poster) { shot = fw.poster; }
    /* the push: a transform that makes the viewer's frame cover the whole player, so pulling back from it to "none"
       reads as the camera leaving the film and finding the Resolve window around it */
    function push(on) {
      if (!on) { dv.style.transform = 'none'; return; }
      var a = o.getBoundingClientRect(), f = frame.getBoundingClientRect(); if (!f.width || !a.width) { return; }
      var k = o.clientWidth / a.width, s = Math.max(a.width / f.width, a.height / f.height);
      var tx = ((a.width - f.width * s) / 2 - (f.left - a.left) * s) * k, ty = ((a.height - f.height * s) / 2 - (f.top - a.top) * s) * k;
      dv.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
    }
    function rel(n) { var a = o.getBoundingClientRect(), b = n.getBoundingClientRect(); return [(b.left - a.left + b.width * .5) / a.width * 100, (b.top - a.top + b.height * .55) / a.height * 100]; }
    function relDv(n) {   /* inside the Resolve window: from its untransformed layout, so the aim holds while the camera still moves */
      var x = 0, y = 0, e = n, w = n.offsetWidth || n.getBoundingClientRect().width, h = n.offsetHeight || n.getBoundingClientRect().height;
      while (e && e !== dv) { x += e.offsetLeft || 0; y += e.offsetTop || 0; e = e.offsetParent; }
      return [(x + w * .5) / dv.offsetWidth * 100, (y + h * .55) / dv.offsetHeight * 100];
    }
    function at(p) { cur.style.left = p[0].toFixed(2) + '%'; cur.style.top = p[1].toFixed(2) + '%'; }
    function press() { cur.classList.remove('down'); void cur.offsetWidth; cur.classList.add('down'); }
    var clip = $('.dv__c.off', o), hit = $('.moff__hit', o), go = $('.moff__go', o), playB = $('.dv__play', o);
    var steps = [
      [0, function () {   /* a straight cut to his Media Offline frame (no glitch), held a beat, then the camera pulls back */
        holdScroll(true, function () { relink(true); }); pause(fVid); o.classList.add('is-snap'); push(true); o.classList.add('is-dv'); root.classList.add('is-moff');
        void dv.offsetWidth; o.classList.remove('is-snap'); }],
      [1000, function () { push(false); }],
      [1900, function () { at([97, 99]); o.classList.add('is-cur'); }],
      [1950, function () { at(relDv(clip)); }],
      [2600, function () {   /* right-click: the menu opens at the cursor, kept inside the frame */
        press(); var ow = o.clientWidth, oh = o.clientHeight, mw = menu.offsetWidth + 8, mh = menu.offsetHeight + 8;
        var mx = parseFloat(cur.style.left) / 100 * ow, my = parseFloat(cur.style.top) / 100 * oh, lft = mx + mw > ow - 6, up = my + mh > oh - 6;
        menu.style.left = clamp(lft ? mx - mw : mx + 4, 4, ow - mw) + 'px'; menu.style.top = clamp(up ? my - mh : my + 4, 4, oh - mh) + 'px';
        menu.style.transformOrigin = (lft ? '100% ' : '0 ') + (up ? '100%' : '0'); o.classList.add('is-menu'); }],
      [2900, function () { at(rel(hit)); }],
      [3300, function () { hit.classList.add('on'); press(); }],
      [3500, function () { o.classList.remove('is-menu'); o.classList.add('is-dlg'); }],
      [3750, function () { at(rel(go)); }],
      [4150, function () { press(); go.classList.add('on'); o.classList.add('is-search'); }],
      [4300, function () { go.classList.remove('on'); rows[0].className = 'try'; }],
      [4500, function () { rows[0].className = 'no'; rows[1].className = 'try'; }],
      [4700, function () { rows[1].className = 'no'; rows[2].className = 'try'; }],
      [4900, function () { rows[2].className = 'no'; rows[3].className = 'yes'; o.classList.add('is-found'); }],
      [5400, function () {   /* relinked: the clip turns blue, the viewer and the pool thumbnail get the picture back */
        o.classList.remove('is-dlg'); o.classList.add('is-fixed');
        if (shot) { frame.style.backgroundImage = 'url(' + shot + ')'; $('.dv__clip.off i', o).style.backgroundImage = 'url(' + shot + ')'; } }],
      [5600, function () { at(relDv(playB)); }],
      [6000, function () { press(); playB.classList.add('on'); }],
      [6150, function () { o.classList.remove('is-cur'); push(true); }],   /* push back into the viewer: it covers the player again */
      [7000, function () { relink(true); }]
    ];
    var t0 = performance.now(), k = 0, over = false;
    function relink(nice) {
      if (over) { return; } over = true;
      o.classList.add('is-out'); root.classList.remove('is-moff'); play(fVid); offBusy = false; holdScroll(false);
      if (nice || offTries >= 2) { offDone = true; }   /* cut short: it gets one more go the next time the film fills the screen */
      if (nice) { setTimeout(function () { toast('Relinked 1 of 1 clips · I fix these before you ever see them'); }, 300); }
      setTimeout(function () { if (o.parentNode) { o.parentNode.removeChild(o); } }, nice ? 600 : 300);
    }
    (function f(now) {
      if (over) { return; }
      var t = now - t0;
      if (!filmOn || filmT < .45 || document.hidden) { relink(false); return; }   /* scrolled away: tidy up, no gag half-way */
      while (k < steps.length && t >= steps[k][0]) { steps[k][1](); k++; }
      requestAnimationFrame(f);
    })(t0);
  }

  /* 9 v61 (2026-12-19) more surprises, all in the site's own look */
  /* 9a the phone shows Instagram's safe zones: click or tap it */
  (function () {
    var ph = $('.phone'), sc = $('.phone__screen'), told = false; if (!ph || !sc) { return; }
    ph.setAttribute('data-cursor', 'Safe zones');
    var g = el('div', 'safe'); g.setAttribute('aria-hidden', 'true');
    g.innerHTML = '<i class="safe__top"><b>Top UI</b></i><i class="safe__rail"><b>UI</b></i><i class="safe__bot"><b>Caption · handle</b></i><i class="safe__box"><b>Safe</b></i>';
    sc.appendChild(g);
    ph.addEventListener('click', function () {
      var on = ph.classList.toggle('is-safe');
      if (on && !told) { told = true; toast('Safe zones on · my captions never hide under the buttons'); }
    });
  })();

  /* 9b leave the page alone for 45 s: an old-TV "no signal" screensaver, the logo bounces and changes colour on every wall.
       Hitting a corner gets a toast. Any input brings the page back. */
  (function () {
    var IDLE = 45000, t = 0, on = false, box = null, lg = null, raf = 0, x = 0, y = 0, vx = 0, vy = 0, last = 0, W = 0, H = 0, w = 0, h = 0, k = 0;
    var C = ['#0000c4', '#111111', '#d62026', '#22b14c'];
    function arm() { clearTimeout(t); t = setTimeout(start, IDLE); }
    function start() {
      if (on || REDUCE || document.hidden || !lb.hidden || (crashEl && !crashEl.hidden) || root.classList.contains('is-moff')) { arm(); return; }
      on = true; box = el('div', 'ss'); box.setAttribute('aria-hidden', 'true');
      box.innerHTML = '<div class="ss__logo"><b>SAUGAT</b><span class="mono">NO SIGNAL · EDITS ON STANDBY</span></div><p class="ss__tip mono">Timeline idle · move to resume</p>';
      document.body.appendChild(box); lg = $('.ss__logo', box);
      W = innerWidth; H = innerHeight; w = lg.offsetWidth; h = lg.offsetHeight;
      x = Math.random() * Math.max(1, W - w); y = Math.random() * Math.max(1, H - h);
      var sp = PHONE ? 80 : 120; vx = sp; vy = sp * .78; last = performance.now();
      requestAnimationFrame(function () { if (box) { box.classList.add('on'); } });
      raf = requestAnimationFrame(step);
    }
    function step(now) {
      var dt = Math.min(.05, (now - last) / 1000), hx = false, hy = false; last = now;
      x += vx * dt; y += vy * dt;
      if (x <= 0) { x = 0; vx = Math.abs(vx); hx = true; } else if (x >= W - w) { x = W - w; vx = -Math.abs(vx); hx = true; }
      if (y <= 0) { y = 0; vy = Math.abs(vy); hy = true; } else if (y >= H - h) { y = H - h; vy = -Math.abs(vy); hy = true; }
      if (hx || hy) {
        k = (k + 1) % C.length; lg.style.color = C[k];
        var nearX = x < 8 || x > W - w - 8, nearY = y < 8 || y > H - h - 8;
        if (nearX && nearY) { lg.classList.remove('corner'); void lg.offsetWidth; lg.classList.add('corner'); toast('It hit the corner. You waited for that, didn’t you?'); }
      }
      lg.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      raf = requestAnimationFrame(step);
    }
    function back() {
      if (!on) { arm(); return; }
      on = false; cancelAnimationFrame(raf); var b = box; box = null; lg = null;
      b.classList.remove('on'); setTimeout(function () { if (b.parentNode) { b.parentNode.removeChild(b); } }, 450);
      arm();
    }
    ['mousemove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (ev) { addEventListener(ev, back, { passive: true }); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && on) { back(); } });
    arm();
  })();

  /* 9c scroll really fast and playback can't keep up: a "dropped frames" chip under the render bar (once every 20 s) */
  (function () {
    var lastY = scrollY, lastT = performance.now(), cool = 0, quiet = 0, hideT = 0, chip = el('div', 'drop mono');
    chip.setAttribute('aria-hidden', 'true'); document.body.appendChild(chip);
    document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('a, button, .rbar')) { quiet = performance.now() + 2500; } }, true);   /* jumps the site makes itself don't count */
    addEventListener('scroll', function () {
      var now = performance.now(), dy = Math.abs(scrollY - lastY), dt = now - lastT; lastY = scrollY; lastT = now;
      if (dt <= 0 || dt > 120 || now < cool || now < quiet || root.classList.contains('is-moff')) { return; }
      var v = dy / dt * 1000;
      if (v < (PHONE ? 7000 : 9000)) { return; }
      cool = now + 20000;
      chip.innerHTML = '<i></i>' + Math.round(v / 500) + ' dropped frames · playback resolution set to 1/4';
      chip.classList.add('on'); clearTimeout(hideT); hideT = setTimeout(function () { chip.classList.remove('on'); }, 2400);
    }, { passive: true });
  })();

  /* 9d select any text and it gets In / Out marks like a clip, with how long it would need on screen as a caption (15 characters a second) */
  (function () {
    var box = null, t = 0;
    function clear() { if (box && box.parentNode) { box.parentNode.removeChild(box); } box = null; }
    function caret(r, end) {
      var c = r.cloneRange(); c.collapse(!end);
      var n = end ? r.endContainer : r.startContainer, o = end ? r.endOffset : r.startOffset;
      if (n.nodeType === 3) {   /* one character next to the edge gives a real line box */
        var k = r.cloneRange();
        if (end && o > 0) { k.setStart(n, o - 1); k.setEnd(n, o); } else if (!end && o < n.length) { k.setStart(n, o); k.setEnd(n, o + 1); } else { k = c; }
        var ks = k.getClientRects(), q = ks[end ? ks.length - 1 : 0];
        if (q && q.height) { return { left: end ? q.right : q.left, right: end ? q.right : q.left, top: q.top, bottom: q.bottom, height: q.height }; }
      }
      var b = c.getBoundingClientRect(); return b && b.height && b.height < 80 ? { left: b.left, right: b.left, top: b.top, bottom: b.bottom, height: b.height } : null;
    }
    function paint() {
      var s = window.getSelection && getSelection(), txt = s ? String(s) : ''; clear();
      if (!txt.trim() || !s.rangeCount) { return; }
      var r = s.getRangeAt(0), a = r.commonAncestorContainer; a = a.nodeType === 1 ? a : a.parentElement;
      if (!a || (a.closest && a.closest('input, textarea, .crash, .lightbox, .moff'))) { return; }
      /* the marks sit at the two ends of the selection: caret rects, not the boxes of whole elements the range crosses */
      var f = caret(r, false), l = caret(r, true); if (!f || !l) { return; }
      var n = txt.replace(/\s+/g, ' ').trim().length, fr = Math.max(1, Math.round(n / 15 * 25)), s2 = Math.floor(fr / 25);
      var dur = '00:' + pad2(Math.floor(s2 / 60)) + ':' + pad2(s2 % 60) + ':' + pad2(fr % 25);
      box = el('div', 'io'); box.setAttribute('aria-hidden', 'true');
      var bi = el('i', 'io__in'), bo = el('i', 'io__out'), tg = el('span', 'io__dur mono');
      bi.innerHTML = '<b>IN</b>'; bo.innerHTML = '<b>OUT</b>'; tg.textContent = 'DUR ' + dur;
      bi.style.cssText = 'left:' + (f.left - 7).toFixed(1) + 'px;top:' + f.top.toFixed(1) + 'px;height:' + f.height.toFixed(1) + 'px';
      bo.style.cssText = 'left:' + (l.right + 1).toFixed(1) + 'px;top:' + l.top.toFixed(1) + 'px;height:' + l.height.toFixed(1) + 'px';
      tg.style.cssText = 'left:' + clamp(l.right - 60, 8, innerWidth - 130).toFixed(1) + 'px;top:' + (l.bottom + 8).toFixed(1) + 'px';
      box.appendChild(bi); box.appendChild(bo); box.appendChild(tg); document.body.appendChild(box);
    }
    function later() { clearTimeout(t); t = setTimeout(paint, 90); }
    document.addEventListener('selectionchange', later);
    addEventListener('scroll', function () { if (box) { later(); } }, { passive: true });
    addEventListener('resize', function () { if (box) { later(); } });
  })();

  /* 5 old habits: ⌘S / Ctrl+S "saves the project", ⌘Z has nothing to undo */
  document.addEventListener('keydown', function (e) {
    if (!(e.metaKey || e.ctrlKey) || e.altKey) { return; }
    var t = e.target, tg = t && t.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || (t && t.isContentEditable)) { return; }
    var k = (e.key || '').toLowerCase();
    if (k === 's') { e.preventDefault(); toast('✓ Project saved · old habit, right?'); }
    else if (k === 'z' && !e.shiftKey) { toast('Nothing to undo · every cut here is final'); }
  });

  /* 6 the logo's running timecode (time on the page at 25 fps), shown on hover */
  (function () {
    var tc = $('.logo__tc'), logo = $('.pill--logo'), iv = 0;
    if (!tc || !logo || !matchMedia('(hover: hover)').matches) { return; }
    function paint() { tc.textContent = tcode(); }
    logo.addEventListener('mouseenter', function () { paint(); iv = setInterval(paint, 40); });
    logo.addEventListener('mouseleave', function () { clearInterval(iv); });
  })();

  /* 7 leave the tab and the title keeps rolling */
  (function () {
    var title = document.title, msgs = ['▶ Still rolling…', '● Come back, the cut isn’t finished'], k = 0, iv = 0;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { document.title = msgs[0]; iv = setInterval(function () { k = 1 - k; document.title = msgs[k]; }, 2200); }
      else { clearInterval(iv); document.title = title; }
    });
  })();

  /* 8 a hello for anyone who opens the console */
  try {
    console.log('%c\n  ███ █▀█ █ █ ███ █▀█ ███\n  ▀▀█ █▀█ █ █ █ ▄ █▀█  █ \n  ███ ▀ ▀ ▀▀▀ ▀▀▀ ▀ ▀  ▀ \n', 'color:#0000c4;font-family:monospace');
    console.log('%cLooking under the hood? Same here. Say hi: ' + (S.email || '') + '\nTip: click anywhere to make a cut. Not too fast.', 'font-family:monospace;color:#555');
  } catch (eC) {}
})();
