/* =========================================================
   dashboard.js - home page only (index.html)
   Needs: Chart.js (loaded by the page), app.js
   ---------------------------------------------------------
   To use your own data, edit the CONFIG block below.
   ========================================================= */
(function () {
  "use strict";

  /* ===================== CONFIG ===================== */
  const DAYS       = ["شنبه", "یکشنبه", "دوشنبه", "سه\u200cشنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
  const DAYS_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"];   /* used when the chart is narrow */

  /* Bar chart (#weeklyChart): one array per option of the range dropdown (data-range="...") */
  const WEEKLY = {
    week: [34, 46, 37, 50, 37, 46, 28],
    last: [28, 39, 42, 31, 44, 52, 25],
  };
  const WEEKLY_UNIT  = "میلیون تومان";
  const WEEKLY_MAX   = 60;
  const BAR_COLORS   = ["#f6a88a", "#f5c55e", "#a9c39e", "#f28a68", "#8fadc9", "#7cad9b", "#dbb4d4"];

  /* Doughnut chart (#breakdownChart) + its legend (#breakdownLegend) */
  const BREAKDOWN = [
    { label: "صوتی",        value: 38, color: "#f3a28f" },
    { label: "پوشیدنی",     value: 24, color: "#f8bc96" },
    { label: "لوازم جانبی", value: 20, color: "#f7cf72" },
    { label: "موبایل",      value: 12, color: "#a7c08e" },
    { label: "سایر",        value: 6,  color: "#9fb8d4" },
  ];
  /* ================================================== */

  const { fa, cssVar, isDark } = window.App;
  const gridColor = () => (isDark() ? "rgba(255, 235, 215, .10)" : "rgba(150, 110, 70, .15)");
  const tooltipBase = { backgroundColor: "#4b3623", padding: 10, cornerRadius: 10, rtl: true, textDirection: "rtl" };

  if (window.Chart) {
    Chart.defaults.font.family = '"Vazirmatn", Tahoma, sans-serif';
    Chart.defaults.font.weight = 700;
    Chart.defaults.color = cssVar("--c-text");
  }

  /* ---------- Bar chart ---------- */
  let barChart;
  const barCanvas = document.getElementById("weeklyChart");
  if (barCanvas && window.Chart) {
    barChart = new Chart(barCanvas, {
      type: "bar",
      data: {
        labels: DAYS,
        datasets: [{
          label: WEEKLY_UNIT,
          data: WEEKLY.week,
          backgroundColor: BAR_COLORS,
          borderRadius: { topLeft: 10, topRight: 10, bottomLeft: 4, bottomRight: 4 },
          borderSkipped: false,
          barPercentage: 0.62,
          categoryPercentage: 0.9,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            ...tooltipBase,
            displayColors: false,
            callbacks: {
              title: (items) => DAYS[items[0].dataIndex],
              label: (ctx) => `${fa(ctx.parsed.y)} ${WEEKLY_UNIT}`,
            },
          },
        },
        scales: {
          x: {
            reverse: true,                 /* RTL: first day on the right */
            grid: { display: false },
            border: { display: false },
            ticks: {
              font: { size: 11 },
              autoSkip: false,
              maxRotation: 0,
              callback: function (val, i) { return this.chart.width < 420 ? DAYS_SHORT[i] : DAYS[i]; },
            },
          },
          y: {
            min: 0,
            max: WEEKLY_MAX,
            position: "right",
            ticks: { stepSize: 20, font: { size: 11 }, callback: (val) => fa(val) },
            grid: { color: gridColor(), drawTicks: false },
            border: { display: false },
          },
        },
      },
    });
  }

  /* Range dropdown: <button data-range="week|last"> */
  document.querySelectorAll("[data-range]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("rangeLabel").textContent = btn.textContent;
      if (barChart && WEEKLY[btn.dataset.range]) {
        barChart.data.datasets[0].data = WEEKLY[btn.dataset.range];
        barChart.update();
      }
    });
  });

  /* ---------- Doughnut chart ---------- */
  let donutChart;
  const donutCanvas = document.getElementById("breakdownChart");
  if (donutCanvas && window.Chart) {
    donutChart = new Chart(donutCanvas, {
      type: "doughnut",
      data: {
        labels: BREAKDOWN.map((g) => g.label),
        datasets: [{
          data: BREAKDOWN.map((g) => g.value),
          backgroundColor: BREAKDOWN.map((g) => g.color),
          borderColor: cssVar("--c-panel"),
          borderWidth: 3,
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "52%",
        layout: { padding: 6 },
        plugins: {
          legend: { display: false },
          tooltip: { ...tooltipBase, callbacks: { label: (ctx) => ` ${ctx.label}: ${fa(ctx.parsed)}٪` } },
        },
      },
    });
  }

  /* Custom legend (closer to the design than Chart.js' built-in one) */
  const legend = document.getElementById("breakdownLegend");
  if (legend) {
    legend.innerHTML = BREAKDOWN.map((g) =>
      `<li><span class="dot" style="background:${g.color}"></span>${g.label}<span class="pct">${fa(g.value)}٪</span></li>`
    ).join("");
  }

  /* ---------- Count-up numbers: <div data-count="1248" data-decimals="0"> ---------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    if (reduceMotion) { el.textContent = fa(target, decimals); return; }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / 1100, 1);
      el.textContent = fa(target * (1 - Math.pow(1 - t, 3)), decimals);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { countUp(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    counters.forEach((el) => io.observe(el));
  } else {
    counters.forEach(countUp);
  }

  /* ---------- Re-colour charts when the theme changes (event from theme.js) ---------- */
  document.addEventListener("themechange", () => {
    if (!window.Chart) return;
    Chart.defaults.color = cssVar("--c-text");
    if (barChart)   { barChart.options.scales.y.grid.color = gridColor(); barChart.update("none"); }
    if (donutChart) { donutChart.data.datasets[0].borderColor = cssVar("--c-panel"); donutChart.update("none"); }
  });
})();
