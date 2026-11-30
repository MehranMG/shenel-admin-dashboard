/* =========================================================
   offcanvas.js - offcanvas page demos
   Opening/closing is Preline's overlay plugin (data-hs-overlay="#id"); this file only adds:
   - cart: quantity +/−, remove, total and badge count  (.js-cart)
   - colour swatches demo                                (.js-swatches)
   ========================================================= */
(function () {
  "use strict";

  const { fa, notify } = window.App;

  /* ---------- Cart ---------- */
  document.querySelectorAll(".js-cart").forEach((list) => {
    const panel = list.closest(".offcanvas");
    const totalEl = panel.querySelector(".js-cart-total");
    const empty = panel.querySelector(".cart-empty");
    const footer = panel.querySelector(".offcanvas-footer");
    const countBadges = document.querySelectorAll(`[data-hs-overlay="#${panel.id}"] .js-cart-count`);

    function update() {
      const items = [...list.querySelectorAll(".cart-item")];
      let total = 0, count = 0;
      items.forEach((item) => {
        const qty = Number(item.querySelector("output").dataset.value || 1);
        total += qty * Number(item.dataset.price);
        count += qty;
      });
      totalEl.textContent = fa(total);
      countBadges.forEach((b) => { b.textContent = fa(count); b.hidden = count === 0; });
      empty.hidden = items.length > 0;
      if (footer) footer.hidden = items.length === 0;
    }

    /* keep the real number in data-value; show Persian digits */
    list.querySelectorAll("output").forEach((o) => { o.dataset.value = o.textContent; o.textContent = fa(o.textContent); });

    list.addEventListener("click", (e) => {
      const qtyBtn = e.target.closest(".js-qty");
      const removeBtn = e.target.closest(".js-remove");
      if (qtyBtn) {
        const out = qtyBtn.parentElement.querySelector("output");
        const value = Math.max(1, Number(out.dataset.value) + Number(qtyBtn.dataset.step));
        out.dataset.value = value;
        out.textContent = fa(value);
        update();
      }
      if (removeBtn) {
        const item = removeBtn.closest(".cart-item");
        notify(`«${item.querySelector("strong").textContent}» از سبد حذف شد`);
        const next = item.nextElementSibling || item.previousElementSibling;
        item.remove();
        update();
        (next?.querySelector(".js-remove") || panel).focus();   /* keep focus inside the panel (Esc still closes it) */
      }
    });

    update();
  });

  /* ---------- Swatches (demo only: marks the chosen colour) ---------- */
  document.querySelectorAll(".js-swatches").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      group.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    });
  });
})();
