/* =========================================================
   UI Kit - progress page interactions
   ========================================================= */
(function () {
  "use strict";

  const { fa, notify } = window.App;   /* helpers from app.js */

  /* ---------- Animate bars when a panel scrolls into view ---------- */
  const panels = document.querySelectorAll(".kit-panel");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); }
      });
    }, { threshold: 0.25 });
    panels.forEach((p) => io.observe(p));
  } else {
    panels.forEach((p) => p.classList.add("in-view"));
  }

  /* ---------- Player seek bar ---------- */
  const seek = document.getElementById("seek");
  const seekNow = document.getElementById("seekNow");
  const playBtn = document.getElementById("seekPlay");
  const faDigits = (str) => String(str).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const time = (s) => faDigits(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);

  function syncSeek() {
    const pct = (seek.value / seek.max) * 100;
    seek.style.setProperty("--val", pct);
    seekNow.textContent = time(Number(seek.value));
    seek.setAttribute("aria-valuetext", `${time(Number(seek.value))} از ۳:۴۵`);
  }

  if (seek) {
    syncSeek();
    seek.addEventListener("input", syncSeek);

    let ticker = null;
    const setPlaying = (on) => {
      playBtn.setAttribute("aria-pressed", String(on));
      playBtn.setAttribute("aria-label", on ? "توقف" : "پخش");
      playBtn.querySelector("i").className = on ? "bi bi-pause-fill" : "bi bi-play-fill";
      clearInterval(ticker);
      if (on) {
        ticker = setInterval(() => {
          if (Number(seek.value) >= Number(seek.max)) { seek.value = 0; setPlaying(false); syncSeek(); return; }
          seek.value = Number(seek.value) + 1;
          syncSeek();
        }, 1000);
      }
    };
    playBtn.addEventListener("click", () => setPlaying(playBtn.getAttribute("aria-pressed") !== "true"));
  }

  /* ---------- Upload card simulation (fake progress - replace with your real upload events) ---------- */
  const dlCard = document.getElementById("dlCard");
  const dlBtn = document.getElementById("dlBtn");
  const dlText = document.getElementById("dlText");
  const dlProg = document.getElementById("dlProg");
  const TOTAL = 24;
  let dlTimer = null;
  let done = 0;

  function renderDl() {
    const pct = Math.round((done / TOTAL) * 100);
    dlProg.querySelector(".prog-bar").style.setProperty("--val", pct);
    dlProg.setAttribute("aria-valuenow", pct);
  }

  function setIcon(name, label) {
    dlBtn.querySelector("i").className = `bi ${name}`;
    dlBtn.setAttribute("aria-label", label);
  }

  dlBtn?.addEventListener("click", () => {
    if (dlCard.classList.contains("is-done")) {          /* reset */
      dlCard.classList.remove("is-done");
      done = 0; renderDl();
      dlText.textContent = `۰ از ${fa(TOTAL)} مگابایت، آماده\u200cی آپلود`;
      setIcon("bi-upload", "شروع آپلود");
      return;
    }
    if (dlTimer) {                                       /* pause */
      clearInterval(dlTimer); dlTimer = null;
      dlText.textContent = `${fa(done)} از ${fa(TOTAL)} مگابایت، متوقف شد`;
      setIcon("bi-play-fill", "ادامه\u200cی آپلود");
      return;
    }
    setIcon("bi-pause-fill", "توقف آپلود");             /* start / resume */
    dlTimer = setInterval(() => {
      done += 1;
      renderDl();
      dlText.textContent = `${fa(done)} از ${fa(TOTAL)} مگابایت | ${fa(Math.round((done / TOTAL) * 100))}٪`;
      if (done >= TOTAL) {
        clearInterval(dlTimer); dlTimer = null;
        dlCard.classList.add("is-done");
        dlText.textContent = "آپلود کامل شد، فایل روی سرور ذخیره شد";
        setIcon("bi-arrow-counterclockwise", "شروع دوباره");
        notify("فایل project-files.zip آپلود شد");
      }
    }, 220);
  });
})();
