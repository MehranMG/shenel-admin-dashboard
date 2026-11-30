/* =========================================================
   tables-advanced.js - demos on tables-advanced.html only.
   The data table itself is assets/js/datatable.js.
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* ---------- 1. Orders: row buttons ---------- */
  document.getElementById("ordersTable")?.addEventListener("datatable:row-action", (e) => {
    if (e.detail.action === "view") notify(`مشاهده\u200cی سفارش ${fa(e.detail.row.id)}`);   /* e.g. open a modal or go to the order page */
  });

  /* ---------- 2. Products: log inline edits ---------- */
  const log = document.querySelector(".js-edit-log");
  document.getElementById("productsTable")?.addEventListener("datatable:edit", (e) => {
    const { key, value, old, row } = e.detail;
    /* real app: fetch("/api/products", { method: "PATCH", body: JSON.stringify({ name: row.name, [key]: value }) }) */
    if (log) log.textContent = `آخرین تغییر: «${old}» <- «${value}» (${key}) در ردیف «${row.name}»`;
  });

  /* ---------- 3. Users from JSON (as if it came from an API) ---------- */
  const usersEl = document.getElementById("usersTable");
  if (!usersEl || !window.DataTable) return;

  const SAMPLE = [
    { name: "سارا محمدی", avatar: "sara", email: "sara@example.com", role: "مدیر", active: true, progress: 92, joined: "۱۴۰۲/۰۳/۱۲", city: "تهران", phone: "09121234567" },
    { name: "علی رضایی", avatar: "ali", email: "ali@example.com", role: "ویرایشگر", active: true, progress: 78, joined: "۱۴۰۳/۰۱/۰۵", city: "اصفهان", phone: "09131234567" },
    { name: "نگار احمدی", avatar: "negar", email: "negar@example.com", role: "نویسنده", active: false, progress: 45, joined: "۱۴۰۳/۰۸/۲۰", city: "شیراز", phone: "09171234567" },
    { name: "رضا کریمی", avatar: "reza", email: "reza@example.com", role: "کاربر", active: true, progress: 20, joined: "۱۴۰۴/۰۲/۱۴", city: "مشهد", phone: "09151234567" },
    { name: "مریم نوری", avatar: "maryam", email: "maryam@example.com", role: "مدیر", active: true, progress: 66, joined: "۱۴۰۱/۱۱/۰۹", city: "تبریز", phone: "09141234567" },
    { name: "آرش حسینی", avatar: "arash", email: "arash@example.com", role: "نویسنده", active: false, progress: 35, joined: "۱۴۰۴/۰۶/۰۱", city: "کرج", phone: "09191234567" },
    { name: "زهرا موسوی", avatar: "negar", email: "zahra@example.com", role: "کاربر", active: true, progress: 88, joined: "۱۴۰۴/۰۴/۲۷", city: "تهران", phone: "09351234567" },
    { name: "حسین جعفری", avatar: "ali", email: "hossein@example.com", role: "ویرایشگر", active: true, progress: 59, joined: "۱۴۰۲/۰۹/۱۸", city: "اصفهان", phone: "09361234567" },
  ];

  const table = window.DataTable.attach(usersEl, {
    data: [],
    /* how each column is shown; the raw value is still used for sort / filter / export */
    render: {
      name: (v, u) => `<div class="cell-user"><span class="avatar avatar-sm is-circle"><img src="assets/img/avatars/${esc(u.avatar)}.svg" alt=""></span>${esc(v)}</div>`,
      email: (v) => `<span class="dir-ltr">${esc(v)}</span>`,
      active: (v) => (v ? '<span class="badge badge-soft badge-status is-pill tone-success">فعال</span>' : '<span class="badge badge-soft badge-status is-pill tone-danger">غیرفعال</span>'),
      progress: (v) => `<div class="d-flex align-items-center gap-2"><div class="progress-mini"><span style="width:${Number(v)}%"></span></div><span class="small">${fa(v)}٪</span></div>`,
    },
    detail: (u) => `
      <div><small>شهر</small>${esc(u.city)}</div>
      <div><small>تلفن</small><span class="dir-ltr">${esc(u.phone).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d])}</span></div>
      <div><small>تاریخ عضویت</small>${esc(u.joined)}</div>`,
  });

  /* loading placeholders while "fetching" */
  function skeleton() {
    const tbody = usersEl.querySelector("tbody");
    const cols = usersEl.querySelectorAll("thead th").length;
    tbody.innerHTML = Array.from({ length: 4 }, () => `<tr class="dt-skeleton placeholder-glow">${'<td><span class="placeholder col-8 rounded"></span></td>'.repeat(cols)}</tr>`).join("");
  }

  async function load() {
    skeleton();
    /* DEMO: replace with  const data = await (await fetch("/api/users")).json();  */
    const data = await new Promise((resolve) => setTimeout(() => resolve(SAMPLE), 900));
    table.setData(data);
  }

  usersEl.querySelector(".js-reload")?.addEventListener("click", load);

  /* custom bulk action: <button data-dt-action="activate"> */
  usersEl.addEventListener("datatable:action", (e) => {
    if (e.detail.action !== "activate") return;
    e.detail.rows.forEach((u) => { u.active = true; });
    table.setData(table.rows.map((r) => r.item));          /* re-render with the updated objects */
    notify(`${fa(e.detail.rows.length)} کاربر فعال شد`);
  });

  load();
})();
