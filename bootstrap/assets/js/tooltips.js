/* =========================================================
   tooltips.js - turns on Bootstrap tooltips (+ copy-button demo)
   ---------------------------------------------------------
   Bootstrap does NOT start tooltips automatically. Any page that uses
   data-bs-toggle="tooltip" needs this file (or the 3 lines below).
   (popovers.js does the same for popovers AND tooltips.)
   ========================================================= */
(function () {
  "use strict";

  if (!window.bootstrap) return;

  /* ---------- Turn on every tooltip on the page ---------- */
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => new bootstrap.Tooltip(el));

  /* ---------- Copy button: tooltip text changes after copying ---------- */
  document.querySelectorAll(".js-copy").forEach((btn) => {
    const tip = bootstrap.Tooltip.getOrCreateInstance(btn);
    const original = btn.getAttribute("data-bs-title");
    const input = document.querySelector(btn.dataset.copyTarget);

    btn.addEventListener("click", async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(input.value); }
      catch { input.select(); ok = document.execCommand && document.execCommand("copy"); }   /* fallback for file:// */
      tip.setContent({ ".tooltip-inner": ok ? "کپی شد!" : "کپی نشد - دستی کپی کنید" });
      btn.querySelector("i").className = ok ? "bi bi-clipboard-check" : "bi bi-clipboard-x";
      tip.show();
      setTimeout(() => {
        tip.setContent({ ".tooltip-inner": original });
        btn.querySelector("i").className = "bi bi-clipboard";
      }, 1800);
    });
  });

  /* demo links don't jump to the top */
  document.querySelectorAll('.term[href="#"]').forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));
})();
