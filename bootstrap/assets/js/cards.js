/* =========================================================
   cards.js - cards page interactions
   - card tools: refresh / collapse / close  (.card-actions)
   - product: wishlist toggle, add to cart  (.js-wish, .js-add-cart)
   - pricing: monthly / yearly switch        (.js-billing)
   ========================================================= */
(function () {
  "use strict";

  const { notify, fa } = window.App;

  /* ---------- Card tools ---------- */
  document.querySelectorAll(".card-actions").forEach((card) => {
    const body = card.querySelector(".card-body");
    const time = card.querySelector(".js-card-time");
    const restore = card.parentElement.querySelector(".js-card-restore");

    /* Refresh: shows a spinner over the body (replace the timeout with your fetch) */
    card.querySelector(".js-card-refresh")?.addEventListener("click", () => {
      if (body.querySelector(".card-loading")) return;
      const overlay = document.createElement("div");
      overlay.className = "card-loading";
      overlay.innerHTML = '<span class="spinner-border" role="status"><span class="visually-hidden">در حال بارگذاری...</span></span>';
      body.append(overlay);
      setTimeout(() => {
        overlay.remove();
        if (time) time.textContent = new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
      }, 1200);
    });

    /* Collapse / expand */
    card.querySelector(".js-card-collapse")?.addEventListener("click", (e) => {
      const collapsed = card.classList.toggle("is-collapsed");
      e.currentTarget.setAttribute("aria-expanded", String(!collapsed));
      e.currentTarget.setAttribute("aria-label", collapsed ? "باز کردن" : "جمع کردن");
    });

    /* Close (hide) + restore button for the demo */
    card.querySelector(".js-card-close")?.addEventListener("click", () => {
      card.classList.add("is-removed");
      setTimeout(() => { card.hidden = true; card.classList.remove("is-removed"); if (restore) restore.hidden = false; }, 300);
    });
    restore?.addEventListener("click", () => { card.hidden = false; restore.hidden = true; });
  });

  /* ---------- Product: wishlist ---------- */
  document.querySelectorAll(".js-wish").forEach((btn) => {
    btn.addEventListener("click", () => {
      const on = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", String(on));
      btn.querySelector("i").className = on ? "bi bi-heart-fill" : "bi bi-heart";
    });
  });

  /* ---------- Product: add to cart ---------- */
  document.querySelectorAll(".js-add-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.closest(".card").querySelector(".card-title").textContent;
      notify(`«${name}» به سبد خرید اضافه شد`);
    });
  });

  /* ---------- Pricing: monthly / yearly ----------
     Each .plan-price has data-monthly and data-yearly (in thousand toman). */
  document.querySelectorAll(".js-billing").forEach((group) => {
    const grid = group.closest(".demo").querySelector(".pricing-grid");
    group.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg");
      if (!btn) return;
      group.querySelectorAll(".seg").forEach((s) => {
        s.classList.toggle("active", s === btn);
        s.setAttribute("aria-pressed", String(s === btn));
      });
      const yearly = btn.dataset.period === "yearly";
      grid.querySelectorAll(".card-pricing").forEach((card) => {
        const price = card.querySelector(".plan-price");
        const value = Number(yearly ? price.dataset.yearly : price.dataset.monthly);
        price.innerHTML = value === 0 ? "رایگان" : `${fa(value)} <small>هزار تومان</small>`;
        card.querySelector(".plan-period").textContent = value === 0 ? "برای همیشه" : yearly ? "در سال" : "در ماه";
      });
    });
  });
})();
