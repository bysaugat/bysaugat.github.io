/* Before / after: one video holds the raw footage (top half) and the final edit (bottom half) of the
   same ten seconds, so the two can never drift apart. A canvas draws the edit, then the raw footage
   up to the divider. Drag anywhere on the frame (vertical swipes still scroll the page on phones).
   It only draws while it's on screen. */
(() => {
  const frame = document.querySelector(".ba__frame");
  if (!frame) return;
  const canvas = frame.querySelector(".ba__canvas");
  const handle = frame.querySelector(".ba__handle");
  const range = frame.querySelector(".ba__range");
  const ctx = canvas.getContext("2d", { alpha: false });
  const small = matchMedia("(max-width: 700px)").matches;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  let split = 0.5, W = 1, H = 1, dpr = 1, source = null, inView = false, touched = false, hinted = false;

  const poster = new Image();
  poster.onload = () => { if (!source) { source = poster; draw(); } };
  poster.src = frame.dataset.poster;

  const v = document.createElement("video");
  v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = "none";
  v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
  v.style.cssText = "position:absolute;left:0;top:0;width:2px;height:2px;opacity:0.01;pointer-events:none";
  frame.appendChild(v);
  const src = small ? frame.dataset.src.replace(".mp4", "-sm.mp4") : frame.dataset.src;
  const hasRVFC = "requestVideoFrameCallback" in HTMLVideoElement.prototype;
  const onFrame = () => { if (v.readyState >= 2) { source = v; draw(); } if (hasRVFC && inView) v.requestVideoFrameCallback(onFrame); };
  let raf = 0;
  const loop = () => { onFrame(); raf = inView && !v.paused ? requestAnimationFrame(loop) : 0; };

  function size() {
    const r = frame.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    draw();
  }
  new ResizeObserver(size).observe(frame);

  function draw() {
    handle.style.transform = `translateX(${(split * W).toFixed(1)}px)`;
    if (!source) return;
    const sw = source === v ? v.videoWidth : poster.naturalWidth, sh = (source === v ? v.videoHeight : poster.naturalHeight);
    if (!sw || !sh) return;
    const cw = canvas.width, ch = canvas.height;
    if (source === v) {
      const half = sh / 2;
      ctx.drawImage(v, 0, half, sw, half, 0, 0, cw, ch);                        // final edit, full frame
      const x = Math.round(split * cw);
      if (x > 0) ctx.drawImage(v, 0, 0, sw * split, half, 0, 0, x, ch);       // raw footage up to the divider
    } else {
      const half = sh / 2;
      ctx.drawImage(poster, 0, half, sw, half, 0, 0, cw, ch);
      const x = Math.round(split * cw);
      if (x > 0) ctx.drawImage(poster, 0, 0, sw * split, half, 0, 0, x, ch);
    }
  }

  function setSplit(p, fromUser) {
    split = clamp(p, 0.02, 0.98);
    range.value = Math.round(split * 100);
    if (fromUser) touched = true;
    draw();
  }

  // drag anywhere on the frame; touch-action: pan-y (CSS) keeps vertical scrolling on phones
  let dragging = false;
  const toSplit = (e) => (e.clientX - frame.getBoundingClientRect().left) / W;
  frame.addEventListener("pointerdown", (e) => { dragging = true; frame.setPointerCapture?.(e.pointerId); setSplit(toSplit(e), true); });
  frame.addEventListener("pointermove", (e) => {
    if (dragging) setSplit(toSplit(e), true);
    else if (e.pointerType === "mouse") setSplit(toSplit(e), true); // mouse: the divider follows the cursor
  });
  const stop = () => (dragging = false);
  frame.addEventListener("pointerup", stop); frame.addEventListener("pointercancel", stop);
  range.addEventListener("input", () => setSplit(range.value / 100, true)); // keyboard

  // one gentle sweep the first time it comes on screen, so people see it moves
  function hint() {
    if (hinted || touched || reduced) return;
    hinted = true;
    const t0 = performance.now(), D = 2200;
    (function step(now) {
      if (touched) return;
      const t = clamp((now - t0) / D);
      setSplit(0.5 + Math.sin(t * Math.PI * 2) * 0.28 * (1 - t * 0.3), false);
      if (t < 1) requestAnimationFrame(step); else setSplit(0.5, false);
    })(t0);
  }

  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (inView) {
      if (!v.src) v.src = src;
      const p = v.play(); if (p) p.catch(() => {});
      if (hasRVFC) v.requestVideoFrameCallback(onFrame); else if (!raf) raf = requestAnimationFrame(loop);
      if (e.intersectionRatio > 0.5) hint();
    } else v.pause();
  }, { threshold: [0, 0.55] }).observe(frame);
  v.addEventListener("playing", () => { if (!hasRVFC && !raf && inView) raf = requestAnimationFrame(loop); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) v.pause(); else if (inView) v.play().catch(() => {}); });
})();
