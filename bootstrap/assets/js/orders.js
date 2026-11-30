/* =========================================================
   orders.js - orders.html only
   The table is datatable.js; this file adds the bulk actions
   data-dt-action="ship" and "cancel" (change the status cell).
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const tableEl = document.getElementById("ordersTable");
  const table = tableEl?.datatable;
  if (!table) return;

  const STATUS = {
    shipped:   ["ارسال\u200cشده", "info"],
    cancelled: ["لغوشده", "danger"],
  };

  /* set the status of every selected row */
  function setStatus(key, allowed) {
    const col = table.cols.find((c) => c.key === "status");
    let changed = 0;
    table.rows.filter((r) => r.selected).forEach((r) => {
      const td = r.cells[col.i];
      if (allowed && !allowed.includes(td.dataset.value)) return;   /* e.g. a delivered order can't be cancelled */
      td.dataset.value = key;
      td.dataset.export = STATUS[key][0];
      td.innerHTML = `<span class="badge badge-soft badge-status is-pill tone-${STATUS[key][1]}">${STATUS[key][0]}</span>`;
      table.setSelected(r, false);
      changed += 1;
    });
    table.refresh();
    return changed;
  }

  tableEl.addEventListener("datatable:action", (e) => {
    const fa = (n) => n.toLocaleString("fa-IR");
    /* DEMO: send the selected order ids (e.detail.rows) to your API first */
    if (e.detail.action === "ship") {
      const n = setStatus("shipped", ["paid", "pending"]);
      notify(n ? `${fa(n)} سفارش به وضعیت «ارسال\u200cشده» رفت` : "فقط سفارش\u200cهای پرداخت\u200cشده یا در انتظار قابل ارسال\u200cاند");
    }
    if (e.detail.action === "cancel") {
      const n = setStatus("cancelled", ["paid", "pending"]);
      notify(n ? `${fa(n)} سفارش لغو شد` : "سفارش\u200cهای ارسال یا تحویل\u200cشده قابل لغو نیستند");
    }
  });
})();
