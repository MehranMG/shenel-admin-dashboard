/* =========================================================
   charts.js - charts page (charts.html)
   Needs: Chart.js 4 (loaded by the page), app.js
   ---------------------------------------------------------
   How it works
   - Every chart is a <canvas data-chart="name">.
   - CHARTS.name() below returns that chart's Chart.js config.
   - Colours come from the CSS tokens --chart-1 ... --chart-5
     (components.css), so the light/dark theme switches them;
     all charts are rebuilt on "themechange".

   To add a chart: put <canvas data-chart="myChart"></canvas> inside a
   .chart-box, then add  myChart: () => ({ type, data, options })  to CHARTS.
   Docs for every option: https://www.chartjs.org/docs/latest/
   ========================================================= */
(function () {
  "use strict";

  if (!window.Chart) return;
  const { fa, cssVar, isDark } = window.App;

  /* ===================== SAMPLE DATA (replace with yours) ===================== */
  const MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
  const DAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه\u200cشنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

  const DATA = {
    visitors: [12, 19, 15, 28, 24, 33, 30, 41, 36, 45, 42, 52],                    /* هزار نفر */
    tempHigh: [28, 29, 33, 36, 32, 32, 33],
    tempLow:  [12, 11, 14, 18, 17, 13, 13],
    regions: {                                                                       /* فروش به میلیون تومان */
      "شمال":  [31, 40, 28, 51, 42, 60, 55],
      "جنوب":  [11, 32, 45, 32, 34, 52, 41],
      "مرکز":  [20, 25, 30, 22, 38, 30, 45],
    },
    sales: {                                                                         /* میلیون تومان */
      "آنلاین":   [44, 55, 57, 56, 61, 58, 63, 60, 66, 70, 72, 80],
      "حضوری":    [35, 41, 36, 26, 45, 48, 52, 53, 41, 47, 50, 55],
      "نمایندگی": [18, 22, 20, 25, 28, 24, 30, 33, 31, 35, 38, 40],
    },
    products: [["هدفون بی\u200cسیم", 920], ["ساعت هوشمند", 760], ["کیبورد مکانیکی", 610], ["ماوس گیمینگ", 480], ["اسپیکر", 350], ["پاوربانک", 240]],
    target: [60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 82],
    traffic: [["جستجو", 42], ["شبکه\u200cهای اجتماعی", 26], ["مستقیم", 18], ["ایمیل", 9], ["سایر", 5]],
    devices: [["موبایل", 58], ["دسکتاپ", 34], ["تبلت", 8]],
    tasks: [["طراحی", 14], ["توسعه", 22], ["تست", 9], ["پشتیبانی", 12], ["مستندات", 6]],
    skills: { labels: ["طراحی", "فرانت\u200cاند", "بک\u200cاند", "ارتباط", "مدیریت زمان", "خلاقیت"], "سارا": [90, 80, 55, 85, 70, 92], "علی": [60, 70, 90, 65, 80, 60] },
  };
  /* ============================================================================ */

  /* ---------- Helpers ---------- */
  const palette = () => [1, 2, 3, 4, 5].map((i) => cssVar(`--chart-${i}`));
  const alpha = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, "0");   /* "#3f7fc4" + "33" */
  const gridColor = () => (isDark() ? "rgba(255, 235, 215, .08)" : "rgba(150, 110, 70, .14)");
  const faTick = (v) => fa(v);
  const rand = (min, max) => Math.round(min + Math.random() * (max - min));

  /* bars: rounded data-end, square at the baseline */
  const barRadius = { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 };

  /* axis presets - x is reversed so time runs right -> left (RTL) and the y axis sits on the right */
  function xAxis(extra = {}) {
    return { reverse: true, grid: { display: false }, border: { display: false }, ticks: { color: cssVar("--c-text-soft"), maxRotation: 0, autoSkipPadding: 12 }, ...extra };
  }
  function yAxis(extra = {}) {
    const { ticks, ...rest } = extra;
    return {
      position: "right",
      beginAtZero: true,
      grid: { color: gridColor() },
      border: { display: false },
      ticks: { color: cssVar("--c-text-soft"), callback: faTick, padding: 8, maxTicksLimit: 6, ...ticks },
      ...rest,
    };
  }

  /* shared defaults: font, RTL legend + tooltip */
  function applyDefaults() {
    Chart.defaults.font.family = '"Vazirmatn", Tahoma, sans-serif';
    Chart.defaults.font.size = 12;
    Chart.defaults.font.weight = 600;
    Chart.defaults.color = cssVar("--c-text");
    Chart.defaults.maintainAspectRatio = false;
    Chart.defaults.interaction.mode = "index";            /* tooltip shows every series at that x */
    Chart.defaults.interaction.intersect = false;

    const legend = Chart.defaults.plugins.legend;
    legend.rtl = true;
    legend.textDirection = "rtl";
    legend.align = "start";
    legend.labels.usePointStyle = true;
    legend.labels.pointStyle = "circle";
    legend.labels.boxWidth = 8;
    legend.labels.boxHeight = 8;
    legend.labels.padding = 16;

    const tip = Chart.defaults.plugins.tooltip;
    tip.rtl = true;
    tip.textDirection = "rtl";
    tip.backgroundColor = isDark() ? "#f4e7d9" : "#4b3623";
    tip.titleColor = isDark() ? "#2c231d" : "#fff";
    tip.bodyColor = isDark() ? "#2c231d" : "#fff";
    tip.padding = 10;
    tip.cornerRadius = 10;
    tip.boxPadding = 4;
    tip.usePointStyle = true;
    tip.callbacks.label = (ctx) => {                 /* "نام سری: ۱۲٬۳۴۵" with Persian digits */
      const p = ctx.parsed;
      const v = ctx.chart.options.indexAxis === "y" ? p.x : (p.y ?? p.r ?? p);   /* horizontal bars keep the value on x */
      const value = typeof v === "number" ? fa(v) : v;
      return ctx.dataset.label ? ` ${ctx.dataset.label}: ${value}` : ` ${ctx.label}: ${value}`;
    };
  }

  /* ---------- Small inline plugins (no extra library needed) ---------- */

  /* Value labels on line points: options.plugins.pointLabels = { display: true, suffix: "°" } */
  const pointLabels = {
    id: "pointLabels",
    afterDatasetsDraw(chart, _args, opts) {
      if (!opts.display) return;
      const { ctx } = chart;
      ctx.save();
      ctx.font = `700 11px ${Chart.defaults.font.family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      chart.data.datasets.forEach((ds, i) => {
        const meta = chart.getDatasetMeta(i);
        if (meta.hidden) return;
        meta.data.forEach((pt, j) => {
          const text = fa(ds.data[j]) + (opts.suffix || "");
          const w = ctx.measureText(text).width + 12, h = 20;
          ctx.fillStyle = ds.borderColor;
          ctx.beginPath();
          ctx.roundRect(pt.x - w / 2, pt.y - h - 8, w, h, 6);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.fillText(text, pt.x, pt.y - h / 2 - 8);
        });
      });
      ctx.restore();
    },
  };

  /* Text in the middle of a doughnut: options.plugins.centerText = { value: "۱۰۰٪", label: "کل" } */
  const centerText = {
    id: "centerText",
    afterDraw(chart, _args, opts) {
      if (!opts.value) return;
      const { ctx, chartArea: a } = chart;
      const x = (a.left + a.right) / 2, y = (a.top + a.bottom) / 2;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = cssVar("--c-text");
      ctx.font = `900 26px ${Chart.defaults.font.family}`;
      ctx.fillText(opts.value, x, y - 8);
      ctx.fillStyle = cssVar("--c-text-soft");
      ctx.font = `600 12px ${Chart.defaults.font.family}`;
      ctx.fillText(opts.label || "", x, y + 18);
      ctx.restore();
    },
  };

  /* Gradient helpers (need the chart area, so they are scriptable options) */
  function lineGradient(ctx, from, to) {
    const { chart } = ctx;
    if (!chart.chartArea) return from;
    const { left, right } = chart.chartArea;
    const g = chart.ctx.createLinearGradient(right, 0, left, 0);   /* RTL: starts on the right */
    g.addColorStop(0, from);
    g.addColorStop(1, to);
    return g;
  }
  function fillGradient(ctx, color) {
    const { chart } = ctx;
    if (!chart.chartArea) return alpha(color, 0.15);
    const { top, bottom } = chart.chartArea;
    const g = chart.ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, alpha(color, 0.35));
    g.addColorStop(1, alpha(color, 0));
    return g;
  }

  /* ===================== CHART CONFIGS ===================== */
  const CHARTS = {

    /* --- sparklines in the stat cards (data-series="0..4" picks the colour) --- */
    spark: (canvas) => {
      const c = palette()[Number(canvas.dataset.series || 0)];
      const values = canvas.dataset.values.split(",").map(Number);
      return {
        type: "line",
        data: { labels: values.map((_, i) => i), datasets: [{ data: values, borderColor: c, borderWidth: 2, tension: 0.4, pointRadius: 0, fill: true, backgroundColor: (ctx) => fillGradient(ctx, c) }] },
        options: {
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: { x: { display: false, reverse: true }, y: { display: false, beginAtZero: false } },
          animation: { duration: 600 },
          events: [],
        },
      };
    },

    /* --- 1. line with a gradient stroke --- */
    lineGradient: () => {
      const [blue, , , , plum] = palette();
      return {
        type: "line",
        data: {
          labels: MONTHS,
          datasets: [{
            label: "بازدیدکننده (هزار نفر)",
            data: DATA.visitors,
            borderColor: (ctx) => lineGradient(ctx, plum, blue),
            backgroundColor: (ctx) => fillGradient(ctx, blue),
            fill: true,
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: blue,
            pointHoverBorderColor: cssVar("--c-panel"),
            pointHoverBorderWidth: 3,
          }],
        },
        options: {
          plugins: { legend: { display: false } },
          scales: { x: xAxis(), y: yAxis() },
        },
      };
    },

    /* --- 2. line with value labels on every point --- */
    lineLabels: () => {
      const [blue, coral] = palette();
      const ds = (label, data, color) => ({
        label, data, borderColor: color, backgroundColor: color,
        borderWidth: 2, tension: 0.35, pointRadius: 4, pointHoverRadius: 6,
        pointBackgroundColor: color, pointBorderColor: cssVar("--c-panel"), pointBorderWidth: 2,
      });
      return {
        type: "line",
        data: { labels: DAYS, datasets: [ds("بیشینه", DATA.tempHigh, coral), ds("کمینه", DATA.tempLow, blue)] },
        options: {
          layout: { padding: { top: 30, left: 20, right: 20 } },   /* room for the labels on the first / last points */
          plugins: { pointLabels: { display: true, suffix: "°" } },
          scales: { x: xAxis(), y: yAxis({ suggestedMax: 40, ticks: { callback: (v) => `${fa(v)}°` } }) },
        },
        plugins: [pointLabels],
      };
    },

    /* --- 3. stacked area --- */
    areaStacked: () => {
      const colors = palette();
      return {
        type: "line",
        data: {
          labels: DAYS,
          datasets: Object.entries(DATA.regions).map(([label, data], i) => ({
            label, data,
            borderColor: colors[i],
            backgroundColor: alpha(colors[i], 0.28),
            fill: i === 0 ? "origin" : "-1",            /* each area sits on the previous one */
            borderWidth: 2, tension: 0.4, pointRadius: 0, pointHoverRadius: 5,
          })),
        },
        options: { scales: { x: xAxis(), y: yAxis({ stacked: true }) } },
      };
    },

    /* --- 4. grouped bars (with a 6 / 12 month switch, see bindRange) --- */
    barGrouped: () => {
      const colors = palette();
      const months = Number(document.querySelector(".js-range .seg.active")?.dataset.months || 6);
      return {
        type: "bar",
        data: {
          labels: MONTHS.slice(-months),
          datasets: Object.entries(DATA.sales).map(([label, data], i) => ({
            label, data: data.slice(-months),
            backgroundColor: colors[i],
            borderRadius: barRadius, borderSkipped: false,
            barPercentage: 0.75, categoryPercentage: 0.7,
          })),
        },
        options: { scales: { x: xAxis(), y: yAxis() } },
      };
    },

    /* --- 5. stacked bars --- */
    barStacked: () => {
      const colors = palette();
      const sets = Object.entries(DATA.sales);
      return {
        type: "bar",
        data: {
          labels: MONTHS.slice(0, 7),
          datasets: sets.map(([label, data], i) => ({
            label, data: data.slice(0, 7),
            backgroundColor: colors[i],
            borderColor: cssVar("--c-panel"), borderWidth: { top: 2 },   /* 2px gap between segments */
            borderRadius: i === sets.length - 1 ? barRadius : 0,       /* round only the top segment */
            borderSkipped: false,
            barPercentage: 0.55,
          })),
        },
        options: { scales: { x: xAxis({ stacked: true }), y: yAxis({ stacked: true }) } },
      };
    },

    /* --- 6. horizontal bars (sorted) --- */
    barHorizontal: () => {
      const [, , teal] = palette();
      return {
        type: "bar",
        data: {
          labels: DATA.products.map((p) => p[0]),
          datasets: [{
            label: "تعداد فروش",
            data: DATA.products.map((p) => p[1]),
            backgroundColor: teal,
            borderRadius: { topLeft: 6, bottomLeft: 6, topRight: 0, bottomRight: 0 },   /* round the left (data) end */
            borderSkipped: false,
            barPercentage: 0.7,
          }],
        },
        options: {
          indexAxis: "y",
          interaction: { mode: "nearest", axis: "y", intersect: false },
          plugins: { legend: { display: false } },
          scales: {
            x: { reverse: true, beginAtZero: true, grid: { color: gridColor() }, border: { display: false }, ticks: { color: cssVar("--c-text-soft"), callback: faTick, maxTicksLimit: 6 } },
            y: { position: "right", grid: { display: false }, border: { display: false }, ticks: { color: cssVar("--c-text") } },
          },
        },
      };
    },

    /* --- 7. mixed: bars + target line on the SAME axis (same unit) --- */
    mixed: () => {
      const [blue, coral] = palette();
      return {
        type: "bar",
        data: {
          labels: MONTHS,
          datasets: [
            { type: "line", label: "هدف", data: DATA.target, borderColor: coral, backgroundColor: coral, borderWidth: 2, borderDash: [6, 4], pointRadius: 0, pointHoverRadius: 5, tension: 0, order: 0 },
            { type: "bar", label: "فروش آنلاین", data: DATA.sales["آنلاین"], backgroundColor: alpha(blue, 0.85), borderRadius: barRadius, borderSkipped: false, barPercentage: 0.6, order: 1 },
          ],
        },
        options: { scales: { x: xAxis(), y: yAxis() } },
      };
    },

    /* --- 8. doughnut with a value in the middle --- */
    doughnut: () => {
      const total = DATA.traffic.reduce((s, t) => s + t[1], 0);
      return {
        type: "doughnut",
        data: {
          labels: DATA.traffic.map((t) => t[0]),
          datasets: [{ data: DATA.traffic.map((t) => t[1]), backgroundColor: palette(), borderColor: cssVar("--c-panel"), borderWidth: 3, borderRadius: 6, hoverOffset: 8 }],
        },
        options: {
          cutout: "68%",
          interaction: { mode: "nearest", intersect: true },
          plugins: {
            legend: { position: "bottom", align: "center" },
            centerText: { value: `${fa(total)}٪`, label: "کل ورودی\u200cها" },
            tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${fa(ctx.parsed)}٪` } },
          },
        },
        plugins: [centerText],
      };
    },

    /* --- 9. pie --- */
    pie: () => ({
      type: "pie",
      data: {
        labels: DATA.devices.map((d) => d[0]),
        datasets: [{ data: DATA.devices.map((d) => d[1]), backgroundColor: palette().slice(0, DATA.devices.length), borderColor: cssVar("--c-panel"), borderWidth: 3, hoverOffset: 8 }],
      },
      options: {
        interaction: { mode: "nearest", intersect: true },
        plugins: { legend: { position: "bottom", align: "center" }, tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${fa(ctx.parsed)}٪` } } },
      },
    }),

    /* --- 10. polar area --- */
    polar: () => ({
      type: "polarArea",
      data: {
        labels: DATA.tasks.map((t) => t[0]),
        datasets: [{ label: "ساعت کار", data: DATA.tasks.map((t) => t[1]), backgroundColor: palette().map((c) => alpha(c, 0.75)), borderColor: cssVar("--c-panel"), borderWidth: 2 }],
      },
      options: {
        interaction: { mode: "nearest", intersect: true },
        plugins: { legend: { position: "bottom", align: "center" }, tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${fa(ctx.parsed.r)} ساعت` } } },
        scales: { r: { grid: { color: gridColor() }, angleLines: { color: gridColor() }, ticks: { display: false } } },
      },
    }),

    /* --- 11. radar --- */
    radar: () => {
      const [blue, coral] = palette();
      const { labels, ...people } = DATA.skills;
      return {
        type: "radar",
        data: {
          labels,
          datasets: Object.entries(people).map(([label, data], i) => {
            const c = [blue, coral][i];
            return { label, data, borderColor: c, backgroundColor: alpha(c, 0.2), borderWidth: 2, pointRadius: 3, pointBackgroundColor: c };
          }),
        },
        options: {
          interaction: { mode: "index", intersect: false },
          plugins: { legend: { position: "bottom", align: "center" } },
          scales: {
            r: {
              min: 0, max: 100,
              grid: { color: gridColor() }, angleLines: { color: gridColor() },
              pointLabels: { color: cssVar("--c-text"), font: { size: 12, weight: 700 } },
              ticks: { display: false, stepSize: 25 },
            },
          },
        },
      };
    },

    /* --- 12. scatter --- */
    scatter: () => {
      const [blue, coral] = palette();
      const cloud = (n, cx, cy) => Array.from({ length: n }, () => ({ x: cx + rand(-12, 12), y: cy + rand(-15, 15) }));
      const point = (label, data, c) => ({ label, data, backgroundColor: alpha(c, 0.75), borderColor: cssVar("--c-panel"), borderWidth: 1.5, pointRadius: 5, pointHoverRadius: 7 });
      return {
        type: "scatter",
        data: { datasets: [point("مشتریان جدید", cloud(28, 25, 35), blue), point("مشتریان وفادار", cloud(28, 55, 70), coral)] },
        options: {
          interaction: { mode: "nearest", intersect: true },
          plugins: { tooltip: { callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${fa(ctx.parsed.x)} سال، ${fa(ctx.parsed.y)} خرید` } } },
          scales: {
            x: { reverse: true, grid: { color: gridColor() }, border: { display: false }, ticks: { color: cssVar("--c-text-soft"), callback: faTick }, title: { display: true, text: "سن", color: cssVar("--c-text-soft") } },
            y: yAxis({ title: { display: true, text: "تعداد خرید", color: cssVar("--c-text-soft") } }),
          },
        },
      };
    },

    /* --- 13. bubble (r = bubble size in px) --- */
    bubble: () => {
      const colors = palette();
      const cities = [["تهران", 80, 72, 22], ["مشهد", 55, 48, 15], ["اصفهان", 62, 60, 13], ["شیراز", 40, 52, 11], ["تبریز", 30, 35, 9]];
      return {
        type: "bubble",
        data: {
          datasets: cities.map(([label, x, y, r], i) => ({ label, data: [{ x, y, r }], backgroundColor: alpha(colors[i], 0.7), borderColor: colors[i], borderWidth: 2 })),
        },
        options: {
          interaction: { mode: "nearest", intersect: true },
          plugins: { tooltip: { callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${fa(ctx.raw.x)} سفارش، رضایت ${fa(ctx.raw.y)}٪` } } },
          scales: {
            x: { reverse: true, min: 0, max: 100, grid: { color: gridColor() }, border: { display: false }, ticks: { color: cssVar("--c-text-soft"), callback: faTick }, title: { display: true, text: "تعداد سفارش (هزار)", color: cssVar("--c-text-soft") } },
            y: yAxis({ min: 0, max: 100, title: { display: true, text: "رضایت (٪)", color: cssVar("--c-text-soft") } }),
          },
        },
      };
    },

    /* --- 14. live line (new point every 2s, see bindLive) --- */
    live: () => {
      const [, , teal] = palette();
      const now = Date.now();
      const labels = Array.from({ length: 20 }, (_, i) => clock(now - (19 - i) * 2000));
      return {
        type: "line",
        data: {
          labels,
          datasets: [{ label: "کاربر آنلاین", data: labels.map(() => rand(40, 80)), borderColor: teal, backgroundColor: (ctx) => fillGradient(ctx, teal), fill: true, borderWidth: 2, tension: 0.35, pointRadius: 0, pointHoverRadius: 5 }],
        },
        options: {
          animation: { duration: 400 },
          plugins: { legend: { display: false } },
          scales: { x: xAxis({ ticks: { color: cssVar("--c-text-soft"), maxTicksLimit: 5, maxRotation: 0 } }), y: yAxis({ suggestedMax: 100 }) },
        },
      };
    },
  };
  /* ============================================================================ */

  function clock(t) {
    return new Date(t).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  /* ---------- Build / rebuild ---------- */
  const instances = new Map();          /* canvas -> Chart */

  function buildAll() {
    applyDefaults();
    document.querySelectorAll("canvas[data-chart]").forEach((canvas) => {
      const make = CHARTS[canvas.dataset.chart];
      if (!make) return console.warn(`charts.js: no config named "${canvas.dataset.chart}"`);
      instances.get(canvas)?.destroy();
      instances.set(canvas, new Chart(canvas, make(canvas)));
    });
  }
  const chartFor = (name) => instances.get(document.querySelector(`canvas[data-chart="${name}"]`));

  buildAll();
  document.addEventListener("themechange", buildAll);    /* new colours for the new theme */

  /* ---------- 6 / 12 month switch ---------- */
  document.querySelectorAll(".js-range").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg");
      if (!btn) return;
      group.querySelectorAll(".seg").forEach((s) => { s.classList.toggle("active", s === btn); s.setAttribute("aria-pressed", String(s === btn)); });
      const chart = chartFor("barGrouped");
      const fresh = CHARTS.barGrouped();
      chart.data.labels = fresh.data.labels;
      chart.data.datasets.forEach((ds, i) => { ds.data = fresh.data.datasets[i].data; });
      chart.update();
    });
  });

  /* ---------- Live chart: pause / play ---------- */
  const liveBtn = document.querySelector(".js-live-toggle");
  let liveTimer = null;
  function startLive() {
    liveTimer = setInterval(() => {
      if (document.hidden) return;                /* don't work in a background tab */
      const chart = chartFor("live");
      if (!chart) return;
      chart.data.labels.push(clock(Date.now()));
      chart.data.labels.shift();
      chart.data.datasets[0].data.push(rand(40, 90));   /* DEMO: replace with your real value */
      chart.data.datasets[0].data.shift();
      chart.update();
    }, 2000);
  }
  if (document.querySelector('canvas[data-chart="live"]')) startLive();
  liveBtn?.addEventListener("click", () => {
    const running = liveTimer !== null;
    if (running) { clearInterval(liveTimer); liveTimer = null; } else startLive();
    liveBtn.setAttribute("aria-pressed", String(running));
    liveBtn.innerHTML = running ? '<i class="bi bi-play-fill"></i> ادامه' : '<i class="bi bi-pause-fill"></i> توقف';
  });

  /* ---------- Download as PNG (panel colour behind the chart) ---------- */
  document.querySelectorAll(".js-chart-download").forEach((btn) => {
    btn.addEventListener("click", () => {
      const canvas = btn.closest(".kit-panel").querySelector("canvas[data-chart]");
      const out = document.createElement("canvas");
      out.width = canvas.width;
      out.height = canvas.height;
      const ctx = out.getContext("2d");
      ctx.fillStyle = cssVar("--c-panel");
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(canvas, 0, 0);
      const a = document.createElement("a");
      a.href = out.toDataURL("image/png");
      a.download = `${canvas.dataset.chart}.png`;
      a.click();
    });
  });
})();
