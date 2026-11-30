/* =========================================================
   UI Kit - accordion page interactions
   (open/close itself is Preline's accordion plugin - .hs-accordion)
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;   /* toast helper from app.js */

  /* ---------- "Open all / close all" for always-open accordions ---------- */
  document.querySelectorAll(".js-acc-all").forEach((btn) => {
    const acc = document.querySelector(btn.dataset.target);
    if (!acc || !window.HSAccordion) return;
    const items = [...acc.querySelectorAll(":scope > .hs-accordion")];

    const render = () => {
      const allOpen = items.every((it) => it.classList.contains("active"));
      btn.dataset.open = allOpen ? "1" : "0";
      btn.innerHTML = allOpen
        ? '<i class="bi bi-arrows-collapse"></i> بستن همه'
        : '<i class="bi bi-arrows-expand"></i> باز کردن همه';
    };

    btn.addEventListener("click", () => {
      const open = btn.dataset.open !== "1";
      items.forEach((it) => (open ? HSAccordion.show(it) : HSAccordion.hide(it)));
      setTimeout(render, 400);                     /* after the open / close animation */
    });

    /* keep the label right when items are toggled one by one */
    acc.addEventListener("open.hs.accordion", render);
    acc.addEventListener("close.hs.accordion", render);
    render();
  });

  /* ---------- Message buttons inside the team accordion (demo) ---------- */
  document.querySelectorAll(".js-message").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.closest(".member-row").querySelector("strong").textContent;
      notify(`پیام به ${name} باز شد`);
    });
  });
})();
