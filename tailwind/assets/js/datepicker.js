/* =========================================================
   datepicker.js - Persian (Jalali / شمسی) and Gregorian (میلادی)
   date picker. No library needed; works on any page.
   ---------------------------------------------------------
   Usage - just add data attributes:

     <input class="form-control" data-datepicker>                       شمسی، یک تاریخ
     <input class="form-control" data-datepicker data-calendar="gregorian">  میلادی
     <input ... data-datepicker data-time>                                  تاریخ + ساعت
     <input ... data-datepicker data-mode="multiple">                       چند تاریخ
     <div class="date-range" data-datepicker data-mode="range">            بازه با دو ورودی
       <input class="form-control"> <input class="form-control">
     </div>
     <div data-datepicker data-inline data-target="#out"></div>           تقویم ثابت

   Options (data-*)
     data-calendar  "jalali" (default) | "gregorian"
     data-locale    "fa" (default) | "en"      - names, digits, direction, first day of week
     data-mode      "single" (default) | "range" | "multiple"
     data-time      show hour / minute
     data-inline    always visible, rendered inside the element
     data-min / data-max   "today", "+30" / "-7" (days from today) or "2026-10-01" (ISO)
     data-format    default "YYYY/MM/DD" - tokens: YYYY MM M DD D MMMM HH mm
     data-alt       selector of a (hidden) input that receives the ISO value(s)
                    e.g. 2026-10-18 | 2026-10-18T14:30 | 2026-10-01,2026-10-05
     data-target    (inline) element / input that shows the formatted value

   Events (on the element):  "datepicker:change"  detail = { iso: [...], text: "..." }
   JS:  DatePicker.attach(el, { calendar: "gregorian", ... })   el.datepicker.clear()
   ========================================================= */
