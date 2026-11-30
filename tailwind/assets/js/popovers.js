/* =========================================================
   popovers.js - popovers page demos
   ---------------------------------------------------------
   Popovers are Preline tooltips that open on click (or focus / hover):
     <button class="hs-tooltip [--trigger:click] [--placement:top] [--scope:window]">
       متن دکمه
       <span class="hs-tooltip-content popover popover-clay" role="tooltip">
         <span class="popover-header">عنوان</span><span class="popover-body">متن</span>
       </span>
     </button>
   Rich HTML content: put it in a <template id="..."> and leave an empty
   <span class="popover-body" data-template="..."></span> - this file copies it in.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Fill popovers from <template> ---------- */
  document.querySelectorAll(".popover-body[data-template]").forEach((body) => {
    const tpl = document.getElementById(body.dataset.template);
    if (tpl) body.replaceChildren(tpl.content.cloneNode(true));
  });

  /* Demo links inside popovers / help text shouldn't jump to the top */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('.popover a[href="#"], .term[href="#"]');
    if (a) e.preventDefault();
  });
})();
