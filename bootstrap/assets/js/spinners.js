/* =========================================================
   spinners.js - spinners page demos
   - .js-spin-btn     : button shows a spinner while "saving"
   - .js-overlay-btn  : covers .js-overlay-card with a loading layer
   Replace the setTimeout calls with your real requests.
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const FAKE_DELAY = 1500;

  /* ---------- Button with loading state ---------- */
  document.querySelectorAll(".js-spin-btn").forEach((btn) => {
    const original = btn.innerHTML;
    btn.addEventListener("click", () => {
      btn.disabled = true;
      btn.setAttribute("aria-busy", "true");
      btn.innerHTML = '<span class="spinner-border spinner-border-sm" aria-hidden="true" style="--tone: currentColor"></span> ';
      btn.append(btn.dataset.loadingText || "...");
      setTimeout(() => {
        btn.innerHTML = original;
        btn.disabled = false;
        btn.removeAttribute("aria-busy");
        notify("تغییرات ذخیره شد");
      }, FAKE_DELAY);
    });
  });

  /* ---------- Loading overlay on a card ---------- */
  document.querySelectorAll(".js-overlay-btn").forEach((btn) => {
    const card = btn.closest(".demo").querySelector(".js-overlay-card .card-body");
    btn.addEventListener("click", () => {
      if (card.querySelector(".card-loading")) return;
      const layer = document.createElement("div");
      layer.className = "card-loading";
      layer.innerHTML = '<div class="spinner-border" role="status"><span class="visually-hidden">در حال به\u200cروزرسانی...</span></div>';
      card.append(layer);
      btn.disabled = true;
      setTimeout(() => { layer.remove(); btn.disabled = false; }, FAKE_DELAY);
    });
  });
})();