(function () {
  "use strict";

  /* ================== Calendar math (Julian Day Numbers) ==================
     Jalali algorithm from jalaali-js - MIT License, Copyright (c) 2020
     Behrang Norouzinia (full notice in THIRD-PARTY-NOTICES.md).
     Every date is stored internally as a day number (jdn), so both
     calendars, comparisons and ranges use the same plain integers. */
  const div = (a, b) => ~~(a / b);
  const mod = (a, b) => a - ~~(a / b) * b;                   /* truncating - as the Jalali algorithm expects */
  const pmod = (a, b) => ((a % b) + b) % b;                  /* always 0 ... b-1 - for weekday columns */
  const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];

  function jalCal(jy, withoutLeap) {
    let gy = jy + 621, leapJ = -14, jp = BREAKS[0], jm, jump, n, i;
    for (i = 1; i < BREAKS.length; i += 1) {
      jm = BREAKS[i];
      jump = jm - jp;
      if (jy < jm) break;
      leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
      jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
    const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    const march = 20 + leapJ - leapG;
    if (withoutLeap) return { gy, march };
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    let leap = mod(mod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;
    return { leap, gy, march };
  }
  function g2d(gy, gm, gd) {
    const d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
    return d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  }
  function d2g(jdn) {
    let j = 4 * jdn + 139361631;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    const i = div(mod(j, 1461), 4) * 5 + 308;
    const gd = div(mod(i, 153), 5) + 1;
    const gm = mod(div(i, 153), 12) + 1;
    return { y: div(j, 1461) - 100100 + div(8 - gm, 6), m: gm, d: gd };
  }
  function j2d(jy, jm, jd) {
    const r = jalCal(jy, true);
    return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  }
  function d2j(jdn) {
    const gy = d2g(jdn).y;
    let jy = gy - 621, jd, jm;
    const r = jalCal(jy, false);
    let k = jdn - g2d(gy, 3, r.march);
    if (k >= 0) {
      if (k <= 185) return { y: jy, m: 1 + div(k, 31), d: mod(k, 31) + 1 };
      k -= 186;
    } else {
      jy -= 1;
      k += 179;
      if (r.leap === 1) k += 1;
    }
    jm = 7 + div(k, 30);
    jd = mod(k, 30) + 1;
    return { y: jy, m: jm, d: jd };
  }

  const CALENDARS = {
    jalali: {
      toJdn: j2d,
      fromJdn: d2j,
      monthLength: (y, m) => (m <= 6 ? 31 : m <= 11 ? 30 : jalCal(y).leap === 0 ? 30 : 29),
      months: {
        fa: ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"],
        en: ["Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar", "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand"],
      },
    },
    gregorian: {
      toJdn: g2d,
      fromJdn: d2g,
      monthLength: (y, m) => [31, (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1],
      months: {
        fa: ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر"],
        en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      },
    },
  };

  /* weekday arrays are indexed like JS: 0 = Sunday ... 6 = Saturday */
  const LOCALES = {
    fa: {
      dir: "rtl", weekStart: 6, weekend: [5],
      days: ["ی", "د", "س", "چ", "پ", "ج", "ش"],
      daysLong: ["یکشنبه", "دوشنبه", "سه\u200cشنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"],
      today: "امروز", clear: "پاک کردن", done: "تأیید", time: "ساعت", dialog: "انتخاب تاریخ",
      prev: "قبلی", next: "بعدی", rangeSep: " تا ", listSep: "، ",
    },
    en: {
      dir: "ltr", weekStart: 0, weekend: [0, 6],
      days: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
      daysLong: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      today: "Today", clear: "Clear", done: "Done", time: "Time", dialog: "Choose date",
      prev: "Previous", next: "Next", rangeSep: " - ", listSep: ", ",
    },
  };

  /* ---------- Small helpers ---------- */
  const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
  const toFa = (s) => String(s).replace(/\d/g, (d) => FA_DIGITS[d]);
  const toLatin = (s) => String(s).replace(/[۰-۹]/g, (d) => FA_DIGITS.indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const pad = (n) => String(n).padStart(2, "0");
  const weekday = (jdn) => pmod(jdn + 1, 7);                       /* 0 = Sunday */
  const todayJdn = () => { const t = new Date(); return g2d(t.getFullYear(), t.getMonth() + 1, t.getDate()); };
  const isoOf = (jdn) => { const g = d2g(jdn); return `${g.y}-${pad(g.m)}-${pad(g.d)}`; };
  const el = (tag, cls, attrs = {}) => { const e = document.createElement(tag); if (cls) e.className = cls; Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); return e; };

  function parseLimit(v) {                                        /* "today" | "+30" | "-7" | "2026-10-01" */
    if (!v) return null;
    if (v === "today") return todayJdn();
    if (/^[+-]\d+$/.test(v)) return todayJdn() + Number(v);
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v);
    return m ? g2d(+m[1], +m[2], +m[3]) : null;
  }

  /* ================== The picker ================== */
  class DatePicker {
    constructor(host, options = {}) {
      const ds = host.dataset;
      this.host = host;
      this.cal = CALENDARS[options.calendar || ds.calendar || "jalali"] || CALENDARS.jalali;
      this.calName = options.calendar || ds.calendar || "jalali";
      this.loc = LOCALES[options.locale || ds.locale || "fa"] || LOCALES.fa;
      this.locName = LOCALES[options.locale || ds.locale] ? (options.locale || ds.locale) : "fa";
      this.mode = options.mode || ds.mode || "single";
      this.withTime = options.time ?? ("time" in ds);
      this.inline = options.inline ?? ("inline" in ds);
      this.format = options.format || ds.format || "YYYY/MM/DD";
      this.min = parseLimit(options.min || ds.min);
      this.max = parseLimit(options.max || ds.max);
      this.alt = document.querySelector(options.alt || ds.alt || null);
      this.target = document.querySelector(options.target || ds.target || null);
      this.inputs = host.matches("input") ? [host] : [...host.querySelectorAll("input:not([type=hidden])")];

      this.selected = [];                     /* day numbers */
      this.hover = null;                      /* range preview */
      const now = new Date();
      this.time = { h: now.getHours(), m: 0 };
      this.view = "days";                     /* days | months | years */
      this.focusJdn = todayJdn();
      this.setViewTo(this.focusJdn);

      this.build();
      if (this.inline) {
        host.classList.add("dp-inline-host");
        host.append(this.pop);
        this.render();
      } else {
        this.bindInputs();
      }
      host.datepicker = this;
    }

    /* ---------- digits / names ---------- */
    num(n) { return this.locName === "fa" ? toFa(n) : String(n); }
    ymd(jdn) { return this.cal.fromJdn(jdn); }
    monthName(m) { return this.cal.months[this.locName][m - 1]; }
    setViewTo(jdn) { const d = this.ymd(jdn); this.vy = d.y; this.vm = d.m; }
    disabled(jdn) { return (this.min !== null && jdn < this.min) || (this.max !== null && jdn > this.max); }

    formatDate(jdn) {
      const d = this.ymd(jdn);
      const map = { YYYY: d.y, MMMM: this.monthName(d.m), MM: pad(d.m), M: d.m, DD: pad(d.d), D: d.d, HH: pad(this.time.h), mm: pad(this.time.m) };
      let out = this.format.replace(/YYYY|MMMM|MM|DD|HH|mm|M|D/g, (t) => map[t]);
      if (this.withTime && !/HH/.test(this.format)) out += ` ${pad(this.time.h)}:${pad(this.time.m)}`;
      return this.locName === "fa" ? toFa(out) : out;
    }

    /* ---------- DOM ---------- */
    build() {
      const L = this.loc;
      this.pop = el("div", `dp${this.inline ? " dp-inline" : ""}`, { dir: L.dir, role: this.inline ? "group" : "dialog", "aria-label": L.dialog });
      if (!this.inline) this.pop.hidden = true;

      const head = el("div", "dp-head");
      this.prevBtn = el("button", "dp-nav", { type: "button", "aria-label": L.prev });
      this.prevBtn.innerHTML = `<i class="bi bi-chevron-${L.dir === "rtl" ? "right" : "left"}"></i>`;
      this.nextBtn = el("button", "dp-nav", { type: "button", "aria-label": L.next });
      this.nextBtn.innerHTML = `<i class="bi bi-chevron-${L.dir === "rtl" ? "left" : "right"}"></i>`;
      this.titleBtn = el("button", "dp-title", { type: "button", "aria-live": "polite" });
      head.append(this.prevBtn, this.titleBtn, this.nextBtn);

      this.body = el("div", "dp-body");

      this.pop.append(head, this.body);

      if (this.withTime) {
        const row = el("div", "dp-time");
        row.innerHTML = `<i class="bi bi-clock"></i><span>${L.time}</span>`;
        this.hourIn = el("input", "dp-time-in", { type: "number", min: "0", max: "23", "aria-label": "hour", inputmode: "numeric" });
        this.minIn = el("input", "dp-time-in", { type: "number", min: "0", max: "59", step: "5", "aria-label": "minute", inputmode: "numeric" });
        const sep = el("b");
        sep.textContent = ":";
        const box = el("div", "dp-time-box", { dir: "ltr" });
        box.append(this.hourIn, sep, this.minIn);
        row.append(box);
        this.pop.append(row);
        const onTime = () => {
          this.time.h = Math.min(23, Math.max(0, Number(this.hourIn.value) || 0));
          this.time.m = Math.min(59, Math.max(0, Number(this.minIn.value) || 0));
          if (this.selected.length) this.commit(false);
        };
        this.hourIn.addEventListener("change", onTime);
        this.minIn.addEventListener("change", onTime);
      }

      const foot = el("div", "dp-foot");
      this.todayBtn = el("button", "dp-link", { type: "button" });
      this.todayBtn.textContent = L.today;
      this.clearBtn = el("button", "dp-link is-muted", { type: "button" });
      this.clearBtn.textContent = L.clear;
      foot.append(this.todayBtn, this.clearBtn);
      if (!this.inline && (this.mode === "multiple" || this.withTime)) {
        this.doneBtn = el("button", "dp-done", { type: "button" });
        this.doneBtn.textContent = L.done;
        foot.append(this.doneBtn);
        this.doneBtn.addEventListener("click", () => this.close(true));
      }
      this.pop.append(foot);

      /* events */
      this.prevBtn.addEventListener("click", () => this.step(-1));
      this.nextBtn.addEventListener("click", () => this.step(1));
      this.titleBtn.addEventListener("click", () => { this.view = this.view === "days" ? "months" : "years"; this.render(); });
      this.todayBtn.addEventListener("click", () => {
        const t = todayJdn();
        this.view = "days";
        this.setViewTo(t);
        this.focusJdn = t;
        if (!this.disabled(t)) this.pick(t); else this.render();
      });
      this.clearBtn.addEventListener("click", () => this.clear());
      this.body.addEventListener("click", (e) => this.onBodyClick(e));
      this.body.addEventListener("mouseover", (e) => {
        if (this.mode !== "range" || this.selected.length !== 1) return;
        const b = e.target.closest("[data-jdn]");
        const h = b ? Number(b.dataset.jdn) : null;
        if (h !== this.hover) { this.hover = h; this.paintRange(); }
      });
      this.body.addEventListener("keydown", (e) => this.onKey(e));
      this.pop.addEventListener("keydown", (e) => { if (e.key === "Escape" && !this.inline) { this.close(); this.inputs[0]?.focus(); } });
    }

    bindInputs() {
      document.body.append(this.pop);
      this.inputs.forEach((input) => {
        input.setAttribute("autocomplete", "off");
        input.setAttribute("aria-haspopup", "dialog");
        if (this.locName === "en" || this.calName === "gregorian") input.setAttribute("dir", input.getAttribute("dir") || "ltr");
        input.addEventListener("focus", () => this.open(input));
        input.addEventListener("click", () => this.open(input));
        input.addEventListener("keydown", (e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); this.open(input); this.focusDay(); }
          if (e.key === "Escape") this.close();
          if (e.key === "Tab") this.close();
        });
        input.addEventListener("change", (e) => { if (!e.detail?.fromPicker) this.parseTyped(); });
      });
      this.onDocDown = (e) => { if (!this.pop.contains(e.target) && !this.host.contains(e.target) && !this.inputs.includes(e.target)) this.close(); };
      this.onReposition = () => this.place();
    }

    /* ---------- open / close / position ---------- */
    open(input) {
      this.activeInput = input;
      if (!this.pop.hidden) { this.place(); return; }
      const base = this.selected[this.mode === "range" && input === this.inputs[1] && this.selected[1] ? 1 : 0];
      this.focusJdn = base ?? (this.min !== null && todayJdn() < this.min ? this.min : todayJdn());
      this.setViewTo(this.focusJdn);
      this.view = "days";
      this.render();
      this.pop.hidden = false;
      this.place();
      document.addEventListener("pointerdown", this.onDocDown);
      window.addEventListener("resize", this.onReposition);
      window.addEventListener("scroll", this.onReposition, true);
      this.inputs.forEach((i) => i.setAttribute("aria-expanded", "true"));
    }
    close(fromDone) {
      if (this.inline || this.pop.hidden) return;
      if (fromDone && this.selected.length) this.commit(false);
      this.pop.hidden = true;
      this.hover = null;
      document.removeEventListener("pointerdown", this.onDocDown);
      window.removeEventListener("resize", this.onReposition);
      window.removeEventListener("scroll", this.onReposition, true);
      this.inputs.forEach((i) => i.setAttribute("aria-expanded", "false"));
    }
    place() {
      const anchor = this.inputs.length > 1 ? this.host : (this.activeInput || this.host);
      const r = anchor.getBoundingClientRect();
      const small = window.innerWidth < 576;
      this.pop.classList.toggle("dp-sheet", small);                  /* bottom sheet on phones */
      if (small) { this.pop.style.left = this.pop.style.top = ""; return; }
      const w = this.pop.offsetWidth, h = this.pop.offsetHeight, gap = 8;
      let left = this.loc.dir === "rtl" ? r.right - w : r.left;
      left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
      let top = r.bottom + gap;
      if (top + h > window.innerHeight && r.top - h - gap > 0) top = r.top - h - gap;   /* flip above */
      this.pop.style.left = `${left + window.scrollX}px`;
      this.pop.style.top = `${top + window.scrollY}px`;
    }

    /* ---------- rendering ---------- */
    render() {
      const L = this.loc;
      this.body.replaceChildren();
      this.body.dataset.view = this.view;

      if (this.view === "days") {
        this.titleBtn.textContent = `${this.monthName(this.vm)} ${this.num(this.vy)}`;
        const week = el("div", "dp-week", { "aria-hidden": "true" });
        for (let i = 0; i < 7; i += 1) {
          const day = (L.weekStart + i) % 7;
          const s = el("span", L.weekend.includes(day) ? "is-weekend" : "");
          s.textContent = L.days[day];
          s.title = L.daysLong[day];
          week.append(s);
        }
        const grid = el("div", "dp-days", { role: "grid" });
        const first = this.cal.toJdn(this.vy, this.vm, 1);
        const start = first - pmod(weekday(first) - L.weekStart, 7);
        const last = first + this.cal.monthLength(this.vy, this.vm) - 1;
        const today = todayJdn();
        if (this.focusJdn < first || this.focusJdn > last) this.focusJdn = Math.min(Math.max(this.focusJdn, first), last);

        for (let jdn = start; jdn < start + 42; jdn += 1) {
          const d = this.ymd(jdn);
          const b = el("button", "dp-day", { type: "button", "data-jdn": jdn, tabindex: jdn === this.focusJdn ? "0" : "-1" });
          b.textContent = this.num(d.d);
          b.setAttribute("aria-label", `${L.daysLong[weekday(jdn)]} ${this.num(d.d)} ${this.monthName(d.m)} ${this.num(d.y)}`);
          if (jdn < first || jdn > last) b.classList.add("is-outside");
          if (L.weekend.includes(weekday(jdn))) b.classList.add("is-weekend");
          if (jdn === today) { b.classList.add("is-today"); b.setAttribute("aria-current", "date"); }
          if (this.disabled(jdn)) b.disabled = true;
          grid.append(b);
        }
        this.body.append(week, grid);
        this.paintRange();
      } else if (this.view === "months") {
        this.titleBtn.textContent = this.num(this.vy);
        const grid = el("div", "dp-grid");
        this.cal.months[this.locName].forEach((name, i) => {
          const b = el("button", `dp-cell${i + 1 === this.vm ? " is-selected" : ""}`, { type: "button", "data-month": i + 1 });
          b.textContent = name;
          grid.append(b);
        });
        this.body.append(grid);
      } else {
        const from = this.vy - pmod(this.vy, 12);
        this.titleBtn.textContent = `${this.num(from)} - ${this.num(from + 11)}`;
        const grid = el("div", "dp-grid");
        for (let y = from; y < from + 12; y += 1) {
          const b = el("button", `dp-cell${y === this.vy ? " is-selected" : ""}`, { type: "button", "data-year": y });
          b.textContent = this.num(y);
          grid.append(b);
        }
        this.body.append(grid);
      }
      this.titleBtn.disabled = this.view === "years";
      if (this.withTime) { this.hourIn.value = pad(this.time.h); this.minIn.value = pad(this.time.m); }
    }

    /* selected / in-range classes (also used for the hover preview) */
    paintRange() {
      const [a, b] = this.selected;
      let lo = null, hi = null;
      if (this.mode === "range" && a !== undefined) {
        const end = b ?? this.hover;
        if (end !== null && end !== undefined) { lo = Math.min(a, end); hi = Math.max(a, end); }
      }
      this.body.querySelectorAll("[data-jdn]").forEach((btn) => {
        const j = Number(btn.dataset.jdn);
        const sel = this.selected.includes(j);
        btn.classList.toggle("is-selected", sel);
        btn.setAttribute("aria-pressed", String(sel));
        btn.classList.toggle("in-range", lo !== null && j > lo && j < hi);
        btn.classList.toggle("range-start", lo !== null && j === lo && lo !== hi);
        btn.classList.toggle("range-end", lo !== null && j === hi && lo !== hi);
      });
    }

    step(dir) {
      if (this.view === "days") {
        this.vm += dir;
        if (this.vm < 1) { this.vm = 12; this.vy -= 1; }
        if (this.vm > 12) { this.vm = 1; this.vy += 1; }
        this.focusJdn = this.cal.toJdn(this.vy, this.vm, 1);
      } else {
        this.vy += dir * (this.view === "months" ? 1 : 12);
      }
      this.render();
    }

    onBodyClick(e) {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      if (b.dataset.month) { this.vm = Number(b.dataset.month); this.view = "days"; this.focusJdn = this.cal.toJdn(this.vy, this.vm, 1); this.render(); return; }
      if (b.dataset.year) { this.vy = Number(b.dataset.year); this.view = "months"; this.render(); return; }
      if (b.dataset.jdn) this.pick(Number(b.dataset.jdn));
    }

    onKey(e) {
      if (this.view !== "days" || !e.target.dataset.jdn) return;
      const rtl = this.loc.dir === "rtl";
      const moves = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -7, ArrowDown: 7 };
      let next = null;
      if (moves[e.key] !== undefined) next = Number(e.target.dataset.jdn) + moves[e.key];
      if (e.key === "PageUp" || e.key === "PageDown") {
        const d = this.ymd(Number(e.target.dataset.jdn));
        let m = d.m + (e.key === "PageDown" ? 1 : -1), y = d.y;
        if (m < 1) { m = 12; y -= 1; }
        if (m > 12) { m = 1; y += 1; }
        next = this.cal.toJdn(y, m, Math.min(d.d, this.cal.monthLength(y, m)));
      }
      if (e.key === "Home") next = Number(e.target.dataset.jdn) - pmod(weekday(Number(e.target.dataset.jdn)) - this.loc.weekStart, 7);
      if (e.key === "End") next = Number(e.target.dataset.jdn) + 6 - pmod(weekday(Number(e.target.dataset.jdn)) - this.loc.weekStart, 7);
      if (next === null) return;
      e.preventDefault();
      this.focusJdn = next;
      this.setViewTo(next);
      this.render();
      this.focusDay();
    }
    focusDay() { this.body.querySelector('[tabindex="0"]')?.focus(); }

    /* ---------- selection ---------- */
    pick(jdn) {
      if (this.disabled(jdn)) return;
      this.focusJdn = jdn;
      const d = this.ymd(jdn);
      if (d.m !== this.vm || d.y !== this.vy) this.setViewTo(jdn);

      let finished = true;
      if (this.mode === "multiple") {
        const i = this.selected.indexOf(jdn);
        if (i >= 0) this.selected.splice(i, 1); else this.selected.push(jdn);
        this.selected.sort((a, b) => a - b);
        finished = false;
      } else if (this.mode === "range") {
        const [a, b] = this.selected;
        if (a === undefined || b !== undefined || jdn < a) { this.selected = [jdn]; finished = false; }
        else this.selected = [a, jdn];
        this.hover = null;
      } else {
        this.selected = [jdn];
      }
      this.render();
      if (!(this.mode === "range" && this.selected.length < 2)) this.commit(finished && !this.withTime);
      else this.writeRangeStart();
      this.focusDay();
    }

    writeRangeStart() {                               /* first click of a range: show the start already */
      if (this.inputs.length > 1) { this.inputs[0].value = this.formatDate(this.selected[0]); this.inputs[1].value = ""; }
    }

    texts() { return this.selected.map((j) => this.formatDate(j)); }

    commit(closeAfter) {
      const L = this.loc;
      const texts = this.texts();
      const isoList = this.selected.map((j) => isoOf(j) + (this.withTime ? `T${pad(this.time.h)}:${pad(this.time.m)}` : ""));
      let text;
      if (this.mode === "range") text = texts.join(L.rangeSep);
      else if (this.mode === "multiple") text = texts.join(L.listSep);
      else text = texts[0] || "";

      if (this.inputs.length > 1) this.inputs.forEach((input, i) => { input.value = texts[i] || ""; });
      else if (this.inputs[0]) this.inputs[0].value = text;
      if (this.target) { if ("value" in this.target) this.target.value = text; else this.target.textContent = text || "-"; }
      if (this.alt) this.alt.value = isoList.join(",");

      this.inputs.forEach((input) => input.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { fromPicker: true } })));
      this.host.dispatchEvent(new CustomEvent("datepicker:change", { bubbles: true, detail: { iso: isoList, text } }));
      if (closeAfter) this.close();
    }

    clear() {
      this.selected = [];
      this.hover = null;
      this.inputs.forEach((i) => { i.value = ""; });
      if (this.target) { if ("value" in this.target) this.target.value = ""; else this.target.textContent = "-"; }
      if (this.alt) this.alt.value = "";
      this.host.dispatchEvent(new CustomEvent("datepicker:change", { bubbles: true, detail: { iso: [], text: "" } }));
      this.render();
    }

    /* typed value like 1405/7/26 or ۱۴۰۵-۰۷-۲۶ (single mode only) */
    parseTyped() {
      if (this.mode !== "single") return;
      const m = /^(\d{3,4})\D(\d{1,2})\D(\d{1,2})/.exec(toLatin(this.inputs[0].value.trim()));
      if (!m) return;
      const y = +m[1], mo = +m[2], d = +m[3];
      if (mo < 1 || mo > 12 || d < 1 || d > this.cal.monthLength(y, mo)) return;
      const jdn = this.cal.toJdn(y, mo, d);
      if (this.disabled(jdn)) return;
      this.selected = [jdn];
      this.setViewTo(jdn);
      this.commit(false);
      this.render();
    }

    /* ---------- public helpers ---------- */
    setIso(...isoDates) {                              /* el.datepicker.setIso("2026-10-18") */
      this.selected = isoDates.map(parseLimit).filter((j) => j !== null).sort((a, b) => a - b);
      if (this.selected[0] !== undefined) this.setViewTo(this.selected[0]);
      this.render();
      this.commit(false);
    }
  }

  /* ---------- auto start + global access ---------- */
  window.DatePicker = {
    attach: (host, options) => host.datepicker || new DatePicker(host, options),
    toJalali: (gy, gm, gd) => d2j(g2d(gy, gm, gd)),            /* DatePicker.toJalali(2026, 10, 18) -> {y:1405, m:7, d:26} */
    toGregorian: (jy, jm, jd) => d2g(j2d(jy, jm, jd)),
  };
  document.querySelectorAll("[data-datepicker]").forEach((host) => window.DatePicker.attach(host));
})();
