/* "How it works", the FAQ and the quick picks in the contact card, all filled from content.js.
   Runs before main.js, so main.js picks up the [data-reveal] and [data-fx] parts like everything else. */
(() => {
  const S = window.SITE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ── How it works ── */
  const proc = $(".process");
  if (proc && S.process && S.process.steps?.length) {
    const P = S.process;
    proc.querySelectorAll("[data-process]").forEach((n) => {
      const k = n.dataset.process;
      n.textContent = k === "intro" ? (P.intro || "") : (P.title?.[+k] || "");
    });
    $(".process__steps", proc).innerHTML = P.steps.map((st, i) => `
      <li class="step" data-reveal style="transition-delay:${i * 90}ms">
        <span class="step__n" aria-hidden="true">${i + 1}</span>
        <h3 class="step__title">${esc(st.title)}</h3>
        <p class="step__text">${esc(st.text)}</p>
        ${st.note ? `<span class="step__note">${esc(st.note)}</span>` : ""}
      </li>`).join("");
  } else if (proc) proc.remove();

  /* ── FAQ: native <details>, with a smooth open/close ── */
  const faq = $(".faq");
  if (faq && S.faq?.length) {
    const list = $(".faq__list", faq);
    list.innerHTML = S.faq.map((f) => `
      <details class="qa" data-reveal>
        <summary>${esc(f.q)}<span class="qa__icon" aria-hidden="true"></span></summary>
        <div class="qa__a"><div><p>${esc(f.a)}</p></div></div>
      </details>`).join("");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.querySelectorAll(".qa").forEach((d) => {
      $("summary", d).addEventListener("click", (e) => {
        e.preventDefault();
        if (!d.open) {
          d.open = true;
          void d.offsetHeight;          // lay out the closed state first, so the opening animates
          d.classList.add("is-open");
        } else {
          d.classList.remove("is-open");
          setTimeout(() => { if (!d.classList.contains("is-open")) d.open = false; }, reduced ? 0 : 450);
        }
      });
    });
    const wa = $(".faq__wa", faq);
    if (wa) {
      if (S.whatsapp) wa.href = `https://wa.me/${encodeURIComponent(S.whatsapp)}`;
      else { wa.removeAttribute("target"); wa.textContent = "Send me a message"; }
    }
  } else if (faq) faq.remove();

  /* ── Contact card: tap what you need, it becomes the first line of the message ── */
  const chips = $(".cta__chips"), input = $(".cta__form input[name=msg]");
  if (chips && input && S.needs?.length) {
    const picked = new Set();
    const lead = /^Hi Saugat, I need [^.]*\.\s*/;
    chips.innerHTML = S.needs.map((n) => `<button type="button" class="cta__chip" aria-pressed="false">${esc(n)}</button>`).join("");
    chips.addEventListener("click", (e) => {
      const b = e.target.closest(".cta__chip");
      if (!b) return;
      const name = b.textContent;
      if (picked.has(name)) picked.delete(name); else picked.add(name);
      b.setAttribute("aria-pressed", picked.has(name));
      const rest = input.value.replace(lead, "");
      const names = S.needs.filter((n) => picked.has(n)).map((n) => (/^[A-Z]{2,}$/.test(n) ? n : n.toLowerCase())); // keep VSL in capitals
      const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];
      input.value = names.length ? `Hi Saugat, I need ${list}. ${rest}` : rest;
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
  } else if (chips) chips.remove();
})();
