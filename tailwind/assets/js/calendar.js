/* =========================================================
   calendar.js - calendar.html only
   Needs: datepicker.js (Persian <-> Gregorian conversion), app.js
   ---------------------------------------------------------
   EVENTS is sample data (dates are made relative to today so the
   demo always looks alive). Replace it with your API, e.g.
     const EVENTS = await (await fetch("/api/events?month=1405-07")).json();
   Event shape: { id, title, date: "2026-10-18", start: "10:00", end: "11:00",
                  allDay: false, cat: "work" | "meeting" | "personal" | "deadline", note }
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const root = document.querySelector(".js-calendar");
  if (!root || !window.DatePicker) return;

  const fa = (n) => Number(n).toLocaleString("fa-IR", { useGrouping: false });
  const faTime = (t) => String(t || "").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pad = (n) => String(n).padStart(2, "0");
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

  const J_MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
  const G_MONTHS = ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر"];
  const WEEK = ["شنبه", "یکشنبه", "دوشنبه", "سه\u200cشنبه", "چهارشنبه", "پنجشنبه", "جمعه"];   /* starts on Saturday */
  const CATS = { work: ["کاری", "primary"], meeting: ["جلسه", "info"], personal: ["شخصی", "success"], deadline: ["مهلت", "danger"] };

  /* ===================== SAMPLE DATA ===================== */
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const on = (offset) => isoOf(addDays(today, offset));
  let EVENTS = [
    { id: 1, title: "جلسه\u200cی هفتگی تیم", date: on(0), start: "10:00", end: "11:00", cat: "meeting", note: "مرور کارهای هفته" },
    { id: 2, title: "تحویل طرح صفحه\u200cی پرداخت", date: on(2), allDay: true, cat: "deadline", note: "" },
    { id: 3, title: "تماس با تأمین\u200cکننده", date: on(1), start: "14:30", end: "15:00", cat: "work", note: "" },
    { id: 4, title: "باشگاه", date: on(1), start: "19:00", end: "20:30", cat: "personal", note: "" },
    { id: 5, title: "شروع کمپین پاییز", date: on(5), allDay: true, cat: "work", note: "انتشار بنرها و ارسال پیامک" },
    { id: 6, title: "جلسه با سرمایه\u200cگذار", date: on(7), start: "11:00", end: "12:30", cat: "meeting", note: "" },
    { id: 7, title: "تولد سارا", date: on(9), allDay: true, cat: "personal", note: "" },
    { id: 8, title: "گزارش مالی ماهانه", date: on(12), start: "09:00", end: "10:00", cat: "deadline", note: "" },
    { id: 9, title: "بازبینی کد", date: on(-2), start: "16:00", end: "17:00", cat: "work", note: "" },
    { id: 10, title: "دمو برای مشتری", date: on(-5), start: "13:00", end: "14:00", cat: "meeting", note: "" },
    { id: 11, title: "به\u200cروزرسانی سرور", date: on(0), start: "23:00", end: "23:30", cat: "work", note: "" },
    { id: 12, title: "بررسی سفارش\u200cهای معوق", date: on(0), start: "15:00", end: "16:00", cat: "work", note: "" },
  ];
  /* ======================================================= */

  let system = "jalali";                                    /* or "gregorian" */
  let view = "month";
  let cursor = DatePicker.toJalali(today.getFullYear(), today.getMonth() + 1, today.getDate());   /* {y, m} of the shown month */
  const shownCats = new Set(Object.keys(CATS));

  const grid = root.querySelector(".js-grid");
  const listEl = root.querySelector(".js-list");
  const title = root.querySelector(".js-title");

  /* ---------- month math in either calendar ---------- */
  function monthInfo() {
    if (system === "jalali") {
      const g = DatePicker.toGregorian(cursor.y, cursor.m, 1);
      const ny = cursor.m === 12 ? cursor.y + 1 : cursor.y, nm = cursor.m === 12 ? 1 : cursor.m + 1;
      const g2 = DatePicker.toGregorian(ny, nm, 1);
      const first = new Date(g.y, g.m - 1, g.d), next = new Date(g2.y, g2.m - 1, g2.d);
      return { first, days: Math.round((next - first) / 86400000), label: `${J_MONTHS[cursor.m - 1]} ${fa(cursor.y)}` };
    }
    const first = new Date(cursor.y, cursor.m - 1, 1);
    return { first, days: new Date(cursor.y, cursor.m, 0).getDate(), label: `${G_MONTHS[cursor.m - 1]} ${fa(cursor.y)}` };
  }
  const dayNumber = (d) => (system === "jalali" ? DatePicker.toJalali(d.getFullYear(), d.getMonth() + 1, d.getDate()).d : d.getDate());
  const otherNumber = (d) => (system === "jalali" ? d.getDate() : DatePicker.toJalali(d.getFullYear(), d.getMonth() + 1, d.getDate()).d);
  function longDate(d) {
    const j = DatePicker.toJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const w = WEEK[(d.getDay() + 1) % 7];
    return system === "jalali" ? `${w} ${fa(j.d)} ${J_MONTHS[j.m - 1]}` : `${w} ${fa(d.getDate())} ${G_MONTHS[d.getMonth()]}`;
  }

  const eventsOn = (iso) => EVENTS.filter((e) => e.date === iso && shownCats.has(e.cat)).sort((a, b) => (a.allDay ? -1 : b.allDay ? 1 : (a.start || "").localeCompare(b.start || "")));
  const chip = (e) => `<button type="button" class="cal-event tone-${CATS[e.cat][1]}" data-event="${e.id}" title="${esc(e.title)}">${e.allDay ? "" : `<time>${faTime(e.start)}</time>`}<span>${esc(e.title)}</span></button>`;

  /* ---------- render ---------- */
  function render() {
    const info = monthInfo();
    title.textContent = info.label;
    grid.hidden = view !== "month";
    listEl.hidden = view !== "list";
    if (view === "month") renderMonth(info); else renderList(info);
    renderUpcoming();
  }

  function renderMonth(info) {
    const lead = (info.first.getDay() + 1) % 7;            /* columns before day 1 (week starts on Saturday) */
    const cells = Math.ceil((lead + info.days) / 7) * 7;
    const start = addDays(info.first, -lead);
    let html = WEEK.map((w, i) => `<div class="cal-head${i === 6 ? " is-holiday" : ""}" role="columnheader"><span class="hidden md:inline">${w}</span><span class="md:hidden">${w[0]}</span></div>`).join("");
    for (let i = 0; i < cells; i += 1) {
      const d = addDays(start, i), iso = isoOf(d);
      const outside = i < lead || i >= lead + info.days;
      const evs = eventsOn(iso);
      const more = evs.length - 3;
      html += `<div class="cal-day${outside ? " is-outside" : ""}${iso === isoOf(today) ? " is-today" : ""}${i % 7 === 6 ? " is-holiday" : ""}" role="gridcell" data-date="${iso}">
        <button type="button" class="cal-date js-add-on" aria-label="${longDate(d)}، افزودن رویداد"><b>${fa(dayNumber(d))}</b><small>${fa(otherNumber(d))}</small></button>
        <div class="cal-events">${evs.slice(0, 3).map(chip).join("")}${more > 0 ? `<button type="button" class="cal-more js-more" data-date="${iso}">+${fa(more)} مورد</button>` : ""}</div>
      </div>`;
    }
    grid.innerHTML = html;
  }

  function renderList(info) {
    const days = [];
    for (let i = 0; i < info.days; i += 1) {
      const d = addDays(info.first, i), evs = eventsOn(isoOf(d));
      if (evs.length) days.push(`<li><h3${isoOf(d) === isoOf(today) ? ' class="is-today"' : ""}>${longDate(d)}</h3><div class="cal-list-events">${evs.map((e) =>
        `<button type="button" class="cal-row tone-${CATS[e.cat][1]}" data-event="${e.id}"><span class="label-dot"></span><time>${e.allDay ? "تمام روز" : `${faTime(e.start)} تا ${faTime(e.end)}`}</time><b>${esc(e.title)}</b><span class="badge badge-soft tone-${CATS[e.cat][1]}">${CATS[e.cat][0]}</span></button>`).join("")}</div></li>`);
    }
    listEl.innerHTML = days.join("") || '<li class="cal-list-empty"><i class="bi bi-calendar-x"></i>رویدادی در این ماه نیست.</li>';
  }

  function renderUpcoming() {
    const up = EVENTS.filter((e) => e.date >= isoOf(today) && shownCats.has(e.cat)).sort((a, b) => (a.date + (a.start || "")).localeCompare(b.date + (b.start || ""))).slice(0, 6);
    document.querySelector(".js-upcoming").innerHTML = up.map((e) => {
      const d = fromIso(e.date);
      return `<li><button type="button" class="cal-up tone-${CATS[e.cat][1]}" data-event="${e.id}"><span class="cal-up-date"><b>${fa(dayNumber(d))}</b><small>${(system === "jalali" ? J_MONTHS[DatePicker.toJalali(d.getFullYear(), d.getMonth() + 1, d.getDate()).m - 1] : G_MONTHS[d.getMonth()])}</small></span><span class="cal-up-text"><b>${esc(e.title)}</b><small>${e.allDay ? "تمام روز" : `${faTime(e.start)} تا ${faTime(e.end)}`}</small></span></button></li>`;
    }).join("") || '<li class="text-soft small">رویداد پیش\u200cرویی نیست.</li>';
  }

  /* ---------- navigation ---------- */
  function shift(n) {
    cursor.m += n;
    if (cursor.m < 1) { cursor.m = 12; cursor.y -= 1; }
    if (cursor.m > 12) { cursor.m = 1; cursor.y += 1; }
    render();
  }
  function goToday() {
    cursor = system === "jalali" ? DatePicker.toJalali(today.getFullYear(), today.getMonth() + 1, today.getDate()) : { y: today.getFullYear(), m: today.getMonth() + 1 };
    render();
  }
  root.querySelector(".js-prev").addEventListener("click", () => shift(-1));
  root.querySelector(".js-next").addEventListener("click", () => shift(1));
  root.querySelector(".js-today").addEventListener("click", goToday);

  function segGroup(sel, cb) {
    const g = root.querySelector(sel);
    g.addEventListener("click", (e) => {
      const b = e.target.closest(".seg");
      if (!b) return;
      g.querySelectorAll(".seg").forEach((s) => { s.classList.toggle("active", s === b); s.setAttribute("aria-pressed", String(s === b)); });
      cb(b);
    });
  }
  segGroup(".js-system", (b) => {
    /* keep showing (roughly) the same month in the other calendar */
    const mid = addDays(monthInfo().first, 14);
    system = b.dataset.system;
    cursor = system === "jalali" ? DatePicker.toJalali(mid.getFullYear(), mid.getMonth() + 1, mid.getDate()) : { y: mid.getFullYear(), m: mid.getMonth() + 1 };
    render();
  });
  segGroup(".js-view", (b) => { view = b.dataset.view; render(); });

  document.querySelectorAll(".js-cat").forEach((cb) => cb.addEventListener("change", () => {
    if (cb.checked) shownCats.add(cb.value); else shownCats.delete(cb.value);
    render();
  }));

  /* ---------- modal: add / edit / delete ---------- */
  const modalEl = document.getElementById("eventModal");
  const modal = () => ({ show: () => HSOverlay.open(modalEl), hide: () => HSOverlay.close(modalEl) });   /* Preline overlay */
  const form = document.querySelector(".js-event-form");
  const dateInput = document.querySelector(".js-ev-date");
  const delBtn = document.querySelector(".js-ev-delete");
  const allDay = form.querySelector(".js-allday");
  const titleInput = form.elements.namedItem("title");      /* (form.title would be the form's own title attribute) */
  let editing = null;

  const syncTime = () => form.querySelectorAll(".js-time-field").forEach((f) => { f.hidden = allDay.checked; });
  allDay.addEventListener("change", syncTime);

  function openModal(evt, iso) {
    editing = evt || null;
    form.reset();
    form.classList.remove("was-validated");
    document.getElementById("eventTitle").textContent = evt ? "ویرایش رویداد" : "رویداد جدید";
    delBtn.hidden = !evt;
    if (evt) {
      titleInput.value = evt.title;
      form.cat.value = evt.cat;
      allDay.checked = !!evt.allDay;
      form.start.value = evt.start || "10:00";
      form.end.value = evt.end || "11:00";
      form.note.value = evt.note || "";
    }
    syncTime();
    dateInput.datepicker?.setIso(evt ? evt.date : (iso || isoOf(today)));
    modal().show();
  }

  root.addEventListener("click", (e) => {
    const ev = e.target.closest("[data-event]");
    if (ev) { openModal(EVENTS.find((x) => x.id === Number(ev.dataset.event))); return; }
    const more = e.target.closest(".js-more");
    if (more) {                                             /* "+n" -> open that month in the list view */
      root.querySelector('.js-view [data-view="list"]').click();
      return;
    }
    const add = e.target.closest(".js-add-on");
    if (add) openModal(null, add.closest("[data-date]").dataset.date);
  });
  document.querySelector(".js-upcoming").addEventListener("click", (e) => {
    const ev = e.target.closest("[data-event]");
    if (ev) openModal(EVENTS.find((x) => x.id === Number(ev.dataset.event)));
  });
  document.querySelector(".js-new-event").addEventListener("click", () => openModal(null));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const iso = document.getElementById("evDateIso").value;
    if (!form.checkValidity() || !iso) { form.classList.add("was-validated"); if (!iso) dateInput.focus(); return; }
    const data = { title: titleInput.value.trim(), date: iso, cat: form.cat.value, allDay: allDay.checked, start: form.start.value, end: form.end.value, note: form.note.value.trim() };
    if (editing) Object.assign(editing, data);
    else EVENTS.push({ id: Date.now(), ...data });
    modal().hide();
    notify(editing ? "رویداد به\u200cروز شد" : "رویداد اضافه شد");    /* DEMO: send to your API */
    render();
  });
  delBtn.addEventListener("click", () => {
    if (!editing) return;
    EVENTS = EVENTS.filter((x) => x !== editing);
    modal().hide();
    notify("رویداد حذف شد");
    render();
  });

  render();
})();
