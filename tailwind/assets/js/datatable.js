/* =========================================================
   datatable.js - search, sort, filter, paging, selection,
   column toggle, CSV export, expandable rows, inline edit.
   No library needed (Preline runs the column dropdown).
   ---------------------------------------------------------
   Markup (every control is optional - delete what you don't need):

   <div class="dt" data-datatable data-page-size="10" data-select data-export="orders">
     <input type="search" data-dt-search>                       search box
     <select data-dt-filter="status">...</select>                 filter by the column whose th has data-key="status"
     <div class="hs-dropdown" data-dt-columns>...<div class="hs-dropdown-menu dropdown-menu"></div></div>   show / hide columns
     <button data-dt-density>  <button data-dt-export>          compact rows | CSV of the filtered rows
     <div data-dt-bulk hidden> <span data-dt-count></span>       bar shown while rows are selected
        <button data-dt-action="export|delete|clear|your-name">
     <table class="table dt-table">
       <thead><tr>
         <th data-key="name">...</th>                             data-key: name used by filters / JSON / export
         <th data-key="amount" data-type="number">...</th>        data-type: text (default) | number
         <th data-key="note" data-editable>...</th>               cells of this column can be edited in place
         <th data-sortable="false">...</th>                       not sortable
       </tr></thead>
       <tbody>
         <tr><td data-value="2500000">۲٬۵۰۰٬۰۰۰</td> ...         data-value: value used for sort / filter / export
             <template data-detail>...</template></tr>           optional: row can expand to show this HTML
       </tbody>
     </table>
     <span data-dt-info></span> <select data-dt-size> <ul class="pagination" data-dt-pages>
   </div>

   JS:     DataTable.attach(el, { data: [...], render: { key: (v, row) => html }, detail: (row) => html })
           el.datatable.setData(array) | addRow(tr | object) | getSelected() | search("...") | refresh()
   Events: datatable:change | datatable:edit {key, value, old, row} | datatable:delete {rows}
           datatable:action {action, rows} | datatable:row-action {action, row}
   ========================================================= */
