/* =========================================================
   placeholders.js - "loading -> loaded" demo (.js-skeleton-demo)
   In a real page: show .js-skeleton while you fetch data, then hide it
   and show the real content when the data arrives.
   ========================================================= */
(function () {
  "use strict";

  const LOAD_TIME = 1500;   /* fake network delay (ms) */

  document.querySelectorAll(".js-skeleton-demo").forEach((demo) => {
    const skeleton = demo.querySelector(".js-skeleton");
    const loaded = demo.querySelector(".js-loaded");
    const status = demo.querySelector(".js-load-status");
    const reload = demo.querySelector(".js-reload");

    function load() {
      skeleton.hidden = false;
      loaded.hidden = true;
      reload.disabled = true;
      status.textContent = "در حال بارگذاری...";
      demo.setAttribute("aria-busy", "true");

      setTimeout(() => {                     /* replace with: fetch(...).then(render) */
        skeleton.hidden = true;
        loaded.hidden = false;
        reload.disabled = false;
        status.textContent = "بارگذاری شد.";
        demo.removeAttribute("aria-busy");
      }, LOAD_TIME);
    }

    reload.addEventListener("click", load);
    load();
  });
})();
