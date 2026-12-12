/* Portfolio interactions — plain JS, no build step. Text lives in content.js, work list in works.js. */
(() => {
  const SITE = window.SITE || {};
  const info = SITE.workInfo || {};
  const WORKS = (window.WORKS || []).map((w, i) => ({ ...w, ...(info[w.slug] || {}), _i: i }))
    .sort((a, b) => (info[a.slug]?.order ?? 1e3 + a._i) - (info[b.slug]?.order ?? 1e3 + b._i));
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - t, 4);
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const finePointer = matchMedia("(pointer: fine)").matches;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isVertical = (w) => (w.h || 16) >= (w.w || 9);
  const bySlug = (slug) => WORKS.find((w) => w.slug === slug);

  function makeVideo(src, poster, { autoplay = false } = {}) {
    const v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    v.preload = autoplay ? "auto" : "none";
    if (poster) v.poster = poster;
    if (src) v.dataset.src = src;
    return v;
  }
  const load = (v) => { if (v.dataset.src && !v.src) v.src = v.dataset.src; };
  const play = (v) => { load(v); const p = v.play(); if (p) p.catch(() => {}); };

  /* ── Text from content.js ── */
  const fill = (attr, obj) => $$(`[data-${attr}]`).forEach((n) => {
    const key = n.dataset[attr];
    const val = Array.isArray(obj) ? obj[+key] : obj?.[key];
    if (val != null) n.textContent = val;
  });
  fill("site", SITE); fill("hero", SITE.hero); fill("cta", SITE.cta); fill("services", SITE.services);
  fill("skills", SITE.skillsTitle); fill("about", SITE.about?.title);
  $(".year").textContent = new Date().getFullYear();
  if (SITE.fullName) document.title = `${SITE.fullName} — ${SITE.role || "Video Editor"}`;

  /* ── Clients marquee ── */
  const clients = SITE.clients || [];
  if (clients.length) {
    const track = $(".clients__track");
    const row = clients.map((c) => `<span>${esc(c)}</span>`).join("");
    track.innerHTML = row.repeat(Math.max(2, Math.ceil(8 / clients.length)) * 2);
  } else $(".clients").remove();

  /* ── Kinetic word tiles on a curved wall ── */
  const STYLES = { cut: "k-cut", rise: "k-rise", captions: "k-captions", glow: "k-glow", kinetic: "k-kinetic",
    colour: "k-colour", color: "k-colour", sound: "k-sound", story: "k-story", shine: "k-shine", motion: "k-motion" };
  const FALLBACK = ["k-rise", "k-glow", "k-kinetic", "k-colour", "k-story", "k-shine", "k-motion", "k-cut"];
  const chars = (w) => [...w].map((c, i) => `<span class="ch" style="--i:${i}">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("");
  function tileHTML(word, i) {
    const cls = STYLES[word.toLowerCase()] || FALLBACK[i % FALLBACK.length];
    if (cls === "k-sound") return `<span class="kw k-sound">${esc(word)}<span class="eq">${"<i></i>".repeat(5).replace(/<i>/g, (m, o) => `<i style="--i:${o}">`)}</span></span>`;
    const inner = ["k-rise", "k-kinetic", "k-story"].includes(cls) ? chars(word) : esc(word);
    return `<span class="kw ${cls}" data-t="${esc(word)}">${inner}</span>`;
  }
  const curve = $(".curve"), curveTrack = $(".curve__track");
  const words = SITE.skills?.length ? SITE.skills : ["Edit"];
  function buildTiles() {
    // two identical halves, so sliding by exactly half loops without a seam (css: .curve__track)
    const reps = Math.max(1, Math.ceil((innerWidth * 1.2) / (words.length * 210)));
    const half = Array.from({ length: reps }, () => words).flat().map((w, i) => `<div class="tile">${tileHTML(w, i % words.length)}</div>`).join("");
    curveTrack.innerHTML = half + half;
    curveTrack.style.setProperty("--dur", `${Math.round(reps * words.length * 4.5)}s`);
  }
  buildTiles();

  /* ── Stats ── */
  const stats = $(".stats");
  (SITE.stats || []).forEach((s) => stats.append(el("div", "stat", `<b><span class="num" data-to="${esc(s.value)}">0</span>${s.plus ? "<sup>+</sup>" : ""}</b><span>${esc(s.label)}</span>`)));

  /* ── Services bento ── */
  const ICONS = {
    reel: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 8h18M3 16h18M8 3v5M16 3v5M8 16v5M16 16v5"/></svg>',
    motion: '<svg viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 17.5l9 5 9-5" opacity=".5"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/></svg>',
    wave: '<svg viewBox="0 0 24 24"><path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 7v10M21 12h0"/></svg>',
  };
  const bento = $(".bento");
  const svc = SITE.services?.items || [];
  svc.forEach((s, i) => {
    const c = el("button", "bento__card",
      `<div><div class="bento__label">${esc(s.label)}</div><div class="bento__value">${esc(s.value)}</div></div>
       <div class="bento__foot"><span class="bento__icon">${ICONS[s.icon] || ICONS.spark}</span><p class="bento__text">${esc(s.text)}</p></div>`);
    c.type = "button";
    const sw = s.video && bySlug(s.video);
    if (sw?.type === "video") { const v = makeVideo(sw.loop || sw.src, sw.poster); v.className = "bento__video"; c.prepend(v); c.classList.add("has-video"); }
    const activate = () => { $$(".bento__card").forEach((x) => x.classList.toggle("is-active", x === c)); syncBentoVideos(); };
    c.addEventListener("mouseenter", activate); c.addEventListener("focus", activate); c.addEventListener("click", activate);
    bento.append(c);
  });
  bento.children[Math.min(2, svc.length - 1)]?.classList.add("is-active");

  let bentoOn = false;
  function syncBentoVideos() {
    $$(".bento__card").forEach((card) => {
      const v = $(".bento__video", card); if (!v) return;
      if (bentoOn && card.classList.contains("is-active")) play(v); else v.pause();
    });
  }
  if (!matchMedia("(min-width: 1001px)").matches) {
    // stacked cards: whichever card crosses the middle of the screen becomes the playing one
    const mid = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { $$(".bento__card").forEach((x) => x.classList.toggle("is-active", x === e.target)); syncBentoVideos(); }
    }), { rootMargin: "-45% 0px -45% 0px" });
    $$(".bento__card").forEach((c) => mid.observe(c));
  }

  /* ── About: scrubbed paragraph, experience, tools ── */
  const scrub = $(".scrub");
  scrub.innerHTML = (SITE.about?.text || "").split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(" ");
  const scrubWords = $$(".w", scrub);
  const xp = $(".xp");
  (SITE.experience || []).forEach((x) => {
    const li = el("li", "", `<span class="xp__period">${esc(x.period)}</span><h3 class="xp__role">${esc(x.role)} <span>· ${esc(x.company)}</span></h3><p class="xp__text">${esc(x.text)}</p>`);
    li.setAttribute("data-reveal", ""); xp.append(li);
  });
  $(".tools").innerHTML = (SITE.tools || []).map((t) => `<span>${esc(t)}</span>`).join("");
  const portrait = $(".portrait");   // About no longer has a portrait (2026-12-12); kept safe if it comes back
  if (portrait && SITE.photo) { const img = new Image(); img.src = SITE.photo; img.alt = SITE.fullName || ""; portrait.prepend(img); $(".portrait__initial")?.remove(); $(".orb--c")?.remove(); }
  else if (portrait) $(".portrait__initial").textContent = (SITE.name || "S")[0];

  /* ── CTA links + form ── */
  const links = [];
  if (SITE.email) links.push(`<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>`);
  if (SITE.whatsapp) links.push(`<a href="https://wa.me/${esc(SITE.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>`);
  if (SITE.instagram) links.push(`<a href="${esc(SITE.instagram)}" target="_blank" rel="noopener">Instagram</a>`);
  if (SITE.linkedin) links.push(`<a href="${esc(SITE.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`);
  $(".cta__links").innerHTML = links.join("");
  $(".cta__form").addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = e.target.msg.value.trim();
    location.href = `mailto:${SITE.email || ""}?subject=${encodeURIComponent("New project enquiry")}&body=${encodeURIComponent(msg)}`;
  });

  /* ── Lightbox ── */
  const lb = $(".lightbox"), lbMedia = $(".lightbox__media"), lbCap = $(".lightbox__caption");
  function openWork(w) {
    if (!w) return;
    lbMedia.innerHTML = "";
    if (w.type === "video") {
      const v = document.createElement("video");
      v.src = w.src; v.poster = w.poster || ""; v.controls = true; v.autoplay = true; v.playsInline = true;
      lbMedia.append(v); v.play().catch(() => {});
    } else { const img = new Image(); img.src = w.src; img.alt = w.title || ""; lbMedia.append(img); }
    lbCap.innerHTML = `${w.client ? `<em>${esc(w.client)}</em>` : ""}${esc(w.title || "")}`;
    lb.hidden = false; requestAnimationFrame(() => lb.classList.add("is-open"));
    document.body.style.overflow = "hidden";
  }
  function closeWork() {
    lb.classList.remove("is-open"); document.body.style.overflow = "";
    setTimeout(() => { lb.hidden = true; lbMedia.innerHTML = ""; }, 400);
  }
  $(".lightbox__close").addEventListener("click", closeWork);
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target === lbMedia) closeWork(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) closeWork(); });

  /* ── Brand films: every wide (16:9) video, in an app-style window with tabs (the hero itself is js/orbit.js) ── */
  const fanCards = [];
  const featureEl = $(".feature");
  const wide = WORKS.filter((w) => w.type === "video" && !isVertical(w));
  const first = bySlug(SITE.featured);
  if (first && wide.includes(first)) { wide.splice(wide.indexOf(first), 1); wide.unshift(first); }
  if (featureEl && wide.length) {
    const player = $(".feature__player", featureEl), fv = $("video", player), tabsEl = $(".feature__tabs", featureEl);
    let current = null;
    const show = (w, autoplay) => {
      current = w;
      $(".feature__client", featureEl).textContent = w.client || "Brand film";
      $(".feature__name", featureEl).textContent = w.title || "";
      $$(".feature__tab", tabsEl).forEach((t) => t.setAttribute("aria-selected", t.dataset.slug === w.slug));
      // the preview is the light 6-second loop on every screen; click = the full film with sound
      fv.pause();
      if (fv.getAttribute("src")) { fv.removeAttribute("src"); fv.load(); }
      fv.dataset.src = w.loop || w.src;
      fv.poster = w.poster || "";
      if (autoplay) play(fv);
    };
    wide.forEach((w) => {
      const t = el("button", "feature__tab", esc(w.client || w.title || "Film"));
      t.type = "button"; t.setAttribute("role", "tab"); t.dataset.slug = w.slug;
      t.addEventListener("click", () => show(w, true));
      tabsEl.append(t);
    });
    if (wide.length < 2) tabsEl.remove();
    show(wide[0], false);
    player.addEventListener("click", () => { fv.pause(); openWork(current); });
  } else if (featureEl) featureEl.remove();

  /* ── Selected work: every reel on one strip that drifts slowly left → right (CSS animation, no JS per frame) ── */
  const strip = $(".strip"), stripTrack = $(".strip__track");
  const REELS = WORKS.filter((w) => w.type !== "video" || isVertical(w));
  const stripCards = [];
  if (REELS.length) {
    const card = (w) => {
      const c = el("button", "strip__card");
      c.type = "button";
      c.setAttribute("aria-label", `Watch ${w.client || ""} ${w.title || ""} with sound`.replace(/\s+/g, " "));
      const media = w.type === "video" ? makeVideo(w.loop || w.src, null) : Object.assign(new Image(), { loading: "lazy", src: w.src, alt: w.title || "" });
      if (media.tagName === "VIDEO") media.dataset.poster = w.poster || "";
      c.append(media);
      c.addEventListener("click", () => openWork(w));
      stripTrack.append(c);
      stripCards.push(c);
    };
    // each half holds at least 10 cards (wider than any screen), then the half repeats once for a seamless loop
    const reps = Math.max(1, Math.ceil(10 / REELS.length));
    const half = Array.from({ length: reps }, () => REELS).flat();
    [...half, ...half].forEach(card);
    stripTrack.style.setProperty("--dur", `${half.length * 4.5}s`); // about 4.5 s per reel: calm but not sleepy
  } else {
    strip.innerHTML = '<p class="work__hint">Add videos to the "best work" folder and run "Update my work" to fill this section.</p>';
  }
  // Reels drift in from the left edge. Loading only when a card was 120 px away left the edge cards black (the
  // still and the clip both arrived late, 2026-12-12). Now: every card's still image is set as soon as the strip
  // is near (small JPGs, the same few files repeat), a clip starts downloading half a screen before its card
  // comes in, and plays just before it shows; cards that leave only pause (they keep their loaded clip).
  const cardNear = new IntersectionObserver((es) => es.forEach((e) => {
    const v = $("video", e.target);
    if (v && e.isIntersecting && v.dataset.src && !v.src) { v.preload = "auto"; load(v); }
  }), { root: strip, rootMargin: "0px 60%" });   // root = the strip: it clips its cards, so the page could never see them early
  const cardObs = new IntersectionObserver((es) => es.forEach((e) => {
    const v = $("video", e.target);
    if (!v) return;
    if (e.isIntersecting) { if (!document.hidden && lb.hidden) play(v); }
    else v.pause();
  }), { root: strip, rootMargin: "0px 160px" });
  const stripNear = new IntersectionObserver((es) => es.forEach((e) => {   // a screen away: stills + early loading
    stripCards.forEach((c) => {
      const v = $("video", c);
      if (e.isIntersecting) {
        if (v?.dataset.poster) { v.poster = v.dataset.poster; delete v.dataset.poster; }
        cardNear.observe(c);
      } else cardNear.unobserve(c);
    });
  }), { rootMargin: "900px 0px" });
  stripNear.observe(strip);
  const stripOn = new IntersectionObserver((es) => es.forEach((e) => {   // on screen: drift and play
    strip.classList.toggle("is-on", e.isIntersecting);
    stripCards.forEach((c) => {
      if (e.isIntersecting) cardObs.observe(c);
      else { cardObs.unobserve(c); $("video", c)?.pause(); }
    });
  }), { rootMargin: "200px 0px" });
  stripOn.observe(strip);

  /* ── CTA phone ── */
  const phoneVideo = $(".phone video");
  const phoneWork = bySlug(SITE.phoneVideo) || WORKS.filter(isVertical)[1] || WORKS[0];
  if (phoneWork?.type === "video") { phoneVideo.dataset.src = phoneWork.loop || phoneWork.src; phoneVideo.poster = phoneWork.poster || ""; phoneVideo.muted = true; }
  else $(".phone").style.display = "none";

  /* ── Play/pause videos by visibility ── */
  const inView = new Map();
  const vis = new IntersectionObserver((entries) => entries.forEach((en) => {
    const t = en.target;
    inView.set(t, en.isIntersecting);
    if (t === curve) { curve.classList.toggle("is-on", en.isIntersecting); return; }
    if (t === bento) { bentoOn = en.isIntersecting; syncBentoVideos(); return; }
    if (t === scrub) return;
    $$("video", t).forEach((v) => (en.isIntersecting && !v.dataset.still ? play(v) : v.pause()));
  }), { rootMargin: "300px" });
  [$(".feature__player"), $(".cta__visual"), curve, scrub, bento].forEach((n) => n && vis.observe(n));
  document.addEventListener("visibilitychange", () => $$("video").forEach((v) => {
    if (document.hidden) v.pause();
    else if (!v.dataset.still && (v.closest(".lightbox") || inView.get(v.closest(".feature__player, .cta__visual")) || (strip.classList.contains("is-on") && v.closest(".strip__card") && v.src) || (bentoOn && v.closest(".bento__card.is-active")))) play(v);
  }));

  /* ── Reveal on scroll + count-up ── */
  const rev = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("is-in"); rev.unobserve(en.target);
    $$(".num", en.target).forEach((n) => {
      const to = parseFloat(n.dataset.to) || 0, start = performance.now();
      if (!/^\d+(\.\d+)?$/.test(n.dataset.to)) { n.textContent = n.dataset.to; return; }
      (function step(now) { const t = clamp((now - start) / 1600); n.textContent = Math.round(to * ease(t)); if (t < 1) requestAnimationFrame(step); })(start);
    });
  }), { threshold: 0.15 });
  $$("[data-reveal]").forEach((n) => rev.observe(n));

  /* ── Nav: active link + mobile menu ── */
  const navLinks = $$(".nav__links a");
  const secObs = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  ["work", "services", "about", "contact"].forEach((id) => document.getElementById(id) && secObs.observe(document.getElementById(id)));
  const burger = $(".nav__burger");
  const toggleMenu = (open) => { document.body.classList.toggle("menu-open", open); burger.setAttribute("aria-expanded", open); $(".menu").setAttribute("aria-hidden", !open); };
  burger.addEventListener("click", () => toggleMenu(!document.body.classList.contains("menu-open")));
  $$(".menu a").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));

  /* ── About paragraph: words light up as you scroll (runs only on scroll, only while it is on screen) ── */
  let lastOn = -1, ticking = false;
  const scrubUpdate = () => {
    ticking = false;
    if (!inView.get(scrub)) return;
    const r = scrub.getBoundingClientRect(), vh = innerHeight;
    const on = Math.round(clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3)) * scrubWords.length);
    if (on !== lastOn) { scrubWords.forEach((w, i) => w.classList.toggle("on", i < on)); lastOn = on; }
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(scrubUpdate); } }, { passive: true });

  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(buildTiles, 150); });
})();
