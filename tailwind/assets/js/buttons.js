/* =========================================================
   UI Kit - buttons page interactions
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;   /* toast helper from app.js */

  /* ---------- Loading demo ---------- */
  document.querySelectorAll(".js-loading").forEach((btn) => {
    const original = btn.innerHTML;
    btn.addEventListener("click", () => {
      btn.classList.add("is-loading");
      btn.setAttribute("aria-busy", "true");
      btn.innerHTML = `<span class="spinner-border" aria-hidden="true"></span> ${btn.dataset.loadingText || "..."}`;
      setTimeout(() => {
        btn.classList.remove("is-loading");
        btn.removeAttribute("aria-busy");
        btn.innerHTML = original;
        notify("با موفقیت ارسال شد");
      }, 1800);
    });
  });

  /* ---------- Segmented groups (single select) ---------- */
  document.querySelectorAll(".js-seg").forEach((group) => {
    group.addEventListener("click", (e) => {
      const seg = e.target.closest(".seg");
      if (!seg) return;
      group.querySelectorAll(".seg").forEach((s) => {
        s.classList.toggle("active", s === seg);
        s.setAttribute("aria-pressed", String(s === seg));
      });
    });
  });

  /* ---------- Like (heart) toggle ---------- */
  document.querySelectorAll(".js-like").forEach((btn) => {
    btn.addEventListener("click", () => {
      const on = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", String(on));
      btn.classList.toggle("is-on", on);
      btn.querySelector("i").className = on ? "bi bi-heart-fill" : "bi bi-heart";
    });
  });

  /* ---------- Simple on/off toggles (shuffle, repeat) ---------- */
  document.querySelectorAll(".js-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const on = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", String(on));
      btn.style.color = on ? "var(--c-coral-dk)" : "";
    });
  });

  /* ---------- Play / pause ---------- */
  document.querySelectorAll(".js-play").forEach((btn) => {
    btn.addEventListener("click", () => {
      const playing = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", String(playing));
      btn.setAttribute("aria-label", playing ? "توقف" : "پخش");
      btn.querySelector("i").className = playing ? "bi bi-pause-fill" : "bi bi-play-fill";
    });
  });
})();
