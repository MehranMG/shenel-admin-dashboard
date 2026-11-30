/* =========================================================
   pricing.js - pricing.html only
   Monthly / yearly switch: every .plan-price with data-monthly and
   data-yearly (thousand toman) is re-written. Plan buttons are demos.
   ========================================================= */
(function () {
  "use strict";

  const { notify, fa } = window.App;
  const group = document.querySelector(".js-billing");
  const grid = document.querySelector(".js-pricing");
  if (!group || !grid) return;

  group.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg");
    if (!btn) return;
    group.querySelectorAll(".seg").forEach((s) => { s.classList.toggle("active", s === btn); s.setAttribute("aria-pressed", String(s === btn)); });
    const yearly = btn.dataset.period === "yearly";
    grid.querySelectorAll(".plan-price[data-monthly]").forEach((price) => {
      const value = Number(yearly ? price.dataset.yearly : price.dataset.monthly);
      price.innerHTML = value === 0 ? "رایگان" : `${fa(value)} <small>هزار تومان</small>`;
      price.parentElement.querySelector(".plan-period").textContent = value === 0 ? "برای همیشه" : yearly ? "در سال" : "در ماه";
    });
  });

  grid.querySelectorAll(".js-plan").forEach((btn) => btn.addEventListener("click", () => {
    const yearly = group.querySelector(".seg.active").dataset.period === "yearly";
    notify(`پلن ${btn.dataset.plan} (${yearly ? "سالانه" : "ماهانه"}) انتخاب شد - صفحه\u200cی پرداخت خودتان را این\u200cجا باز کنید`);
  }));
})();
