/* =========================================================
   users-list.js - users-list.html only
   The table itself is datatable.js; this file adds:
   - the "add user" modal  (#addUserForm -> new row at the top)
   - the custom bulk action  data-dt-action="activate"
   - row buttons  data-dt-row-action="edit"
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const tableEl = document.getElementById("usersTable");
  if (!tableEl?.datatable) return;
  const table = tableEl.datatable;

  const ROLES = { admin: ["مدیر", "primary"], editor: ["ویرایشگر", "secondary"], author: ["نویسنده", "info"], user: ["کاربر", "dark"] };
  const STATUS = { active: ["فعال", "success"], pending: ["در انتظار تأیید", "warning"], banned: ["مسدود", "danger"] };
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const faDigits = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const today = () => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const statusCell = (key) => `<span class="badge badge-soft badge-status is-pill tone-${STATUS[key][1]}">${STATUS[key][0]}</span>`;

  /* ---------- Add user ---------- */
  const form = document.getElementById("addUserForm");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.classList.add("was-validated"); form.querySelector(":invalid")?.focus(); return; }
    const f = Object.fromEntries(new FormData(form));
    const name = `${f.first.trim()} ${f.last.trim()}`;
    const status = f.active ? "active" : "pending";
    const [roleLabel, roleTone] = ROLES[f.role];

    /* DEMO: send f to your API, then add the row the server returns */
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td data-value="${esc(name)}"><div class="cell-user"><span class="avatar avatar-sm is-circle"><span class="avatar-initials">${esc(f.first.trim()[0] || "?")}</span></span>
        <div><a href="user-details.html" class="user-link">${esc(name)}</a><span class="user-sub">${esc(f.email)}</span></div></div></td>
      <td class="num-cell dir-ltr">${f.phone ? faDigits(esc(f.phone)) : "-"}</td>
      <td data-value="${f.role}" data-export="${roleLabel}"><span class="badge badge-soft tone-${roleTone}">${roleLabel}</span></td>
      <td data-value="${status}" data-export="${STATUS[status][0]}">${statusCell(status)}</td>
      <td class="num-cell">${today()}</td>
      <td data-value="-1">هنوز وارد نشده</td>
      <td><div class="cell-actions">
        <a href="user-details.html" class="btn btn-ghost btn-icon btn-sm" aria-label="مشاهده\u200cی ${esc(name)}"><i class="bi bi-eye"></i></a>
        <button type="button" class="btn btn-ghost btn-icon btn-sm" data-dt-row-action="edit" aria-label="ویرایش ${esc(name)}"><i class="bi bi-pencil"></i></button>
        <button type="button" class="btn btn-soft-red btn-icon btn-sm" data-dt-row-action="delete" aria-label="حذف ${esc(name)}"><i class="bi bi-trash3"></i></button>
      </div></td>`;
    table.addRow(tr);
    bootstrap.Modal.getOrCreateInstance(form.closest(".modal")).hide();
    notify(`«${name}» اضافه شد${f.invite ? " و ایمیل دعوت ارسال شد" : ""}`);
    form.reset();
    form.classList.remove("was-validated");
  });
  form?.closest(".modal").addEventListener("hidden.bs.modal", () => form.classList.remove("was-validated"));

  /* ---------- Bulk: activate selected users ---------- */
  tableEl.addEventListener("datatable:action", (e) => {
    if (e.detail.action !== "activate") return;
    table.rows.filter((r) => r.selected).forEach((r) => {
      const td = r.cells[table.cols.find((c) => c.key === "status").i];
      td.dataset.value = "active";
      td.dataset.export = STATUS.active[0];
      td.innerHTML = statusCell("active");
      table.setSelected(r, false);
    });
    table.refresh();
    notify(`${e.detail.rows.length.toLocaleString("fa-IR")} کاربر فعال شد`);   /* DEMO: call your API */
  });

  /* ---------- Row buttons ---------- */
  tableEl.addEventListener("datatable:row-action", (e) => {
    if (e.detail.action === "edit") notify(`ویرایش «${e.detail.row.name}» - صفحه یا پنجره\u200cی ویرایش خودتان را این\u200cجا باز کنید`);
  });
})();
