/* =========================================================
   app.js - shared behaviour for EVERY page
   ---------------------------------------------------------
   Load order (handled by the layout):
     theme.js (in <head>) -> bootstrap.bundle -> app.js -> page scripts

   Exposes a tiny global helper object `App` that page scripts use:
     App.fa(1234)          -> "۱٬۲۳۴"   (Persian digits)
     App.notify("متن")      -> shows the small toast at the bottom
     App.cssVar("--c-text") -> current value of a CSS variable
     App.isDark()          -> true when the dark theme is active
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Helpers ---------- */
  const fa = (n, decimals = 0) =>
    Number(n).toLocaleString("fa-IR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";

  /* ---------- Toast (bottom corner) ---------- */
  const toastEl = document.getElementById("appToast");
  const toast = toastEl && window.bootstrap ? bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2500 }) : null;

  function notify(text) {
    if (!toast) return;
    document.getElementById("appToastText").textContent = text;
    toast.show();
  }

  window.App = { fa, notify, cssVar, isDark };

  /* ---------- Sidebar: demo links (href="#") just move the active state ---------- */
  document.querySelectorAll(".side-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (link.getAttribute("href") !== "#") return;   /* real page links navigate normally */
      e.preventDefault();
      document.querySelector(".side-link.active")?.classList.remove("active");
      document.querySelector(".side-link[aria-current]")?.removeAttribute("aria-current");
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
      const offcanvas = window.bootstrap && bootstrap.Offcanvas.getInstance(document.getElementById("sidebar"));
      offcanvas?.hide();                               /* close the drawer on mobile */
    });
  });

  /* ---------- Header: notifications menu ---------- */
  const notifBtn = document.getElementById("notifBtn");
  const notifBadge = document.getElementById("notifBadge");
  const notifCount = document.getElementById("notifCount");
  const markAllBtn = document.querySelector(".js-mark-all");
  const notifEmpty = document.querySelector(".notif-empty");

  /* Unread count comes from the markup: every .notif-item.unread counts as one */
  function updateNotifCount() {
    const n = document.querySelectorAll(".notif-item.unread").length;
    if (notifBadge) { notifBadge.textContent = fa(n); notifBadge.hidden = n === 0; }
    if (notifCount) { notifCount.textContent = `${fa(n)} جدید`; notifCount.hidden = n === 0; }
    if (markAllBtn) markAllBtn.disabled = n === 0;
    if (notifEmpty) notifEmpty.hidden = n !== 0;
    notifBtn?.setAttribute("aria-label", n ? `اعلان\u200cها، ${fa(n)} پیام خوانده\u200cنشده` : "اعلان\u200cها");
  }

  document.querySelectorAll(".notif-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      if (item.getAttribute("href") === "#") e.preventDefault();
      item.classList.remove("unread");
      updateNotifCount();
    });
  });

  markAllBtn?.addEventListener("click", () => {
    document.querySelectorAll(".notif-item.unread").forEach((i) => i.classList.remove("unread"));
    updateNotifCount();
  });

  updateNotifCount();

  /* ---------- Header: profile menu (demo links do nothing) ---------- */
  document.querySelectorAll(".profile-menu .menu-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      if (item.getAttribute("href") === "#") e.preventDefault();
    });
  });
})();
