/* Saugat — v50 (2026-12-13). One file, no libraries. Reel walls play from atlas videos (assets/atlas, tools/build_atlas.py). Text from content.js, videos from works.js. */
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
  function play(v) { if (!v) { return; } wake(v); if (!v.getAttribute('src') && v.dataset.src) { v.src = v.dataset.src; } var p = v.play(); if (p && p.catch) { p.catch(function () {}); } }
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
    if (heroStep >= 0 && heroOn) { var hw = heroWorks[k], hc = PC[hw.slug]; asciiReveal(screen, (hc && hc.poster) || hw.poster, { dur: 760, cols: PHONE ? 22 : 26, bg: '#000' }); }
    heroStep = k;
    heroVids.forEach(function (v, i) { v.classList.toggle('on', i === k); if (i === k && heroOn) { play(v); } else { pause(v); } });
    $$('i', dots).forEach(function (d, i) { d.classList.toggle('on', i === k); });
    clearTimeout(typeTimer); idxL.textContent = '/0' + (k + 1); idxR.textContent = '0' + (k + 1);
    typeInto(noteL, NOTES[k][0]); noteR.textContent = NOTES[k][1];
  }
  var word = $('.word__in');
  String(word.getAttribute('data-word') || S.name || '').split('').forEach(function (c) { word.appendChild(el('span', null, c)); });
  function typeWord() {
    var ls = $$('span', word);
    ls.forEach(function (s, i) { setTimeout(function () { s.classList.add('in'); if (i === ls.length - 1) { s.classList.add('ghost'); setTimeout(function () { s.classList.remove('ghost'); }, 420); } }, REDUCE ? 0 : 90 + i * 85); });
  }
  /* giant wordmarks are fitted to the grid: exactly the 8 columns (or the card's inner width) */
  function fit(node, target) { node.style.fontSize = '100px'; var rg = document.createRange(); rg.selectNodeContents(node); var w = rg.getBoundingClientRect().width || 1; node.style.fontSize = (100 * target / w).toFixed(2) + 'px'; }
  function fitAll() {
    var pad = parseFloat(getComputedStyle($('.contact')).paddingLeft) || 0, inner = root.clientWidth - 2 * pad;
    var gpad = parseFloat(getComputedStyle(root).getPropertyValue('--pad')) || 0; if (/vw/.test(getComputedStyle(root).getPropertyValue('--pad'))) { gpad = gpad * root.clientWidth / 100; }
    fit($('.word'), root.clientWidth - 2 * gpad);
    fit($('.card__word'), inner - (mqPhone.matches ? 32 : 48));
    /* the phone always sits fully above SAUGAT, so no reel is ever hidden behind the name */
    var wd = $('.word'), stick = $('.hero__stick'), sr = stick.getBoundingClientRect(), wr = wd.getBoundingClientRect(), fsz = parseFloat(wd.style.fontSize) || 100;
    var cap = wr.bottom - sr.top - fsz * .76, H = stick.clientHeight;
    hero.style.removeProperty('--py'); hero.style.setProperty('--cap', cap.toFixed(0) + 'px');
    var ph = $('.phone').getBoundingClientRect().height, py0 = parseFloat(getComputedStyle(hero).getPropertyValue('--py')) / 100 * H;
    if (py0 + ph / 2 > cap - 16) { hero.style.setProperty('--py', Math.max(ph / 2 + 60, cap - 16 - ph / 2).toFixed(0) + 'px'); }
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
    v.preload = 'auto'; v.src = src; v.crossOrigin = 'anonymous'; return v;
  }
  /* calls fn whenever the video shows a new frame (falls back to every animation frame) */
  function onFrames(v, fn) {
    if (v.requestVideoFrameCallback) { (function loop() { v.requestVideoFrameCallback(function () { fn(); loop(); }); })(); return true; }
    return false;
  }

  /* ---------------------------------------------------------------- 1 opening: Elliot's ring, every reel playing */
  var opening = $('.opening'), ringBox = $('.opening__ring'), ring = [], ringVid = null, ringNew = true, ringOn = true, ringT0 = 0, ringP = 0;
  (function buildRing() {
    var meta = A && A.ring, slugs = meta ? meta.slugs : vert.map(function (w) { return w.slug; });
    var n = PHONE ? 12 : 16;
    slugs.slice(0, n).forEach(function (slug, i) {
      var w = bySlug[slug]; if (!w) { return; }
      var c = el('canvas', 'rthumb'); c.width = 180; c.height = 320; ringBox.appendChild(c);
      var t = { c: c, g: c.getContext('2d'), cell: i, w: w };
      if (!meta) { var im = new Image(); im.decoding = 'async'; im.onload = function () { t.g.drawImage(im, 0, 0, 180, 320); }; im.src = w.poster; }
      ring.push(t);
    });
    if (meta && meta.poster) {
      var sheet = new Image(); sheet.decoding = 'async';
      sheet.onload = function () { var sw = sheet.naturalWidth / meta.cols, sh = sheet.naturalHeight / meta.rows; ring.forEach(function (t) { if (!t.video) { t.g.drawImage(sheet, (t.cell % meta.cols) * sw, Math.floor(t.cell / meta.cols) * sh, sw, sh, 0, 0, 180, 320); } }); };
      sheet.src = meta.poster;
    }
    if (meta) {
      ringVid = atlasVideo(meta.file);
      ringVid.addEventListener('loadeddata', function () { ring.forEach(function (t) { t.video = true; }); ringNew = true; });
      ringNew = !onFrames(ringVid, function () { ringNew = true; });
      ringVid._cols = meta.cols; ringVid._rows = meta.rows;
    }
  })();
  function ringSize() {
    var w = ringBox.clientWidth, h = ringBox.clientHeight;
    var tw = PHONE ? Math.min(w * .15, h * .085) : Math.min(w * .068, h * .112);
    ring.forEach(function (t) { t.c.style.width = tw + 'px'; t.c.style.height = (tw * 16 / 9) + 'px'; });
    return { w: w, h: h, tw: tw, th: tw * 16 / 9 };
  }
  var RG = null;
  function drawRingFrame(now) {
    if (!RG) { RG = ringSize(); }
    var n = ring.length, cx = RG.w / 2, cy = RG.h / 2;
    var rx = PHONE ? RG.w * .40 : Math.min(RG.w * .41, RG.h * .78), ry = PHONE ? RG.h * .36 : RG.h * .35;
    var since = (now - ringT0) / 1000, out = smooth(.45, 1, ringP), grow = 1 + out * .8;
    var spin = since * .05 + ringP * Math.PI * .9;
    ring.forEach(function (t, i) {
      var appear = REDUCE ? 1 : smooth(0, 1, (since - i * .045) / 1.1);   /* fly out from the centre, one after another */
      var a = i / n * Math.PI * 2 + spin - Math.PI / 2, z = (Math.sin(a) + 1) / 2;
      var r = (.25 + .75 * appear) * grow;
      var x = cx + Math.cos(a) * rx * r - RG.tw / 2, y = cy + Math.sin(a) * ry * r - RG.th / 2;
      var s = (.74 + z * .42) * (.6 + .4 * appear), turn = -Math.cos(a) * 26;
      t.c.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) perspective(700px) rotateY(' + turn.toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')';
      t.c.style.opacity = (appear * (.82 + .18 * z) * (1 - out)).toFixed(3);
      t.c.style.zIndex = 10 + Math.round(z * 10);
    });
    if (ringVid && ringNew && ringVid.readyState >= 2) {
      ringNew = !ringVid.requestVideoFrameCallback;
      var cw = ringVid.videoWidth / ringVid._cols, chh = ringVid.videoHeight / ringVid._rows;
      ring.forEach(function (t) { t.g.drawImage(ringVid, (t.cell % ringVid._cols) * cw, Math.floor(t.cell / ringVid._cols) * chh, cw, chh, 0, 0, 180, 320); });
    }
    $('.opening__center').style.opacity = (1 - smooth(.5, .9, ringP)).toFixed(3);
    if (mark) { mark.style.opacity = (1 - smooth(.2, .8, ringP)).toFixed(3); mark.style.transform = 'translate(-50%, calc(-50% - ' + (ringP * 8).toFixed(2) + 'vh))'; }
  }
  var ringRaf = 0;
  function ringLoop(now) { ringRaf = 0; if (!ringOn) { return; } drawRingFrame(now); ringRaf = requestAnimationFrame(ringLoop); }
  function ringStart() { if (!ringRaf && ringOn) { ringRaf = requestAnimationFrame(ringLoop); } if (ringVid && ringOn) { play(ringVid); } }

  /* the three title lines type in with scrambled letters, Elliot style; my name ends in italic serif */
  function typeLines() {
    $$('.sline').forEach(function (n, li) {
      var to = n.getAttribute('data-text'), D = 700, t0 = performance.now() + li * 260;
      n.textContent = ''; var live = n.appendChild(el('span', 'scr__ghost', to)).appendChild(el('span', 'scr__live')); n.classList.add('scr');
      (function f(now) {
        var p = REDUCE ? 1 : clamp((now - t0) / D, 0, 1), out = '';
        if (p <= 0) { requestAnimationFrame(f); return; }
        for (var i = 0; i < to.length; i++) { var q = i / to.length; out += to[i] === ' ' ? ' ' : (q < p ? to[i] : (q < p + .25 ? GLYPH[(Math.random() * GLYPH.length) | 0] : '')); }
        live.textContent = out;
        if (p < 1) { requestAnimationFrame(f); return; }
        n.classList.remove('scr'); n.textContent = to;
        var k = to.indexOf(S.name || 'Saugat');
        if (k >= 0) { n.textContent = ''; n.appendChild(document.createTextNode(to.slice(0, k))); n.appendChild(el('em', null, to.substr(k, (S.name || 'Saugat').length))); n.appendChild(document.createTextNode(to.slice(k + (S.name || 'Saugat').length))); }
      })(performance.now());
    });
  }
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
    var vid = null, src = null, srcW = 1, srcH = 1, fresh = false, ready = false, hasRVFC = false, drawn = false;
    var still = new Image(); still.decoding = 'async';
    still.onload = function () { if (src !== vid || !vid) { src = still; srcW = still.naturalWidth; srcH = still.naturalHeight; ready = true; fresh = true; document.body.classList.add('gl'); glOn = true; } };
    function prime() {
      if (vid) { return; }
      if (mMeta.poster) { still.src = mMeta.poster; }
      vid = atlasVideo(mMeta.file); hasRVFC = onFrames(vid, function () { fresh = true; });
      vid.addEventListener('loadeddata', function () { src = vid; srcW = vid.videoWidth; srcH = vid.videoHeight; ready = true; fresh = true; document.body.classList.add('gl'); glOn = true; });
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
      var live = src === vid && !hasRVFC;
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
      start: function () { prime(); on = true; drawn = false; lastY = scrollY; if (vid.paused) { play(vid); } if (!raf) { raf = requestAnimationFrame(frame); } },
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
  var process = $('.process'), stageNo = $('.stage__no'), stageNote = $('.stage__note'), procStep = -1;
  function setProc(k) {
    if (k === procStep) { return; } procStep = k;
    stepEls.forEach(function (li, i) { li.classList.toggle('on', i === k); });
    stageNo.textContent = pad2(k + 1); stageNote.textContent = procSteps[k] ? procSteps[k].note : '';
  }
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
  if ('IntersectionObserver' in window && !REDUCE) {
    var io = new IntersectionObserver(function (es) {
      var k = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        var t = e.target; io.unobserve(t);
        if (t.classList.contains('scramble') && !t.hasAttribute('data-r')) { scramble(t); }
        else { t.style.setProperty('--d', (Math.min(k, 7) * .07).toFixed(2) + 's'); k++; t.classList.add('in'); if (t.classList.contains('sec-head__side')) { typeMono(t); } }
        $$('.count', t).forEach(count);
      });
    }, { rootMargin: '0px 0px 4% 0px' });
    $$('[data-r]').forEach(function (n) { io.observe(n); });
    $$('.scramble').forEach(function (n) { if (!n.closest('[data-r]')) { io.observe(n); } });
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.target === hero && e.isIntersecting) { heroVids.forEach(wake); }
        if (e.target === film) { film.classList.toggle('live', e.isIntersecting); if (e.isIntersecting) { wake(fVid); } }
        if (e.target === long && e.isIntersecting) { wake(lVid); }
        if (e.target === hero) { heroOn = e.isIntersecting; if (heroOn) { play(heroVids[heroStep]); } else { pause(heroVids[heroStep]); } }
        if (e.target === film && fVid) { if (e.isIntersecting) { play(fVid); } else { pause(fVid); } }
        if (e.target === opening) { ringOn = e.isIntersecting; if (ringOn) { if (started) { ringStart(); } } else if (ringVid) { pause(ringVid); } }
        if (e.target === mosaicSec && LENS) { if (e.isIntersecting) { LENS.start(); } else { LENS.stop(); } }
        if (e.target === long && lVid) { if (e.isIntersecting) { play(lVid); } else { pause(lVid); } }
        if (e.target === drum) { drumOn = e.isIntersecting; if (drumOn) { drumStart(); } }
      });
    }, { rootMargin: '10% 0px' });
    if (LENS) { var pio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { LENS.prime(); pio.disconnect(); } }, { rootMargin: '140% 0px' }); pio.observe(mosaicSec); }
    vio.observe(hero); vio.observe(film); vio.observe(opening); vio.observe(mosaicSec); vio.observe(long); vio.observe(drum);
    /* the film headline rises once its section is well on screen */
    var fio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { film.classList.add('in'); fio.disconnect(); if (fw) { asciiReveal($('.film__player'), fw.poster, { dur: 1400, bg: '#111' }); } } }); }, { rootMargin: '0px 0px -45% 0px' });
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
  var vh = innerHeight, ticking = false;
  function prog(sec) { var r = sec.getBoundingClientRect(); return { p: clamp(-r.top / Math.max(1, r.height - vh), 0, 1), on: r.bottom > 0 && r.top < vh }; }
  function update() {
    ticking = false;
    var h = prog(hero);
    if (h.on) { hero.style.setProperty('--hp', h.p.toFixed(4)); setStep(Math.min(heroWorks.length - 1, Math.floor(h.p * heroWorks.length * .999))); }
    var f = prog(film);
    if (f.on) { filmT = f.p; filmGo(); }
    var lr = long.getBoundingClientRect();
    if (lr.bottom > 0 && lr.top < vh) { longT = clamp((vh - lr.top) / (vh * .95), 0, 1); longGo(); }
    var o = prog(opening);
    if (o.on) { ringP = o.p; }
    if (!PHONE) {
      var pr = prog(process);
      if (pr.on) { process.style.setProperty('--pp', pr.p.toFixed(4)); setProc(Math.min(procSteps.length - 1, Math.floor(pr.p * procSteps.length * .999))); }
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
    film.style.setProperty('--fg', inOut(clamp((p - .24) / .46, 0, 1)).toFixed(4));
    film.style.setProperty('--fx', outQuint(clamp((p - .8) / .2, 0, 1)).toFixed(4));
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
    if (!longAsc && longC > .12 && lw) { longAsc = true; asciiReveal($('.long__player'), LF.poster || lw.poster, { dur: 1600, bg: '#0b0b0d' }); }
    if (longC !== longT) { longRaf = requestAnimationFrame(longTick); }
  }
  function longGo() { if (!longRaf) { longRaf = requestAnimationFrame(longTick); } }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  var rt = 0;
  addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { vh = innerHeight; setVW(); fitAll(); RG = null; DR = null; update(); }, 120); });
  /* crossing the phone breakpoint (a phone turned sideways) re-lays the wall instead of reloading the page */
  if (mqPhone.addEventListener) { mqPhone.addEventListener('change', function () { placeTiles(); setVW(); fitAll(); RG = null; update(); }); }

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
    var g = c.getContext('2d'); g.scale(dpr, dpr); g.fillStyle = o.bg || '#0b0b0d'; g.fillRect(0, 0, Wd, Hd);
    host.appendChild(c);
    var finished = false;
    function done() { if (finished) { return; } finished = true; c.classList.add('out'); setTimeout(function () { if (c.parentNode) { c.parentNode.removeChild(c); } }, 800); }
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
      var D = o.dur || 1200, t0 = performance.now(), shown = false;
      (function f(now) {
        var p = clamp((now - t0) / D, 0, 1), a = p / .6;
        g.fillStyle = o.bg || '#0b0b0d'; g.fillRect(0, 0, Wd, Hd);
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
    new IntersectionObserver(function (es) { dOn = es[0].isIntersecting; if (dOn && !dRaf) { dLastY = -1; dTick(); } }).observe(dith);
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
    }, { rootMargin: '-50% 0px -50% 0px' });
    $$('main > section[data-name]').forEach(function (sec) { dio.observe(sec); });
  }

  /* ---------------------------------------------------------------- intro (Josué): "Hi, I'm Saugat." types on black, the page wipes up, a hand-drawn S draws itself */
  var intro = $('.intro'), seen = false, mark = $('.opening__mark');
  try { seen = sessionStorage.getItem('v50-intro') === '1'; sessionStorage.setItem('v50-intro', '1'); } catch (eS) {}
  var started = false;
  function start() {
    if (started) { return; } started = true;
    setStep(0); fitAll(); update(); ringT0 = performance.now(); ringStart(); typeLines(); typeWord();
    if (mark) { requestAnimationFrame(function () { mark.classList.add('drawn'); }); }
  }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fitReady); setTimeout(fitReady, 2500); } else { fitReady(); }
  function finishIntro() {
    if (intro.classList.contains('done')) { return; }
    intro.classList.add('done'); start();
    setTimeout(function () { intro.classList.add('gone'); }, 1100);
  }
  if (seen || REDUCE || /[?&]skip/.test(location.search)) { intro.classList.add('gone'); start(); }
  else {
    var itxt = $('.intro__txt'), msg = 'Hi, I’m ' + (S.name || 'Saugat') + '.', ic = 0;
    $('.intro__skip').addEventListener('click', finishIntro);
    setTimeout(function typeNext() {
      if (intro.classList.contains('done')) { return; }
      ic++; itxt.textContent = msg.slice(0, ic);
      if (ic < msg.length) { setTimeout(typeNext, msg[ic - 1] === ',' ? 190 : 42 + Math.random() * 48); }
      else { intro.classList.add('typed'); setTimeout(finishIntro, 560); }
    }, 420);
  }
})();
