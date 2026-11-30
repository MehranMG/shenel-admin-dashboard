/* =========================================================
   UI Kit - accordion page interactions
   (open/close itself is Bootstrap's Collapse plugin)
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;   /* toast helper from app.js */

  /* ---------- "Open all / close all" for always-open accordions ---------- */
  document.querySelectorAll(".js-acc-all").forEach((btn) => {
    const acc = document.querySelector(btn.dataset.target);
    if (!acc || !window.bootstrap) return;
    const panes = [...acc.querySelectorAll(".accordion-collapse")];

    const render = () => {
      const allOpen = panes.every((p) => p.classList.contains("show"));
      btn.dataset.open = allOpen ? "1" : "0";
      btn.innerHTML = allOpen
        ? '<i class="bi bi-arrows-collapse"></i> بستن همه'
        : '<i class="bi bi-arrows-expand"></i> باز کردن همه';
    };

    btn.addEventListener("click", () => {
      const open = btn.dataset.open !== "1";
      panes.forEach((p) => bootstrap.Collapse.getOrCreateInstance(p, { toggle: false })[open ? "show" : "hide"]());
    });

    /* keep the label right when items are toggled one by one */
    acc.addEventListener("shown.bs.collapse", render);
    acc.addEventListener("hidden.bs.collapse", render);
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
