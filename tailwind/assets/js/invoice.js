/* =========================================================
   invoice.js - invoice.html only
   Printing uses the browser's print dialog; "Save as PDF" is
   one of its destinations. Print styles are in apps.css (@media print).
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  document.querySelectorAll(".js-print").forEach((btn) => btn.addEventListener("click", () => window.print()));
  document.querySelector(".js-send")?.addEventListener("click", () => notify("فاکتور به ایمیل مشتری فرستاده شد (نمونه)"));   /* DEMO: call your API */
})();
