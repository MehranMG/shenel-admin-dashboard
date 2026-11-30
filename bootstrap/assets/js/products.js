/* =========================================================
   products.js - products.html only
   Each product card carries its data in attributes:
     data-name, data-cat, data-state (in | low | out),
     data-price, data-stock, data-sales, data-age (days since added)
   Filters / sort / view only show, hide and reorder those cards.
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const $ = (s) => document.querySelector(s);
  const grid = $(".js-p-grid");
  if (!grid) return;

  const search = $(".js-p-search"), cat = $(".js-p-cat"), state = $(".js-p-state"), sort = $(".js-p-sort");
  const count = $(".js-p-count"), empty = $(".js-p-empty");
  const norm = (s) => String(s).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/ي/g, "ی").replace(/ك/g, "ک").toLowerCase();
  const CATS = { audio: "صوتی", wear: "پوشیدنی", acc: "لوازم جانبی", mobile: "موبایل" };

  /* ---------- Filter + sort ---------- */
  function apply() {
    const q = norm(search.value.trim());
    const cards = [...grid.querySelectorAll(".product-card")];
    let shown = 0;
    cards.forEach((c) => {
      const ok = (!q || norm(c.textContent).includes(q)) && (!cat.value || c.dataset.cat === cat.value) && (!state.value || c.dataset.state === state.value);
      c.hidden = !ok;
      if (ok) shown += 1;
    });
    const [key, dir] = sort.value.split("-");
    const field = { age: "age", sales: "sales", price: "price", stock: "stock" }[key];
    const sign = key === "sales" || dir === "desc" ? -1 : 1;           /* sales: most first; age: newest (smallest) first */
    cards.sort((a, b) => sign * (Number(a.dataset[field]) - Number(b.dataset[field]))).forEach((c) => grid.append(c));
    count.textContent = `${fa(shown)} محصول از ${fa(cards.length)}`;
    empty.hidden = shown > 0;
  }
  [search, cat, state, sort].forEach((el) => el.addEventListener(el === search ? "input" : "change", apply));
  $(".js-p-reset")?.addEventListener("click", () => { search.value = ""; cat.value = ""; state.value = ""; apply(); });

  /* ---------- Grid / list view ---------- */
  const view = $(".js-p-view");
  view?.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg");
    if (!btn) return;
    view.querySelectorAll(".seg").forEach((s) => { s.classList.toggle("active", s === btn); s.setAttribute("aria-pressed", String(s === btn)); });
    grid.classList.toggle("is-list", btn.dataset.view === "list");
  });

  /* ---------- Card buttons ---------- */
  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".product-card");
    if (!card) return;
    if (e.target.closest(".js-delete")) {
      card.classList.add("is-removing");
      setTimeout(() => { card.remove(); apply(); }, 250);
      notify(`«${card.dataset.name}» حذف شد`);              /* DEMO: call your API */
    }
    if (e.target.closest(".js-edit")) openEditor(card);
  });

  /* ---------- Add / edit modal ---------- */
  const modalEl = $("#productModal");
  const form = $(".js-p-form");
  const title = $("#productModalTitle");
  const preview = $(".js-p-preview");
  let editing = null, imageUrl = "";
  /* note: form.name would be the <form>'s own name, so the "name" field is read with elements.namedItem("name") */

  function resetPreview() { imageUrl = ""; preview.innerHTML = '<i class="bi bi-image"></i><span>انتخاب تصویر</span>'; }

  function openEditor(card) {
    editing = card;
    title.textContent = `ویرایش «${card.dataset.name}»`;
    form.elements.namedItem("name").value = card.dataset.name;
    form.cat.value = card.dataset.cat;
    form.price.value = card.dataset.price;
    form.stock.value = card.dataset.stock;
    form.sku.value = card.querySelector(".product-cat .dir-ltr")?.textContent || "";
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  $(".js-p-image")?.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { notify("حجم تصویر باید کمتر از ۲ مگابایت باشد"); return; }
    imageUrl = URL.createObjectURL(file);                     /* DEMO: upload the file and use the returned URL */
    preview.innerHTML = `<img src="${imageUrl}" alt="">`;
  });

  modalEl?.addEventListener("hidden.bs.modal", () => {
    editing = null;
    title.textContent = "افزودن محصول";
    form.reset();
    form.classList.remove("was-validated");
    resetPreview();
  });

  function stockState(n) { return n === 0 ? ["out", "ناموجود", "danger"] : n < 10 ? ["low", "رو به اتمام", "warning"] : ["in", "موجود", "success"]; }

  function fill(card, d) {
    const st = stockState(d.stock);
    Object.assign(card.dataset, { name: d.name, cat: d.cat, state: st[0], price: d.price, stock: d.stock });
    card.querySelector("h3").textContent = d.name;
    card.querySelector(".product-cat").innerHTML = `${CATS[d.cat]} | <span class="dir-ltr"></span>`;
    card.querySelector(".product-cat .dir-ltr").textContent = d.sku || "-";
    card.querySelector(".product-price").innerHTML = `${fa(d.price)} <small>تومان</small>`;
    card.querySelector(".product-stock b").textContent = fa(d.stock);
    card.querySelector(".progress-mini span").style.width = `${Math.min(100, Math.round(d.stock / 1.5))}%`;
    const badge = card.querySelector(".product-art .badge");
    badge.className = `badge badge-soft badge-status is-pill tone-${st[2]}`;
    badge.textContent = st[1];
    if (imageUrl) {
      const art = card.querySelector(".product-art");
      art.querySelector("i, img")?.remove();
      const img = document.createElement("img");
      img.src = imageUrl;
      img.alt = d.name;
      art.prepend(img);
    }
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.classList.add("was-validated"); form.querySelector(":invalid")?.focus(); return; }
    const d = { name: form.elements.namedItem("name").value.trim(), cat: form.cat.value, sku: form.sku.value.trim(), price: Number(form.price.value), stock: Number(form.stock.value) };
    let card = editing;
    if (!card) {                                              /* new card: copy the first one as a template */
      card = grid.querySelector(".product-card").cloneNode(true);
      card.hidden = false;
      Object.assign(card.dataset, { sales: 0, age: 0 });
      card.querySelector(".product-sales").innerHTML = '<i class="bi bi-stars"></i> جدید';
      card.querySelector(".product-art").className = "product-art tone-secondary";
      card.querySelector(".product-art i")?.setAttribute("class", "bi bi-box-seam");
      card.querySelector(".js-delete").setAttribute("aria-label", `حذف ${d.name}`);
      grid.prepend(card);
    }
    fill(card, d);
    notify(editing ? "تغییرات محصول ذخیره شد" : `«${d.name}» اضافه شد`);   /* DEMO: send to your API */
    bootstrap.Modal.getOrCreateInstance(modalEl).hide();
    apply();
  });

  apply();
})();