(function () {
  "use strict";

  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const notify = (t) => window.App?.notify?.(t);
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  /* compare-friendly text: Latin digits, one form of ی / ک, no ZWNJ, lower case */
  const norm = (s) => String(s ?? "")
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ").toLowerCase().trim();
  const toNumber = (s) => { const n = parseFloat(norm(s).replace(/[^\d.-]/g, "")); return Number.isNaN(n) ? -Infinity : n; };
  const collator = new Intl.Collator("fa", { numeric: true, sensitivity: "base" });

  class DataTable {
    constructor(root, options = {}) {
      this.root = root;
      this.opts = options;
      this.table = root.querySelector("table");
      this.thead = this.table.tHead;
      this.tbody = this.table.tBodies[0] || this.table.createTBody();
      this.pageSize = Number(options.pageSize || root.dataset.pageSize || 10);
      this.page = 1;
      this.query = "";
      this.filters = {};
      this.sort = { index: -1, dir: 0 };
      this.selectable = options.select ?? ("select" in root.dataset);
      this.exportName = options.export || root.dataset.export || "table";

      /* columns come from the header */
      this.cols = [...this.thead.rows[0].cells].map((th, i) => ({
        th, i,
        key: th.dataset.key || `col${i}`,
        type: th.dataset.type || "text",
        sortable: th.dataset.sortable !== "false",
        editable: "editable" in th.dataset,
        label: th.textContent.trim(),
        hidden: false,
      }));

      this.controls();
      this.buildHeader();
      if (options.data) this.setData(options.data, true);
      else this.rows = [...this.tbody.rows].map((tr) => this.wrapRow(tr));
      this.render();
      root.datatable = this;
    }

    /* ---------- find the optional controls ---------- */
    q(sel) { return this.root.querySelector(sel); }
    controls() {
      const search = this.q("[data-dt-search]");
      let t;
      search?.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => this.search(search.value), 150); });

      this.root.querySelectorAll("[data-dt-filter]").forEach((sel) => {
        sel.addEventListener("change", () => { this.filters[sel.dataset.dtFilter] = sel.value; this.page = 1; this.render(); });
      });

      const size = this.q("[data-dt-size]");
      if (size) {
        size.value = String(this.pageSize);
        size.addEventListener("change", () => { this.pageSize = Number(size.value); this.page = 1; this.render(); });
      }

      this.pages = this.q("[data-dt-pages]");
      this.pages?.addEventListener("click", (e) => {
        const a = e.target.closest("[data-page]");
        if (!a) return;
        e.preventDefault();
        if (a.closest(".disabled")) return;
        this.page = Number(a.dataset.page);
        this.render();
        this.table.closest(".dt-wrap")?.scrollTo({ top: 0, behavior: "smooth" });
      });
      this.info = this.q("[data-dt-info]");

      const density = this.q("[data-dt-density]");
      density?.addEventListener("click", () => {
        const on = this.table.classList.toggle("table-sm");
        density.setAttribute("aria-pressed", String(on));
      });

      this.q("[data-dt-export]")?.addEventListener("click", () => this.exportCSV(this.filtered));

      this.bulk = this.q("[data-dt-bulk]");
      this.root.querySelectorAll("[data-dt-action]").forEach((btn) => btn.addEventListener("click", () => this.bulkAction(btn.dataset.dtAction)));

      /* row buttons: <button data-dt-row-action="delete|edit|..."> */
      this.tbody.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-dt-row-action]");
        if (!btn) return;
        const row = this.rows.find((r) => r.tr.contains(btn));
        if (!row) return;
        const action = btn.dataset.dtRowAction;
        if (action === "delete") this.remove([row]);
        this.emit("row-action", { action, row: this.rowData(row) });
      });
    }

    /* ---------- header: sort buttons, select-all, expand column ---------- */
    buildHeader() {
      const tr = this.thead.rows[0];
      this.cols.forEach((c) => {
        if (!c.sortable) return;
        const label = c.th.innerHTML;
        c.th.innerHTML = `<button type="button" class="dt-sort">${label}<i class="bi bi-arrow-down-up" aria-hidden="true"></i></button>`;
        c.th.setAttribute("aria-sort", "none");
        c.th.querySelector(".dt-sort").addEventListener("click", () => this.sortBy(c.i));
      });

      this.hasDetail = !!this.opts.detail || !!this.tbody.querySelector("template[data-detail]");
      if (this.hasDetail) {
        const th = document.createElement("th");
        th.className = "dt-expand-cell";
        th.innerHTML = '<span class="sr-only">جزئیات</span>';
        tr.prepend(th);
      }
      if (this.selectable) {
        const th = document.createElement("th");
        th.className = "dt-check";
        th.innerHTML = '<input class="form-check-input" type="checkbox" aria-label="انتخاب همه\u200cی ردیف\u200cها">';
        tr.prepend(th);
        this.allBox = th.querySelector("input");
        this.allBox.addEventListener("change", () => this.selectAll(this.allBox.checked));
      }
      this.offset = (this.selectable ? 1 : 0) + (this.hasDetail ? 1 : 0);

      /* column visibility menu */
      const colMenu = this.q("[data-dt-columns] .dropdown-menu");
      if (colMenu) {
        colMenu.innerHTML = this.cols.filter((c) => c.label).map((c) => `
          <div class="form-check dropdown-item-text">
            <input class="form-check-input" type="checkbox" id="${this.root.id || "dt"}-col-${c.i}" data-col="${c.i}" checked>
            <label class="form-check-label" for="${this.root.id || "dt"}-col-${c.i}">${esc(c.label)}</label>
          </div>`).join("");
        colMenu.addEventListener("change", (e) => {
          const c = this.cols[Number(e.target.dataset.col)];
          if (!c) return;
          if (!e.target.checked && this.cols.filter((x) => !x.hidden).length === 1) { e.target.checked = true; return; }   /* keep at least one */
          c.hidden = !e.target.checked;
          this.applyHidden();
          this.render();
        });
      }
    }

    /* ---------- rows ---------- */
    wrapRow(tr) {
      const cells = [...tr.cells];
      const tpl = tr.querySelector("template[data-detail]");
      if (tpl) tpl.remove();
      const row = { tr, cells, detail: tpl ? tpl.innerHTML : null, selected: false, open: false };

      if (this.hasDetail) {
        const td = document.createElement("td");
        td.className = "dt-expand-cell";
        if (row.detail) {
          td.innerHTML = '<button type="button" class="dt-toggle-row" aria-expanded="false" aria-label="نمایش جزئیات"><i class="bi bi-chevron-down"></i></button>';
          td.firstChild.addEventListener("click", () => { row.open = !row.open; this.render(); });
        }
        tr.prepend(td);
      }
      if (this.selectable) {
        const td = document.createElement("td");
        td.className = "dt-check";
        td.innerHTML = '<input class="form-check-input" type="checkbox" aria-label="انتخاب ردیف">';
        td.firstChild.addEventListener("change", (e) => { this.setSelected(row, e.target.checked); this.updateBulk(); });
        tr.prepend(td);
        row.box = td.firstChild;
      }

      this.cols.forEach((c) => {
        const td = cells[c.i];
        if (!td) return;
        if (td.childElementCount === 0) td.dataset.raw = td.textContent;      /* plain text cell: can highlight matches */
        if (c.editable) this.makeEditable(row, c, td);
      });
      this.index(row);
      this.applyHidden(row);
      return row;
    }

    index(row) {
      row.values = this.cols.map((c) => {
        const td = row.cells[c.i];
        const v = td ? (td.dataset.value ?? td.textContent) : "";
        return c.type === "number" ? toNumber(v) : norm(v);
      });
      row.search = row.cells.map((td) => norm(td.textContent)).join(" ");
    }

    makeEditable(row, col, td) {
      const span = document.createElement("span");
      span.className = "dt-editable";
      span.contentEditable = "true";
      span.setAttribute("role", "textbox");
      span.setAttribute("aria-label", `ویرایش ${col.label}`);
      span.textContent = td.textContent.trim();
      td.replaceChildren(span);
      delete td.dataset.raw;
      let before = "";
      span.addEventListener("focus", () => { before = span.textContent; });
      span.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); span.blur(); }
        if (e.key === "Escape") { span.textContent = before; span.blur(); }
      });
      span.addEventListener("paste", (e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); });
      span.addEventListener("blur", () => {
        let value = span.textContent.trim();
        if (col.type === "number" && value && !Number.isNaN(toNumber(value)) && toNumber(value) !== -Infinity) value = fa(toNumber(value));   /* 999000 -> ۹۹۹٬۰۰۰ */
        span.textContent = value;
        if (value === before) return;
        delete td.dataset.value;
        this.index(row);
        notify(`«${col.label}» به\u200cروز شد`);
        this.emit("edit", { key: col.key, value, old: before, row: this.rowData(row) });   /* send to your server here */
      });
    }

    /* data from JSON (an API): array of objects whose keys match th[data-key] */
    setData(list, silent) {
      this.tbody.replaceChildren();
      this.rows = list.map((item) => this.rowFromItem(item));
      this.page = 1;
      if (!silent) this.render();
    }

    rowFromItem(item) {
      const render = this.opts.render || {};
      const tr = document.createElement("tr");
      this.cols.forEach((c) => {
        const td = document.createElement("td");
        const v = item[c.key];
        if (render[c.key]) { td.innerHTML = render[c.key](v, item); td.dataset.value = v ?? ""; }
        else td.textContent = v ?? "";
        tr.append(td);
      });
      if (this.opts.detail) {
        const tpl = document.createElement("template");
        tpl.dataset.detail = "";
        tpl.innerHTML = this.opts.detail(item);
        tr.append(tpl);
      }
      const row = this.wrapRow(tr);
      row.item = item;
      return row;
    }

    /* add one row at the top: a <tr> element (same cells as the header) or a data object */
    addRow(trOrItem) {
      const row = trOrItem instanceof HTMLTableRowElement ? this.wrapRow(trOrItem) : this.rowFromItem(trOrItem);
      this.rows.unshift(row);
      this.page = 1;
      this.render();
      return row;
    }

    rowData(row) {
      if (row.item) return row.item;
      const o = {};
      this.cols.forEach((c) => { const td = row.cells[c.i]; o[c.key] = td ? (td.dataset.value ?? td.textContent.trim()) : ""; });
      return o;
    }

    /* ---------- sort / search / filter ---------- */
    sortBy(i) {
      const s = this.sort;
      s.dir = s.index === i ? (s.dir + 1) % 3 : 1;          /* asc -> desc -> off */
      s.index = s.dir ? i : -1;
      this.cols.forEach((c) => c.sortable && c.th.setAttribute("aria-sort", c.i === s.index ? (s.dir === 1 ? "ascending" : "descending") : "none"));
      this.cols.forEach((c) => {
        const icon = c.th.querySelector(".dt-sort i");
        if (icon) icon.className = `bi ${c.i !== s.index ? "bi-arrow-down-up" : s.dir === 1 ? "bi-sort-down-alt" : "bi-sort-down"}`;
      });
      this.render();
    }
    search(q) { this.query = norm(q); this.page = 1; this.render(); }

    get filtered() {
      let rows = this.rows.filter((r) => {
        if (this.query && !r.search.includes(this.query)) return false;
        return Object.entries(this.filters).every(([key, val]) => {
          if (!val) return true;
          const c = this.cols.find((x) => x.key === key);
          return c ? r.values[c.i] === norm(val) : true;
        });
      });
      if (this.sort.index >= 0) {
        const i = this.sort.index, dir = this.sort.dir === 1 ? 1 : -1, num = this.cols[i].type === "number";
        rows = [...rows].sort((a, b) => dir * (num ? a.values[i] - b.values[i] : collator.compare(a.values[i], b.values[i])));
      }
      return rows;
    }

    /* ---------- render ---------- */
    render() {
      const rows = this.filtered;
      const pages = Math.max(1, Math.ceil(rows.length / this.pageSize));
      this.page = Math.min(this.page, pages);
      const start = (this.page - 1) * this.pageSize;
      const visible = rows.slice(start, start + this.pageSize);

      const frag = document.createDocumentFragment();
      visible.forEach((r) => {
        this.highlight(r);
        frag.append(r.tr);
        const btn = r.tr.querySelector(".dt-toggle-row");
        if (btn) { btn.setAttribute("aria-expanded", String(r.open)); btn.setAttribute("aria-label", r.open ? "بستن جزئیات" : "نمایش جزئیات"); }
        if (r.open && r.detail) {
          if (!r.detailTr) {
            r.detailTr = document.createElement("tr");
            r.detailTr.className = "dt-detail";
            r.detailTr.innerHTML = `<td><div class="dt-detail-body">${r.detail}</div></td>`;
          }
          r.detailTr.firstChild.colSpan = this.visibleColCount();
          frag.append(r.detailTr);
        }
      });
      if (!visible.length) {
        const tr = document.createElement("tr");
        tr.className = "dt-empty";
        tr.innerHTML = `<td colspan="${this.visibleColCount()}"><i class="bi bi-inbox"></i>${this.rows.length ? "موردی با این مشخصات پیدا نشد." : "هنوز داده\u200cای وجود ندارد."}</td>`;
        frag.append(tr);
      }
      this.tbody.replaceChildren(frag);

      if (this.info) {
        const total = this.rows.length;
        this.info.textContent = rows.length
          ? `نمایش ${fa(start + 1)} تا ${fa(start + visible.length)} از ${fa(rows.length)} مورد${rows.length < total ? ` (فیلترشده از ${fa(total)})` : ""}`
          : "بدون نتیجه";
      }
      this.renderPages(pages);
      this.updateBulk();
      this.emit("change", { total: rows.length, page: this.page });
    }

    highlight(row) {
      this.cols.forEach((c) => {
        const td = row.cells[c.i];
        if (!td || td.dataset.raw === undefined) return;
        const raw = td.dataset.raw;
        if (!this.query) { if (td.textContent !== raw || td.childElementCount) td.textContent = raw; return; }
        /* find the query in the normalised text, mark the same positions in the original text */
        const n = norm(raw), at = n.indexOf(this.query);
        if (at < 0) { if (td.childElementCount) td.textContent = raw; return; }
        const lead = raw.length - raw.trimStart().length;          /* norm() trims the start */
        const s = at + lead, e = s + this.query.length;
        td.innerHTML = `${esc(raw.slice(0, s))}<mark>${esc(raw.slice(s, e))}</mark>${esc(raw.slice(e))}`;
      });
    }

    renderPages(pages) {
      if (!this.pages) return;
      const p = this.page;
      const item = (page, label, { active, disabled, aria } = {}) =>
        `<li class="page-item${active ? " active" : ""}${disabled ? " disabled" : ""}"><a class="page-link" href="#" data-page="${page}"${active ? ' aria-current="page"' : ""}${aria ? ` aria-label="${aria}"` : ""}${disabled ? ' tabindex="-1" aria-disabled="true"' : ""}>${label}</a></li>`;
      const nums = [];
      for (let i = 1; i <= pages; i += 1) {
        if (i === 1 || i === pages || Math.abs(i - p) <= 1) nums.push(i);
        else if (nums[nums.length - 1] !== "...") nums.push("...");
      }
      this.pages.innerHTML =
        item(p - 1, '<i class="bi bi-chevron-right"></i>', { disabled: p === 1, aria: "صفحه\u200cی قبل" }) +
        nums.map((n) => (n === "..." ? '<li class="page-item page-gap disabled"><span class="page-link">...</span></li>' : item(n, fa(n), { active: n === p }))).join("") +
        item(p + 1, '<i class="bi bi-chevron-left"></i>', { disabled: p === pages, aria: "صفحه\u200cی بعد" });
    }

    visibleColCount() { return this.offset + this.cols.filter((c) => !c.hidden).length; }
    applyHidden(only) {
      const rows = only ? [only] : this.rows;
      this.cols.forEach((c) => {
        c.th.hidden = c.hidden;
        rows.forEach((r) => { if (r.cells[c.i]) r.cells[c.i].hidden = c.hidden; });
      });
    }

    /* ---------- selection & bulk actions ---------- */
    setSelected(row, on) {
      row.selected = on;
      row.tr.classList.toggle("is-selected", on);
      if (row.box) row.box.checked = on;
    }
    selectAll(on) { this.filtered.forEach((r) => this.setSelected(r, on)); this.updateBulk(); }
    getSelected() { return this.rows.filter((r) => r.selected).map((r) => this.rowData(r)); }

    updateBulk() {
      if (!this.selectable) return;
      const shown = this.filtered;
      const n = this.rows.filter((r) => r.selected).length;
      const inView = shown.filter((r) => r.selected).length;
      if (this.allBox) {
        this.allBox.checked = shown.length > 0 && inView === shown.length;
        this.allBox.indeterminate = inView > 0 && inView < shown.length;
      }
      if (this.bulk) {
        this.bulk.hidden = n === 0;
        const count = this.bulk.querySelector("[data-dt-count]");
        if (count) count.textContent = `${fa(n)} مورد انتخاب شده`;
      }
    }

    bulkAction(action) {
      const rows = this.rows.filter((r) => r.selected);
      if (action === "clear") { rows.forEach((r) => this.setSelected(r, false)); this.updateBulk(); return; }
      if (!rows.length) return;
      if (action === "export") this.exportCSV(rows);
      else if (action === "delete") this.remove(rows);
      else this.emit("action", { action, rows: rows.map((r) => this.rowData(r)) });
    }

    remove(rows) {
      const data = rows.map((r) => this.rowData(r));
      this.rows = this.rows.filter((r) => !rows.includes(r));
      notify(`${fa(rows.length)} ردیف حذف شد`);
      this.render();
      this.emit("delete", { rows: data });                     /* call your API here */
    }

    /* ---------- CSV (opens correctly in Excel, Persian included) ---------- */
    exportCSV(rows) {
      const cols = this.cols.filter((c) => !c.hidden && c.label && c.th.dataset.export !== "false");
      const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
      const lines = [cols.map((c) => cell(c.label)).join(",")];
      rows.forEach((r) => lines.push(cols.map((c) => {
        const td = r.cells[c.i];
        return cell(td ? (td.dataset.export ?? td.dataset.value ?? td.textContent.trim()) : "");
      }).join(",")));
      const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${this.exportName}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      notify(`${fa(rows.length)} ردیف در فایل CSV ذخیره شد`);
    }

    refresh() { this.rows.forEach((r) => this.index(r)); this.render(); }
    emit(name, detail) { this.root.dispatchEvent(new CustomEvent(`datatable:${name}`, { bubbles: true, detail })); }
  }

  window.DataTable = { attach: (root, options) => root.datatable || new DataTable(root, options) };
  document.querySelectorAll("[data-datatable]").forEach((root) => window.DataTable.attach(root));
})();
