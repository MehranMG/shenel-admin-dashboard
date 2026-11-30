/* =========================================================
   tooltips.js - tooltips page demos
   ---------------------------------------------------------
   Tooltips need no setup: Preline starts every .hs-tooltip on load.
     <button class="hs-tooltip [--placement:top] [--scope:window]">
       متن دکمه
       <span class="hs-tooltip-content tooltip tooltip-clay" role="tooltip"><span class="tooltip-inner">راهنما</span></span>
     </button>
   This file only adds the "copy" button whose tooltip text changes.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Copy button: tooltip text changes after copying ---------- */
  document.querySelectorAll(".js-copy").forEach((btn) => {
    const inner = btn.querySelector(".hs-tooltip-content .tooltip-inner");   /* keep a reference: Preline moves it to <body> */
    const original = inner?.textContent || "";
    const input = document.querySelector(btn.dataset.copyTarget);

    btn.addEventListener("click", async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(input.value); }
      catch { input.select(); ok = document.execCommand && document.execCommand("copy"); }   /* fallback for file:// */
      if (inner) inner.textContent = ok ? "کپی شد!" : "کپی نشد - دستی کپی کنید";
      btn.querySelector("i").className = ok ? "bi bi-clipboard-check" : "bi bi-clipboard-x";
      window.HSTooltip?.show(btn);
      setTimeout(() => {
        if (inner) inner.textContent = original;
        btn.querySelector("i").className = "bi bi-clipboard";
      }, 1800);
    });
  });

  /* demo links don't jump to the top */
  document.querySelectorAll('.term[href="#"]').forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));
})();
