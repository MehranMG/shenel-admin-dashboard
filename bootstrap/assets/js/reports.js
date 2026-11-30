/* =========================================================
   reports.js - reports.html only
   Needs: Chart.js, datepicker.js (for Persian dates), app.js
   ---------------------------------------------------------
   DEMO DATA: makeData(days) invents numbers for a period.
   Replace it with a request to your server, e.g.
     const data = await (await fetch(`/api/reports?from=${from}&to=${to}`)).json();
   and keep the same shape (see the object returned below).
   ========================================================= */
(function () {
  "use strict";

  if (!window.Chart) return;
  const { fa, cssVar, isDark, notify } = window.App;
  const J_MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
  const CATEGORIES = ["صوتی", "پوشیدنی", "لوازم جانبی", "موبایل", "سایر"];
  const CITIES = ["تهران", "اصفهان", "شیراز", "مشهد", "تبریز", "کرج"];
  const PRODUCTS = ["هدفون بی\u200cسیم", "پاوربانک ۲۰ هزار", "کابل شارژ USB-C", "ساعت هوشمند", "هندزفری بی\u200cسیم", "کیبورد مکانیکی"];
  const PRICES = [1250000, 780000, 180000, 4200000, 2100000, 1800000];

  /* ---------- helpers ---------- */
  const palette = () => [1, 2, 3, 4, 5].map((i) => cssVar(`--chart-${i}`));
  const alpha = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, "0");
  const grid = () => (isDark() ? "rgba(255, 235, 215, .08)" : "rgba(150, 110, 70, .14)");
  function seeded(seed) {                                    /* small repeatable random generator */
    return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function jLabel(date) {                                    /* "۲۶ مهر" */
    const j = window.DatePicker ? DatePicker.toJalali(date.getFullYear(), date.getMonth() + 1, date.getDate()) : { m: date.getMonth() + 1, d: date.getDate() };
    return `${fa(j.d)} ${J_MONTHS[j.m - 1]}`;
  }

  /* ---------- DEMO data for the last `days` days ---------- */
  function makeData(days) {
    const rnd = seeded(days * 7919);
    const today = new Date();
    /* buckets: daily up to 31 days, weekly up to 120, monthly beyond */
    const step = days <= 31 ? 1 : days <= 120 ? 7 : 30;
    const n = step === 30 ? 12 : Math.ceil(days / step);
    const t = window.DatePicker ? DatePicker.toJalali(today.getFullYear(), today.getMonth() + 1, today.getDate()) : { m: today.getMonth() + 1 };
    const labels = [], current = [], previous = [];
    for (let i = n - 1; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(d.getDate() - i * step);
      /* yearly view: the last 12 Persian months; otherwise "۲۶ مهر" style days / weeks */
      labels.push(step === 30 ? J_MONTHS[(((t.m - 1 - i) % 12) + 12) % 12] : jLabel(d));
      const base = step * (28 + 12 * Math.sin((n - i) / 3));
      current.push(Math.round(base * (0.85 + rnd() * 0.4)));
      previous.push(Math.round(base * (0.7 + rnd() * 0.35)));
    }
    const revenue = current.reduce((a, b) => a + b, 0), prevRevenue = previous.reduce((a, b) => a + b, 0);
    const orders = Math.round(revenue * (2.4 + rnd() * 0.3)), prevOrders = Math.round(prevRevenue * (2.3 + rnd() * 0.3));
    const conversion = 3 + rnd() * 1.5, prevConversion = 2.8 + rnd() * 1.4;
    const visits = Math.round(orders / (conversion / 100));
    const shares = CATEGORIES.map(() => 5 + rnd() * 30);
    const shareSum = shares.reduce((a, b) => a + b, 0);
    const chN = Math.min(6, n);
    const chLabels = labels.filter((_, i) => i % Math.ceil(n / chN) === 0).slice(-chN);
    return {
      labels, current, previous,
      kpi: {
        revenue:    { value: revenue, prev: prevRevenue, decimals: 0, series: current },
        orders:     { value: orders, prev: prevOrders, decimals: 0, series: current.map((v) => v * 2.4) },
        basket:     { value: (revenue * 1000) / orders, prev: (prevRevenue * 1000) / prevOrders, decimals: 0, series: current.map((v, i) => v / (previous[i] || 1)) },
        conversion: { value: conversion, prev: prevConversion, decimals: 1, series: current.map(() => 2.5 + rnd() * 2) },
      },
      categories: shares.map((s) => Math.round((s / shareSum) * 100)),
      channels: {
        labels: chLabels,
        "آنلاین": chLabels.map(() => Math.round(40 + rnd() * 60) * Math.ceil(step / 2)),
        "حضوری": chLabels.map(() => Math.round(20 + rnd() * 40) * Math.ceil(step / 2)),
        "نمایندگی": chLabels.map(() => Math.round(10 + rnd() * 25) * Math.ceil(step / 2)),
      },
      cities: CITIES.map(() => Math.round(orders * (0.05 + rnd() * 0.3))).sort((a, b) => b - a),
      funnel: [["بازدید از سایت", visits], ["مشاهده\u200cی محصول", Math.round(visits * 0.46)], ["افزودن به سبد", Math.round(visits * 0.14)], ["شروع پرداخت", Math.round(visits * 0.07)], ["خرید موفق", orders]],
      products: PRODUCTS.map((name, i) => ({ name, sales: Math.round(orders * (0.04 + rnd() * 0.12)), price: PRICES[i] })).sort((a, b) => b.sales - a.sales),
    };
  }

  /* ---------- Chart.js defaults (RTL, Persian digits) ---------- */
  function defaults() {
    Chart.defaults.font.family = '"Vazirmatn", Tahoma, sans-serif';
    Chart.defaults.font.weight = 600;
    Chart.defaults.color = cssVar("--c-text-soft");
    Chart.defaults.maintainAspectRatio = false;
    Chart.defaults.interaction.mode = "index";
    Chart.defaults.interaction.intersect = false;
    const L = Chart.defaults.plugins.legend;
    Object.assign(L, { rtl: true, textDirection: "rtl", align: "start" });
    Object.assign(L.labels, { usePointStyle: true, pointStyle: "circle", boxWidth: 8, boxHeight: 8, padding: 14, color: cssVar("--c-text") });
    const T = Chart.defaults.plugins.tooltip;
    Object.assign(T, { rtl: true, textDirection: "rtl", padding: 10, cornerRadius: 10, usePointStyle: true, backgroundColor: isDark() ? "#f4e7d9" : "#4b3623", titleColor: isDark() ? "#2c231d" : "#fff", bodyColor: isDark() ? "#2c231d" : "#fff" });
    T.callbacks.label = (ctx) => {
      const p = ctx.parsed, v = ctx.chart.options.indexAxis === "y" ? p.x : (p.y ?? p);
      return ` ${ctx.dataset.label || ctx.label}: ${fa(v)}`;
    };
  }
  const xAxis = (extra = {}) => ({ reverse: true, grid: { display: false }, border: { display: false }, ticks: { maxRotation: 0, autoSkipPadding: 14 }, ...extra });
  const yAxis = (extra = {}) => ({ position: "right", beginAtZero: true, grid: { color: grid() }, border: { display: false }, ticks: { callback: (v) => fa(v), maxTicksLimit: 6 }, ...extra });

  /* ---------- build everything ---------- */
  const charts = [];
  let data = null;

  function render() {
    charts.splice(0).forEach((c) => c.destroy());
    defaults();
    const c = palette();

    /* KPI numbers + sparklines */
    Object.entries(data.kpi).forEach(([key, k]) => {
      const el = document.querySelector(`[data-kpi="${key}"]`);
      if (el) el.textContent = fa(k.value, k.decimals);
      const delta = ((k.value - k.prev) / k.prev) * 100;
      const tr = document.querySelector(`[data-kpi-trend="${key}"]`);
      if (tr) {
        tr.className = delta >= 0 ? "up" : "down";
        tr.innerHTML = `<i class="bi bi-arrow-${delta >= 0 ? "up" : "down"}-short"></i>${delta >= 0 ? "+" : "−"}${fa(Math.abs(delta).toFixed(1))}٪`;
      }
      const canvas = document.querySelector(`[data-spark="${key}"]`);
      if (canvas) {
        const color = c[Number(canvas.dataset.series)];
        charts.push(new Chart(canvas, {
          type: "line",
          data: { labels: k.series.map((_, i) => i), datasets: [{ data: k.series, borderColor: color, borderWidth: 2, tension: 0.4, pointRadius: 0, fill: true, backgroundColor: alpha(color, 0.15) }] },
          options: { events: [], plugins: { legend: { display: false }, tooltip: { enabled: false } }, scales: { x: { display: false, reverse: true }, y: { display: false } }, animation: { duration: 500 } },
        }));
      }
    });

    /* revenue: current vs previous */
    charts.push(new Chart(document.getElementById("rpRevenue"), {
      type: "line",
      data: {
        labels: data.labels,
        datasets: [
          { label: "دوره\u200cی فعلی", data: data.current, borderColor: c[0], backgroundColor: alpha(c[0], 0.12), fill: true, borderWidth: 2.5, tension: 0.35, pointRadius: 0, pointHoverRadius: 5 },
          { label: "دوره\u200cی قبل", data: data.previous, borderColor: alpha(c[1], 0.8), backgroundColor: c[1], borderDash: [6, 5], borderWidth: 2, tension: 0.35, pointRadius: 0, pointHoverRadius: 4 },
        ],
      },
      options: { scales: { x: xAxis(), y: yAxis() } },
    }));

    /* categories */
    charts.push(new Chart(document.getElementById("rpCategory"), {
      type: "doughnut",
      data: { labels: CATEGORIES, datasets: [{ data: data.categories, backgroundColor: c, borderColor: cssVar("--c-panel"), borderWidth: 3, borderRadius: 6, hoverOffset: 6 }] },
      options: {
        cutout: "64%",
        interaction: { mode: "nearest", intersect: true },
        plugins: { legend: { position: "bottom", align: "center" }, tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${fa(ctx.parsed)}٪` } } },
      },
    }));

    /* channels (stacked) */
    const ch = data.channels;
    charts.push(new Chart(document.getElementById("rpChannels"), {
      type: "bar",
      data: {
        labels: ch.labels,
        datasets: ["آنلاین", "حضوری", "نمایندگی"].map((name, i) => ({
          label: name, data: ch[name], backgroundColor: c[i], borderColor: cssVar("--c-panel"), borderWidth: { top: 2 },
          borderRadius: i === 2 ? { topLeft: 6, topRight: 6 } : 0, borderSkipped: false, barPercentage: 0.6,
        })),
      },
      options: { scales: { x: xAxis({ stacked: true }), y: yAxis({ stacked: true }) } },
    }));

    /* cities (horizontal) */
    charts.push(new Chart(document.getElementById("rpCities"), {
      type: "bar",
      data: { labels: CITIES, datasets: [{ label: "سفارش", data: data.cities, backgroundColor: c[2], borderRadius: { topLeft: 6, bottomLeft: 6 }, borderSkipped: false, barPercentage: 0.65 }] },
      options: {
        indexAxis: "y",
        interaction: { mode: "nearest", axis: "y", intersect: false },
        plugins: { legend: { display: false } },
        scales: {
          x: { reverse: true, beginAtZero: true, grid: { color: grid() }, border: { display: false }, ticks: { callback: (v) => fa(v), maxTicksLimit: 5 } },
          y: { position: "right", grid: { display: false }, border: { display: false }, ticks: { color: cssVar("--c-text") } },
        },
      },
    }));

    /* funnel (plain HTML) */
    const top = data.funnel[0][1];
    document.querySelector(".js-funnel").innerHTML = data.funnel.map(([label, v], i) => {
      const pct = (v / top) * 100;
      const step = i ? ` <small>(${fa(((v / data.funnel[i - 1][1]) * 100).toFixed(0))}٪ از مرحله\u200cی قبل)</small>` : "";
      return `<li><div class="funnel-text"><span>${label}${step}</span><b>${fa(v)}</b></div><div class="funnel-bar"><span style="width:${Math.max(pct, 2)}%"></span></div></li>`;
    }).join("");

    /* top products */
    const totalSales = data.products.reduce((a, p) => a + p.sales, 0);
    document.querySelector(".js-top-products").innerHTML = data.products.map((p) => {
      const share = (p.sales / totalSales) * 100;
      return `<tr><td class="fw-bold">${p.name}</td><td class="num-cell">${fa(p.sales)}</td><td class="num-cell">${fa(p.sales * p.price)}</td>
        <td><div class="d-flex align-items-center gap-2"><div class="progress-mini"><span style="width:${share.toFixed(0)}%"></span></div><span class="small">${fa(share.toFixed(0))}٪</span></div></td></tr>`;
    }).join("");
  }

  function load(days) {
    data = makeData(days);                                   /* DEMO: fetch from your API here */
    render();
  }

  /* ---------- period buttons ---------- */
  const period = document.querySelector(".js-period");
  period?.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg");
    if (!btn) return;
    period.querySelectorAll(".seg").forEach((s) => { s.classList.toggle("active", s === btn); s.setAttribute("aria-pressed", String(s === btn)); });
    document.querySelector(".js-range")?.datepicker?.clear();
    load(Number(btn.dataset.days));
  });

  /* ---------- custom range from the date picker ---------- */
  document.querySelector(".js-range")?.addEventListener("datepicker:change", (e) => {
    const [from, to] = e.detail.iso;
    if (!from || !to) return;
    const days = Math.max(1, Math.round((new Date(to) - new Date(from)) / 86400000) + 1);
    period.querySelectorAll(".seg").forEach((s) => { s.classList.remove("active"); s.setAttribute("aria-pressed", "false"); });
    load(Math.min(days, 365));
    notify(`گزارش ${fa(days)} روز انتخاب\u200cشده`);
  });

  /* ---------- export / print ---------- */
  document.querySelector(".js-export")?.addEventListener("click", () => {
    const rows = [["تاریخ", "درآمد دوره\u200cی فعلی (میلیون تومان)", "درآمد دوره\u200cی قبل"], ...data.labels.map((l, i) => [l, data.current[i], data.previous[i]])];
    const csv = "\ufeff" + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  document.querySelector(".js-print")?.addEventListener("click", () => window.print());

  document.addEventListener("themechange", render);           /* new colours for the new theme */
  load(30);
})();
