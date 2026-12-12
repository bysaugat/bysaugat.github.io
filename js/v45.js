/* Saugat — v45 (2026-12-12). One file, no libraries. Text comes from content.js, videos from works.js. */
(function () {
  'use strict';
  var S = window.SITE || {}, W = (window.WORKS || []).slice();
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (txt !== undefined && txt !== null) { e.textContent = txt; } return e; };
  var PHONE = matchMedia('(max-width: 760px)').matches;
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------------------------------------------------------------- text from content.js */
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

  function video(w, cls) {
    var v = el('video', cls); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = 'none'; v.dataset.src = w.loop || w.src; if (w.poster) { v.poster = w.poster; }
    return v;
  }
  function play(v) { if (!v) { return; } if (!v.getAttribute('src') && v.dataset.src) { v.src = v.dataset.src; } var p = v.play(); if (p && p.catch) { p.catch(function () {}); } }
  function pause(v) { if (v && !v.paused) { v.pause(); } }

  /* ---------------------------------------------------------------- lightbox */
  var lb = $('.lightbox');
  function openLB(w) {
    var m = $('.lightbox__media', lb); m.innerHTML = '';
    var v = el('video'); v.src = w.src; v.controls = true; v.autoplay = true; v.playsInline = true; v.setAttribute('playsinline', ''); if (w.poster) { v.poster = w.poster; }
    m.appendChild(v); $('.lightbox__cap', lb).textContent = w.client + ' — ' + w.name;
    lb.hidden = false; document.documentElement.style.overflow = 'hidden';
    var p = v.play(); if (p && p.catch) { p.catch(function () {}); }
  }
  function closeLB() { lb.hidden = true; $('.lightbox__media', lb).innerHTML = ''; document.documentElement.style.overflow = ''; }
  $('.lightbox__x').addEventListener('click', closeLB);
  lb.addEventListener('click', function (e) { if (e.target === lb) { closeLB(); } });

  /* ---------------------------------------------------------------- menu */
  var menu = $('.menu');
  function setMenu(open) { menu.classList.toggle('open', open); menu.setAttribute('aria-hidden', open ? 'false' : 'true'); $$('.js-menu').forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); }); }
  $$('.js-menu').forEach(function (b) { b.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); }); });
  $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); if (!lb.hidden) { closeLB(); } } });

  /* links (menu foot + contact card) */
  var links = [];
  if (S.email) { links.push(['Email', 'mailto:' + S.email]); }
  if (S.whatsapp) { links.push(['WhatsApp', 'https://wa.me/' + S.whatsapp]); }
  if (S.instagram) { links.push(['Instagram', S.instagram]); }
  if (S.linkedin) { links.push(['LinkedIn', S.linkedin]); }
  [$('.menu__foot'), $('.card__links')].forEach(function (box) {
    links.forEach(function (l) { var a = el('a', null, l[0]); a.href = l[1]; if (!/^mailto/.test(l[1])) { a.target = '_blank'; a.rel = 'noopener'; } box.appendChild(a); });
  });

  /* ---------------------------------------------------------------- hero: phone + notes + wordmark */
  var hero = $('.hero');
  var heroWorks = (S.heroVideos || []).map(function (s) { return bySlug[s]; }).filter(function (w) { return w && w.h > w.w; });
  vert.forEach(function (w) { if (heroWorks.length < 3 && heroWorks.indexOf(w) < 0) { heroWorks.push(w); } });
  heroWorks = heroWorks.slice(0, 3);
  var tools = (S.tools || []).slice(0, 2).join(' · ');
  var stats = S.stats || [];
  var statLine = stats.map(function (s) { return s.value + (s.plus ? '+' : '') + ' ' + s.label; }).join(' · ');
  var NOTES = [
    [(S.role || 'Video editor & motion designer') + ' from ' + (S.location || 'Nepal') + '. ' + ((S.hero && S.hero.text) || ''), statLine],
    ['Hooks in the first second, pacing that never drops, captions that land on the beat. Cut for retention, not just for looks.', 'Reels · TikTok · Shorts · brand ads'],
    ['Motion graphics, colour and sound, all in one place. You send the footage, I send back something ready to post.', tools || 'After Effects · DaVinci Resolve']
  ];
  var screen = $('.phone__screen'), dots = $('.phone__steps'), heroVids = [];
  heroWorks.forEach(function (w, i) {
    var v = video(w); if (i === 0) { v.classList.add('on'); } screen.appendChild(v); heroVids.push(v);
    dots.appendChild(el('i', i === 0 ? 'on' : ''));
  });
  var noteL = $('.note--l p'), noteR = $('.note--r p'), idxL = $('.note--l .note__idx'), idxR = $('.note--r .note__idx');
  var typeTimer = null;
  function typeInto(node, text, done) {
    var i = 0, n = text.length, step = Math.max(1, Math.round(n / 28));
    node.textContent = '';
    var cur = el('span', 'cur');
    (function tick() {
      i = Math.min(n, i + step);
      node.textContent = text.slice(0, i); node.appendChild(cur);
      if (i < n) { typeTimer = setTimeout(tick, 16); } else if (done) { done(); }
    })();
  }
  var heroStep = -1, heroOn = true;
  function setStep(k) {
    if (k === heroStep) { return; }
    heroStep = k;
    heroVids.forEach(function (v, i) { v.classList.toggle('on', i === k); if (i === k && heroOn) { play(v); } else { pause(v); } });
    $$('i', dots).forEach(function (d, i) { d.classList.toggle('on', i === k); });

    clearTimeout(typeTimer);
    idxL.textContent = '/0' + (k + 1); idxR.textContent = '0' + (k + 1);
    typeInto(noteL, NOTES[k][0]);
    noteR.textContent = NOTES[k][1];
  }

  /* the name types in letter by letter; the last letter waits in grey for a beat (Neurotrace) */
  var word = $('.word__in');
  String(word.getAttribute('data-word') || S.name || '').split('').forEach(function (c) { word.appendChild(el('span', null, c)); });
  function typeWord() {
    var ls = $$('span', word);
    ls.forEach(function (s, i) {
      setTimeout(function () { s.classList.add('in'); if (i === ls.length - 1) { s.classList.add('ghost'); setTimeout(function () { s.classList.remove('ghost'); }, 420); } }, REDUCE ? 0 : 90 + i * 85);
    });
  }

  /* ---------------------------------------------------------------- film */
  var film = $('.film'), fw = bySlug[S.featured] || wide[0], fVid = null;
  if (fw) {
    fVid = $('.film__player video'); fVid.dataset.src = fw.loop || fw.src; if (fw.poster) { fVid.poster = fw.poster; }
    $('.film__client').textContent = 'Featured · ' + fw.client; $('.film__name').textContent = fw.name;
    $('.film__player').addEventListener('click', function () { openLB(fw); });
  } else { $('.film__box').hidden = true; }

  /* ---------------------------------------------------------------- stats */
  var sr = $('.stats__row');
  stats.forEach(function (s) {
    var d = el('div', 'stat'); d.setAttribute('data-r', '');
    var b = el('b'); var n = el('span', 'count', '0'); n.dataset.to = s.value; b.appendChild(n);
    if (s.plus) { b.appendChild(el('sup', null, '+')); }
    d.appendChild(b); d.appendChild(el('span', 'mono', s.label)); sr.appendChild(d);
  });

  /* ---------------------------------------------------------------- work grid */
  var cases = $('.cases'), nCol = PHONE ? 2 : 3, cols = [];
  for (var c = 0; c < nCol; c++) { cols.push(cases.appendChild(el('div', 'cases__col'))); }
  vert.forEach(function (w, i) {
    var b = el('button', 'case'); b.type = 'button'; b.setAttribute('aria-label', 'Watch ' + w.client + ', ' + w.name + ' with sound'); b.setAttribute('data-r', '');
    var m = el('div', 'case__media');
    var img = el('img'); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.src = w.poster; m.appendChild(img);
    var v = video(w); m.appendChild(v);
    m.appendChild(el('span', 'case__tag', w.client));
    m.appendChild(el('span', 'case__no', (i < 9 ? '0' : '') + (i + 1)));
    b.appendChild(m);
    var cap = el('div', 'case__cap'); cap.appendChild(el('b', null, w.name)); cap.appendChild(el('span', 'mono', 'Reel / ' + (w.client || ''))); b.appendChild(cap);
    if (!PHONE) {
      b.addEventListener('mouseenter', function () { b.classList.add('play'); play(v); });
      b.addEventListener('mouseleave', function () { b.classList.remove('play'); pause(v); });
    }
    b.addEventListener('click', function () { openLB(w); });
    b._v = v;
    cols[i % nCol].appendChild(b);
  });
  /* phones: the reel most in view plays (at most two at once) */
  if (PHONE && 'IntersectionObserver' in window) {
    var playing = [];
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var b = e.target;
        if (e.intersectionRatio > 0.65) { if (playing.indexOf(b) < 0) { playing.push(b); } b.classList.add('play'); play(b._v); }
        else { var k = playing.indexOf(b); if (k >= 0) { playing.splice(k, 1); } b.classList.remove('play'); pause(b._v); }
      });
      while (playing.length > 2) { var o = playing.shift(); o.classList.remove('play'); pause(o._v); }
    }, { threshold: [0, 0.65] });
    $$('.case').forEach(function (b) { io2.observe(b); });
  }

  /* ---------------------------------------------------------------- services (hover rows + peek) */
  var peek = $('.peek'), peekV = $('.peek video'), sv = (S.services && S.services.items) || [];
  sv.forEach(function (it, i) {
    var li = el('li'); li.setAttribute('data-r', '');
    var r = el('div', 'row');
    r.appendChild(el('span', 'mono', '0' + (i + 1)));
    r.appendChild(el('span', 'row__name', it.value));
    r.appendChild(el('span', 'mono row__text', it.text));
    r.appendChild(el('span', 'mono row__tag', it.label));
    li.appendChild(r); $('.rows--services').appendChild(li);
    var w = bySlug[it.video];
    if (w && !PHONE) {
      r.addEventListener('mouseenter', function () { peekV.dataset.src = w.loop || w.src; peekV.removeAttribute('src'); peekV.poster = w.poster || ''; play(peekV); peek.classList.add('on'); });
      r.addEventListener('mouseleave', function () { peek.classList.remove('on'); pause(peekV); });
    }
  });
  if (!PHONE) {
    var px = 0, py = 0, tx = 0, ty = 0, raf = 0;
    document.addEventListener('mousemove', function (e) {
      tx = e.clientX + 120; ty = e.clientY;
      if (!raf && peek.classList.contains('on')) { raf = requestAnimationFrame(function mv() {
        px += (tx - px) * .18; py += (ty - py) * .18;
        peek.style.left = px + 'px'; peek.style.top = py + 'px';
        raf = (Math.abs(tx - px) > .5 || Math.abs(ty - py) > .5) && peek.classList.contains('on') ? requestAnimationFrame(mv) : 0;
      }); }
    });
  }

  /* ---------------------------------------------------------------- process */
  ((S.process && S.process.steps) || []).forEach(function (s, i) {
    var li = el('li', 'step'); li.setAttribute('data-r', ''); li.style.transitionDelay = (i * 0.08) + 's';
    var top = el('div', 'step__top'); top.appendChild(el('span', 'mono step__no', '0' + (i + 1))); top.appendChild(el('span', 'mono step__note', s.note));
    li.appendChild(top); li.appendChild(el('h3', null, s.title)); li.appendChild(el('p', 'mono', s.text));
    $('.steps__list').appendChild(li);
  });

  /* ---------------------------------------------------------------- clients */
  (S.clients || []).forEach(function (n, i) {
    var li = el('li'); li.appendChild(el('span', 'mono', (i < 9 ? '0' : '') + (i + 1))); li.appendChild(el('b', null, n));
    $('.clients__grid').appendChild(li);
  });

  /* ---------------------------------------------------------------- about */
  var at = $('.about__text'), atText = at.textContent; at.textContent = '';
  atText.split(/\s+/).forEach(function (wd) { at.appendChild(el('span', 'w', wd)); at.appendChild(document.createTextNode(' ')); });
  var aWords = $$('.w', at);
  (S.tools || []).forEach(function (t) { $('.about__tools').appendChild(el('span', null, t)); });
  (S.experience || []).forEach(function (x) {
    var li = el('li'), r = el('div', 'row');
    r.appendChild(el('span', 'mono', x.period));
    var mid = el('div'); mid.appendChild(el('b', null, x.role + ' · ' + x.company)); mid.appendChild(el('small', null, x.text)); r.appendChild(mid);
    li.appendChild(r); $('.rows--xp').appendChild(li);
  });

  /* ---------------------------------------------------------------- faq */
  (S.faq || []).forEach(function (f, i) {
    var li = el('li'); li.setAttribute('data-r', '');
    var b = el('button', 'row'); b.type = 'button'; b.setAttribute('aria-expanded', 'false');
    b.appendChild(el('span', 'mono', '0' + (i + 1))); b.appendChild(el('span', 'row__q', f.q)); b.appendChild(el('i', 'plus'));
    var a = el('div', 'faq__a'), inner = el('div'); inner.appendChild(el('p', 'mono', f.a)); a.appendChild(inner);
    b.addEventListener('click', function () { var o = li.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    li.appendChild(b); li.appendChild(a); $('.rows--faq').appendChild(li);
  });

  /* ---------------------------------------------------------------- contact card */
  var track = $('.card__track'), stripWorks = vert.slice(0, 10);
  [0, 1].forEach(function () { stripWorks.forEach(function (w) { var im = el('img'); im.src = w.poster; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; track.appendChild(im); }); });
  var chosen = [];
  (S.needs || []).forEach(function (n) {
    var b = el('button', null, n); b.type = 'button';
    b.addEventListener('click', function () { var k = chosen.indexOf(n); if (k >= 0) { chosen.splice(k, 1); } else { chosen.push(n); } b.classList.toggle('on', k < 0); });
    $('.chips').appendChild(b);
  });
  $('.ask').addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('.ask input').value.trim();
    var body = (chosen.length ? 'I need: ' + chosen.join(', ') + '\n\n' : '') + msg;
    location.href = 'mailto:' + (S.email || '') + '?subject=' + encodeURIComponent('New project') + '&body=' + encodeURIComponent(body);
  });

  /* ---------------------------------------------------------------- reveal, counters, scramble */
  var GLYPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ/#%*0123456789';
  function scramble(n) {
    var to = n.getAttribute('data-text') || n.textContent, t0 = performance.now(), D = 750;
    (function f(now) {
      var p = clamp((now - t0) / D, 0, 1), out = '';
      for (var i = 0; i < to.length; i++) { out += (to[i] === ' ' || i / to.length < p) ? to[i] : GLYPH[(Math.random() * GLYPH.length) | 0]; }
      n.textContent = out; if (p < 1) { requestAnimationFrame(f); }
    })(t0);
  }
  function count(n) {
    var to = parseFloat(n.dataset.to) || 0, t0 = performance.now(), D = 1300;
    (function f(now) { var p = clamp((now - t0) / D, 0, 1), e = 1 - Math.pow(1 - p, 3); n.textContent = Math.round(to * e); if (p < 1) { requestAnimationFrame(f); } })(t0);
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
    /* hero / film videos only play while their section is on screen */
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.target === hero) { heroOn = e.isIntersecting; var v = heroVids[heroStep]; if (heroOn) { play(v); } else { pause(v); } }
        if (e.target === film && fVid) { if (e.isIntersecting) { play(fVid); } else { pause(fVid); } }
      });
    });
    vio.observe(hero); vio.observe(film);
  } else {
    $$('[data-r]').forEach(function (n) { n.classList.add('in'); });
    $$('.count').forEach(function (n) { n.textContent = n.dataset.to; });
    if (fVid) { play(fVid); }
  }

  /* ---------------------------------------------------------------- scroll: one rAF per scroll frame */
  var vh = innerHeight, ticking = false;
  function prog(sec) { var r = sec.getBoundingClientRect(); return { p: clamp(-r.top / Math.max(1, r.height - vh), 0, 1), r: r }; }
  function update() {
    ticking = false;
    var h = prog(hero);
    if (h.r.bottom > 0 && h.r.top < vh) {
      hero.style.setProperty('--hp', h.p.toFixed(4));
      setStep(Math.min(heroWorks.length - 1, Math.floor(h.p * heroWorks.length * 0.999)));
    }
    var f = prog(film);
    if (f.r.bottom > 0 && f.r.top < vh) {
      film.style.setProperty('--fp', f.p.toFixed(4));
      film.style.setProperty('--fg', smooth(0.22, 0.78, f.p).toFixed(4));
    }
    if (!PHONE && !REDUCE) {
      var wr = cases.getBoundingClientRect();
      if (wr.bottom > 0 && wr.top < vh) {
        var wp = clamp((vh - wr.top) / (vh + wr.height), 0, 1);
        cols[1].style.transform = 'translate3d(0,' + (-wp * 160).toFixed(1) + 'px,0)';
        cols[2].style.transform = 'translate3d(0,' + (-wp * 60).toFixed(1) + 'px,0)';
      }
    }
    var ar = at.getBoundingClientRect();
    if (ar.bottom > 0 && ar.top < vh) {
      var ap = clamp((vh * 0.85 - ar.top) / (ar.height + vh * 0.35), 0, 1), k = Math.round(ap * aWords.length);
      aWords.forEach(function (w, i) { w.classList.toggle('in', i < k); });
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', function () { vh = innerHeight; onScroll(); });

  /* ---------------------------------------------------------------- intro (first visit of a session) */
  var intro = $('.intro'), seen = false;
  try { seen = sessionStorage.getItem('v45-intro') === '1'; sessionStorage.setItem('v45-intro', '1'); } catch (eS) {}
  function start() { setStep(0); update(); typeWord(); }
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
