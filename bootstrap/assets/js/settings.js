/* =========================================================
   settings.js - settings.html only
   - every field is inside one <form class="js-settings">
   - when something differs from its saved value the save bar appears
   - "ذخیره" makes the current values the new saved values
   - the theme choice is applied at once (same storage as theme.js)
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const form = document.querySelector(".js-settings");
  if (!form) return;
  const bar = form.querySelector(".js-save-bar");
  const fa = (n) => Number(n).toLocaleString("fa-IR");

  /* ---------- Unsaved-changes detection ---------- */
  const tracked = () => [...form.elements].filter((el) => el.name && !el.classList.contains("js-theme") && el.type !== "file");
  function changed(el) {
    if (el.type === "checkbox" || el.type === "radio") return el.checked !== el.defaultChecked;
    if (el.tagName === "SELECT") return [...el.options].some((o) => o.selected !== o.defaultSelected);
    return el.value !== el.defaultValue;
  }
  const isDirty = () => tracked().some(changed);
  const refresh = () => { bar.hidden = !isDirty(); };

  form.addEventListener("input", refresh);
  form.addEventListener("change", refresh);
  form.addEventListener("reset", () => setTimeout(refresh));      /* the browser restores the saved values first */

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.classList.add("was-validated"); notify("چند فیلد نیاز به اصلاح دارد"); return; }
    /* DEMO: send new FormData(form) to your API, then: */
    tracked().forEach((el) => {
      if (el.type === "checkbox" || el.type === "radio") el.defaultChecked = el.checked;
      else if (el.tagName === "SELECT") [...el.options].forEach((o) => { o.defaultSelected = o.selected; });
      else el.defaultValue = el.value;
    });
    refresh();
    notify("تنظیمات ذخیره شد");
  });

  window.addEventListener("beforeunload", (e) => { if (isDirty()) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- Theme (light / dark / system) ---------- */
  const KEY = "clay-theme";                                       /* same key as theme.js */
  const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const systemDark = () => window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const current = () => document.documentElement.getAttribute("data-theme");
  const toggle = document.querySelector("[data-theme-toggle]");   /* the header button keeps everything in sync */

  form.querySelectorAll(".js-theme").forEach((radio) => {
    radio.checked = radio.defaultChecked = radio.value === (stored() || "system");   /* defaultChecked: "لغو تغییرات" keeps it */
    radio.addEventListener("change", () => {
      const want = radio.value === "system" ? (systemDark() ? "dark" : "light") : radio.value;
      if (want !== current()) toggle?.click();                    /* switches the theme and saves it */
      if (radio.value === "system") { try { localStorage.removeItem(KEY); } catch { /* storage blocked */ } }
      else { try { localStorage.setItem(KEY, radio.value); } catch { /* storage blocked */ } }
    });
  });

  /* ---------- Logo preview ---------- */
  form.querySelector(".js-logo")?.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 500 * 1024) { notify("حجم لوگو باید کمتر از ۵۰۰ کیلوبایت باشد"); e.target.value = ""; return; }
    form.querySelector(".js-logo-preview").innerHTML = `<img src="${URL.createObjectURL(file)}" alt="پیش\u200cنمایش لوگو">`;
    bar.hidden = false;                                             /* DEMO: upload the file when the form is saved */
  });

  /* ---------- Show / hide merchant keys ---------- */
  form.querySelectorAll(".js-reveal").forEach((btn) => btn.addEventListener("click", () => {
    const input = btn.previousElementSibling;
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.querySelector("i").className = show ? "bi bi-eye-slash" : "bi bi-eye";
    btn.setAttribute("aria-label", show ? "پنهان کردن کد" : "نمایش کد");
  }));

  /* ---------- Backups ---------- */
  const list = form.querySelector(".js-backups");
  form.querySelector(".js-backup")?.addEventListener("click", (e) => {
    const btn = e.currentTarget;
    const label = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> در حال پشتیبان\u200cگیری...';
    setTimeout(() => {                                            /* DEMO: call your backup endpoint */
      const time = new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
      const li = document.createElement("li");
      li.innerHTML = `<i class="bi bi-file-earmark-zip"></i><div><b>backup-now.zip</b><small>امروز ${time} | ${fa(48)} مگابایت، دستی</small></div><button type="button" class="btn btn-ghost btn-icon btn-sm js-dl" aria-label="دانلود"><i class="bi bi-download"></i></button>`;
      list.prepend(li);
      btn.disabled = false;
      btn.innerHTML = label;
      notify("نسخه\u200cی پشتیبان ساخته شد");
    }, 1400);
  });
  list?.addEventListener("click", (e) => { if (e.target.closest(".js-dl")) notify("دانلود فایل پشتیبان (نمونه)"); });
})();
