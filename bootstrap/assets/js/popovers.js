/* =========================================================
   popovers.js - turns on Bootstrap popovers and tooltips
   ---------------------------------------------------------
   Bootstrap does NOT start popovers/tooltips automatically, so any page
   that uses them needs this file (or these few lines).

   Rich HTML content: put it in a <template id="..."> and point to it with
   data-bs-template-id="..." + data-bs-html="true" on the trigger.
   (Bootstrap's sanitizer still filters it, so only safe tags/attributes stay.)
   ========================================================= */
(function () {
  "use strict";

  if (!window.bootstrap) return;

  /* ---------- Popovers ---------- */
  document.querySelectorAll('[data-bs-toggle="popover"]').forEach((el) => {
    const options = {};
    const tplId = el.dataset.bsTemplateId;
    if (tplId) {
      const tpl = document.getElementById(tplId);
      if (tpl) options.content = () => tpl.innerHTML;
    }
    new bootstrap.Popover(el, options);
  });

  /* ---------- Tooltips ---------- */
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => new bootstrap.Tooltip(el));

  /* Demo links inside popovers / help text shouldn't jump to the top */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('.popover a[href="#"], .term[href="#"]');
    if (a) e.preventDefault();
  });
})();
