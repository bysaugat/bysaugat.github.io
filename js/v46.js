/* Saugat — v46 (2026-12-12). One file, no libraries. Text from content.js, videos from works.js. */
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
    v.preload = 'none'; v.dataset.src = w.loop || w.src; if (w.poster) { v.poster = w.poster; }
    return v;
  }
  function play(v) { if (!v) { return; } if (!v.getAttribute('src') && v.dataset.src) { v.src = v.dataset.src; } var p = v.play(); if (p && p.catch) { p.catch(function () {}); } }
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
  function setMenu(open) { menu.classList.toggle('open', open); menu.setAttribute('aria-hidden', open ? 'false' : 'true'); $$('.js-menu').forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); }); }
  $$('.js-menu').forEach(function (b) { b.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); }); });
  $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); if (!lb.hidden) { closeLB(); } } });
  var mtrack = $('.menu__track');
  [0, 1].forEach(function () { vert.slice(0, 8).forEach(function (w) { mtrack.appendChild(img(w.poster)); }); });

  var links = [];
  if (S.email) { links.push(['Email', 'mailto:' + S.email]); }
  if (S.whatsapp) { links.push(['WhatsApp', 'https://wa.me/' + S.whatsapp]); }
  if (S.instagram) { links.push(['Instagram', S.instagram]); }
  if (S.linkedin) { links.push(['LinkedIn', S.linkedin]); }
  [$('.menu__foot'), $('.card__links')].forEach(function (box) {
    links.forEach(function (l) { var a = el('a', null, l[0]); a.href = l[1]; if (!/^mailto/.test(l[1])) { a.target = '_blank'; a.rel = 'noopener'; } box.appendChild(a); });
  });

  /* ---------------------------------------------------------------- peek (one floating preview for every hover row) */
  var peek = $('.peek'), peekV = $('.peek video'), px = 0, py = 0, tx = 0, ty = 0, praf = 0;
  function bindPeek(node, w) {
    if (PHONE || !w) { return; }
    node.addEventListener('mouseenter', function () { peekV.dataset.src = w.loop || w.src; peekV.removeAttribute('src'); peekV.poster = w.poster || ''; play(peekV); peek.classList.add('on'); });
    node.addEventListener('mouseleave', function () { peek.classList.remove('on'); pause(peekV); });
  }
  if (!PHONE) {
    document.addEventListener('mousemove', function (e) {
      tx = e.clientX + 110; ty = e.clientY;
      if (!praf && peek.classList.contains('on')) { praf = requestAnimationFrame(function mv() {
        px += (tx - px) * .2; py += (ty - py) * .2;
        peek.style.left = px + 'px'; peek.style.top = py + 'px';
        praf = (Math.abs(tx - px) > .5 || Math.abs(ty - py) > .5) && peek.classList.contains('on') ? requestAnimationFrame(mv) : 0;
      }); }
    });
  }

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
  heroWorks.forEach(function (w, i) { var v = video(w); if (i === 0) { v.classList.add('on'); } screen.appendChild(v); heroVids.push(v); dots.appendChild(el('i', i === 0 ? 'on' : '')); });
  var noteL = $('.note--l p'), noteR = $('.note--r p'), idxL = $('.note--l .idx'), idxR = $('.note--r .idx');
  var typeTimer = null;
  function typeInto(node, text) {
    var i = 0, n = text.length, step = Math.max(1, Math.round(n / 28)), cur = el('span', 'cur');
    (function tick() { i = Math.min(n, i + step); node.textContent = text.slice(0, i); node.appendChild(cur); if (i < n) { typeTimer = setTimeout(tick, 16); } })();
  }
  var heroStep = -1, heroOn = true;
  function setStep(k) {
    if (k === heroStep) { return; }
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
    fit($('.word'), inner);
    fit($('.card__word'), inner - (PHONE ? 32 : 48));
  }

  /* ---------------------------------------------------------------- 2 film */
  var film = $('.film'), fw = bySlug[S.featured] || wide[0], fVid = null;
  if (fw) {
    fVid = $('.film__player video'); fVid.dataset.src = fw.loop || fw.src; if (fw.poster) { fVid.poster = fw.poster; }
    $('.film__client').textContent = 'Featured · ' + fw.client; $('.film__name').textContent = fw.name;
    $('.film__player').addEventListener('click', function () { openLB(fw); });
  } else { $('.film__box').hidden = true; }

  /* ---------------------------------------------------------------- 3a ring of reels (Elliot) */
  var reels = $('.reels'), orbit = $('.reels__orbit'), thumbs = [];
  vert.slice(0, PHONE ? 12 : 16).forEach(function (w) { var t = el('div', 'rthumb'); t.appendChild(img(w.poster)); orbit.appendChild(t); thumbs.push(t); });
  $('.reels__count').textContent = W.length + ' films and reels · ' + (S.clients || []).length + '+ brands · ' + (S.location || 'Nepal');
  function drawRing(p) {
    var w = orbit.clientWidth, h = orbit.clientHeight, cx = w / 2, cy = h / 2;
    var cw = (w - 2 * (PHONE ? 14 : w * .03)) / (PHONE ? 4 : 8);
    var rx = PHONE ? w * .34 : cw * 3.25, ry = PHONE ? h * .37 : h * .34;
    var out = smooth(.78, 1, p), grow = 1 + out * .9, n = thumbs.length;
    thumbs.forEach(function (t, i) {
      var a = i / n * Math.PI * 2 + p * Math.PI * .85 - Math.PI / 2, z = (Math.sin(a) + 1) / 2;
      var x = cx + Math.cos(a) * rx * grow, y = cy + Math.sin(a) * ry * grow, s = .72 + z * .4;
      t.style.transform = 'translate3d(' + (x - t.offsetWidth / 2).toFixed(1) + 'px,' + (y - t.offsetHeight / 2).toFixed(1) + 'px,0) scale(' + s.toFixed(3) + ')';
      t.style.opacity = ((.5 + z * .5) * (1 - out)).toFixed(3);
      t.style.zIndex = Math.round(z * 10);
    });
  }

  /* ---------------------------------------------------------------- 3b mosaic (Griflan) */
  var mosaic = $('.mosaic__grid');
  var BLOCK = [[[1, 3, 0, 6], [4, 2, 0, 3], [4, 2, 3, 3], [6, 3, 0, 6]], [[1, 3, 0, 6], [4, 3, 0, 6], [7, 2, 0, 3], [7, 2, 3, 3]]];
  var tiles = [];
  vert.slice(0, PHONE ? 8 : 12).forEach(function (w, i) {
    var b = el('button', 'tile'); b.type = 'button'; b.setAttribute('aria-label', 'Watch ' + w.client + ', ' + w.name + ' with sound');
    if (PHONE) { b.style.gridColumn = (i % 2 ? 3 : 1) + ' / span 2'; b.style.gridRow = (Math.floor(i / 2) * 6 + (i % 2 ? 4 : 1)) + ' / span 6'; }
    else { var q = BLOCK[Math.floor(i / 4) % 2][i % 4], r0 = Math.floor(i / 4) * 6 + 1; b.style.gridColumn = q[0] + ' / span ' + q[1]; b.style.gridRow = (r0 + q[2]) + ' / span ' + q[3]; }
    var m = el('div', 'tile__media'); m.appendChild(img(w.poster)); var v = video(w); m.appendChild(v); b.appendChild(m);
    b.appendChild(el('span', 'idx idx--blue tile__tag', w.client));
    b.appendChild(el('span', 'idx idx--paper tile__no', pad2(i + 1)));
    var cap = el('span', 'tile__cap'); cap.appendChild(el('b', null, w.name)); cap.appendChild(el('span', 'mono', dur(w.duration))); b.appendChild(cap);
    if (!PHONE) {
      b.addEventListener('mouseenter', function () { b.classList.add('play'); play(v); });
      b.addEventListener('mouseleave', function () { b.classList.remove('play'); pause(v); });
    }
    b.addEventListener('click', function () { openLB(w); });
    b._v = v; tiles.push(b); mosaic.appendChild(b);
  });
  if (PHONE && 'IntersectionObserver' in window) {
    var playing = [];
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var b = e.target;
        if (e.intersectionRatio > .65) { if (playing.indexOf(b) < 0) { playing.push(b); } b.classList.add('play'); play(b._v); }
        else { var k = playing.indexOf(b); if (k >= 0) { playing.splice(k, 1); } b.classList.remove('play'); pause(b._v); }
      });
      while (playing.length > 2) { var o = playing.shift(); o.classList.remove('play'); pause(o._v); }
    }, { threshold: [0, .65] });
    tiles.forEach(function (b) { tio.observe(b); });
  }

  /* ---------------------------------------------------------------- 3c index of all work */
  if (PHONE) { $('.index .sec-head__side').textContent = 'Tap any title to watch it with sound'; }
  W.forEach(function (w, i) {
    var li = el('li'), r = el('div', 'row'); r.setAttribute('role', 'button'); r.tabIndex = 0;
    r.appendChild(el('span', 'mono c1', pad2(i + 1)));
    r.appendChild(el('span', 'mono c2', w.client));
    r.appendChild(el('b', 'c3', w.name));
    r.appendChild(el('span', 'mono c4', PHONE ? dur(w.duration) : (w.w > w.h ? 'Film' : 'Reel') + ' · ' + dur(w.duration)));
    r.appendChild(el('span', 'mono c5 row__end', 'Watch ↗'));
    r.addEventListener('click', function () { openLB(w); });
    r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLB(w); } });
    bindPeek(r, w);
    li.appendChild(r); $('.rows--index').appendChild(li);
  });

  /* ---------------------------------------------------------------- 4 stats + logos */
  stats.forEach(function (s) {
    var d = el('div', 'stat'); d.setAttribute('data-r', '');
    var b = el('b'), n = el('span', 'count', '0'); n.dataset.to = s.value; b.appendChild(n); if (s.plus) { b.appendChild(el('sup', null, '+')); }
    d.appendChild(b); d.appendChild(el('span', 'mono', s.label)); $('.stats').appendChild(d);
  });
  (S.clients || []).forEach(function (n, i) { var li = el('li'); li.appendChild(el('span', 'mono', pad2(i + 1))); li.appendChild(el('b', null, n)); $('.logos').appendChild(li); });
  var you = el('li', 'you'), ya = el('a'); ya.href = '#contact'; ya.appendChild(el('span', 'mono', 'Next')); ya.appendChild(el('b', null, 'Your brand? →')); you.appendChild(ya); $('.logos').appendChild(you);

  /* ---------------------------------------------------------------- 5 services */
  ((S.services && S.services.items) || []).forEach(function (it, i) {
    var li = el('li'), r = el('div', 'row');
    r.appendChild(el('span', 'mono c1', pad2(i + 1)));
    r.appendChild(el('span', 'c2', it.value));
    r.appendChild(el('span', 'mono c3', it.text));
    r.appendChild(el('span', 'c4 row__end')).appendChild(el('span', 'idx', it.label));
    bindPeek(r, bySlug[it.video]);
    li.appendChild(r); $('.rows--services').appendChild(li);
  });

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

  /* ---------------------------------------------------------------- 8 faq */
  (S.faq || []).forEach(function (f, i) {
    var li = el('li'), b = el('button', 'row'); b.type = 'button'; b.setAttribute('aria-expanded', 'false');
    b.appendChild(el('span', 'mono c1', pad2(i + 1))); b.appendChild(el('span', 'c2', f.q)); b.appendChild(el('span', 'c3 row__end')).appendChild(el('i', 'plus'));
    var a = el('div', 'faq__a'), inner = el('div'); inner.appendChild(el('p', 'mono', f.a)); a.appendChild(inner);
    b.addEventListener('click', function () { var o = li.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    li.appendChild(b); li.appendChild(a); $('.rows--faq').appendChild(li);
  });

  /* ---------------------------------------------------------------- 9 contact */
  var track = $('.card__track');
  [0, 1].forEach(function () { vert.slice(0, 10).forEach(function (w) { track.appendChild(img(w.poster)); }); });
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
    (function f(now) { var p = clamp((now - t0) / D, 0, 1), out = ''; for (var i = 0; i < to.length; i++) { out += (to[i] === ' ' || i / to.length < p) ? to[i] : GLYPH[(Math.random() * GLYPH.length) | 0]; } n.textContent = out; if (p < 1) { requestAnimationFrame(f); } })(t0);
  }
  function count(n) {
    var to = parseFloat(n.dataset.to) || 0, t0 = performance.now(), D = 1300;
    (function f(now) { var p = clamp((now - t0) / D, 0, 1); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) { requestAnimationFrame(f); } })(t0);
  }
  if ('IntersectionObserver' in window && !REDUCE) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        var t = e.target; io.unobserve(t);
        if (t.classList.contains('scramble')) { scramble(t); } else { t.classList.add('in'); }
        $$('.count', t).forEach(count);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('[data-r], .scramble').forEach(function (n) { io.observe(n); });
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.target === hero) { heroOn = e.isIntersecting; if (heroOn) { play(heroVids[heroStep]); } else { pause(heroVids[heroStep]); } }
        if (e.target === film && fVid) { if (e.isIntersecting) { play(fVid); } else { pause(fVid); } }
      });
    });
    vio.observe(hero); vio.observe(film);
  } else {
    $$('[data-r]').forEach(function (n) { n.classList.add('in'); });
    $$('.count').forEach(function (n) { n.textContent = n.dataset.to; });
    if (fVid) { play(fVid); }
  }

  /* ---------------------------------------------------------------- scroll: one rAF per scroll frame, only on-screen parts */
  var vh = innerHeight, ticking = false;
  function prog(sec) { var r = sec.getBoundingClientRect(); return { p: clamp(-r.top / Math.max(1, r.height - vh), 0, 1), on: r.bottom > 0 && r.top < vh }; }
  function update() {
    ticking = false;
    var h = prog(hero);
    if (h.on) { hero.style.setProperty('--hp', h.p.toFixed(4)); setStep(Math.min(heroWorks.length - 1, Math.floor(h.p * heroWorks.length * .999))); }
    var f = prog(film);
    if (f.on) { film.style.setProperty('--fg', smooth(.22, .78, f.p).toFixed(4)); }
    var rr = prog(reels);
    if (rr.on) { drawRing(rr.p); }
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
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  var rt = 0;
  addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { vh = innerHeight; setVW(); fitAll(); update(); }, 120); });
  mqPhone.addEventListener && mqPhone.addEventListener('change', function () { location.reload(); });

  /* ---------------------------------------------------------------- intro (first visit of a session) */
  var intro = $('.intro'), seen = false;
  try { seen = sessionStorage.getItem('v46-intro') === '1'; sessionStorage.setItem('v46-intro', '1'); } catch (eS) {}
  function start() { setStep(0); fitAll(); update(); typeWord(); }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { fitAll(); update(); }); }
  if (seen || REDUCE || /[?&]skip/.test(location.search)) { intro.classList.add('gone'); start(); }
  else {
    var svg = $('.intro__rays'), NS = 'http://www.w3.org/2000/svg', rays = [];
    var ring = document.createElementNS(NS, 'circle'); ring.setAttribute('r', '20'); svg.appendChild(ring);
    for (var i = 0; i < 72; i++) {
      var a = i / 72 * Math.PI * 2, r1 = 22, r2 = 38 + ((i * 37) % 11) / 10 * 58, ln = document.createElementNS(NS, 'line');
      ln.setAttribute('x1', (Math.cos(a) * r1).toFixed(2)); ln.setAttribute('y1', (Math.sin(a) * r1).toFixed(2));
      ln.setAttribute('x2', (Math.cos(a) * r2).toFixed(2)); ln.setAttribute('y2', (Math.sin(a) * r2).toFixed(2));
      var len = r2 - r1; ln.style.strokeDasharray = len; ln.style.strokeDashoffset = len; svg.appendChild(ln); rays.push([ln, len, i]);
    }
    var pct = $('.intro__pct'), t0 = performance.now(), D = 1150;
    (function f(now) {
      var p = clamp((now - t0) / D, 0, 1), e = 1 - Math.pow(1 - p, 2.2);
      pct.textContent = ('00' + Math.round(e * 100)).slice(-3) + '%';
      rays.forEach(function (q) { var d = clamp(e * 1.6 - (q[2] % 9) / 18, 0, 1); q[0].style.strokeDashoffset = (q[1] * (1 - d)).toFixed(2); });
      if (p < 1) { requestAnimationFrame(f); return; }
      intro.classList.add('s');
      setTimeout(function () { intro.classList.add('done'); start(); }, 420);
      setTimeout(function () { intro.classList.add('gone'); }, 1250);
    })(t0);
  }
})();
