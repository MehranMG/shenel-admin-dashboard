/* =========================================================
   pagination.js - interactive table demo (.js-paged)
   The static examples on the page need no JavaScript.
   Replace makeRows() with your own data (or a server request).
   ========================================================= */
(function () {
  "use strict";

  const { fa } = window.App;

  /* ---------- Sample data ---------- */
  function makeRows(count) {
    const names = ["سارا رحیمی", "علی مرادی", "نگار کاظمی", "رضا امینی", "مریم توکلی", "آرش بهرامی"];
    const states = [["success", "پرداخت\u200cشده"], ["warning", "در انتظار"], ["info", "در حال ارسال"], ["danger", "لغو شده"]];
    return Array.from({ length: count }, (_, i) => ({
      id: 1100 - i,
      name: names[i % names.length],
      amount: ((i * 37) % 90 + 10) * 50000,
      state: states[(i * 7) % states.length],
    }));
  }

  /* Page numbers with "...": 1 ... 4 5 [6] 7 8 ... 12 */
  function pageList(current, total) {
    const pages = new Set([1, total, current - 1, current, current + 1]);
    if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p));
    if (current >= total - 2) [total - 1, total - 2, total - 3].forEach((p) => pages.add(p));
    const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
    const out = [];
    sorted.forEach((p, i) => { if (i && p - sorted[i - 1] > 1) out.push("..."); out.push(p); });
    return out;
  }

  document.querySelectorAll(".js-paged").forEach((box) => {
    const rows = makeRows(48);
    const body = box.querySelector(".js-paged-body");
    const nav = box.querySelector(".js-paged-nav");
    const info = box.querySelector(".js-paged-info");
    const sizeSelect = box.querySelector(".js-paged-size");
    let size = Number(box.dataset.pageSize || 5);
    let page = 1;

    function cell(text, cls) {
      const td = document.createElement("td");
      if (cls) td.className = cls;
      td.textContent = text;
      return td;
    }

    function item(label, target, { active = false, disabled = false, aria = "" } = {}) {
      const li = document.createElement("li");
      li.className = `page-item${active ? " active" : ""}${disabled ? " disabled" : ""}${label === "..." ? " page-gap" : ""}`;
      const el = document.createElement(active || disabled ? "span" : "a");
      el.className = "page-link";
      if (!active && !disabled) { el.href = "#"; el.dataset.page = target; }
      if (active) li.setAttribute("aria-current", "page");
      if (aria) el.setAttribute("aria-label", aria);
      el.innerHTML = label;
      li.append(el);
      return li;
    }

    function render() {
      const pages = Math.ceil(rows.length / size);
      page = Math.min(Math.max(1, page), pages);
      const start = (page - 1) * size;
      const slice = rows.slice(start, start + size);

      body.replaceChildren(...slice.map((r) => {
        const tr = document.createElement("tr");
        const status = document.createElement("td");
        status.innerHTML = `<span class="badge badge-soft badge-status is-pill tone-${r.state[0]}"></span>`;
        status.firstChild.textContent = r.state[1];
        tr.append(cell(`#${fa(r.id)}`, "num"), cell(r.name), cell(`${fa(r.amount)} تومان`), status);
        return tr;
      }));

      info.textContent = `نمایش ${fa(start + 1)} تا ${fa(start + slice.length)} از ${fa(rows.length)}`;

      nav.replaceChildren(
        item('<i class="bi bi-chevron-right"></i>', page - 1, { disabled: page === 1, aria: "صفحه\u200cی قبل" }),
        ...pageList(page, pages).map((p) => (p === "..." ? item("...", 0, { disabled: true }) : item(fa(p), p, { active: p === page }))),
        item('<i class="bi bi-chevron-left"></i>', page + 1, { disabled: page === pages, aria: "صفحه\u200cی بعد" })
      );
    }

    nav.addEventListener("click", (e) => {
      const link = e.target.closest("[data-page]");
      if (!link) return;
      e.preventDefault();
      page = Number(link.dataset.page);
      render();
      nav.querySelector(".active .page-link")?.focus?.();
    });

    sizeSelect?.addEventListener("change", () => { size = Number(sizeSelect.value); page = 1; render(); });

    render();
  });

  /* Static demo links: don't jump to the top of the page */
  document.querySelectorAll('.pg-clay:not(.js-paged-nav) a.page-link[href="#"]').forEach((a) =>
    a.addEventListener("click", (e) => e.preventDefault())
  );
})();
