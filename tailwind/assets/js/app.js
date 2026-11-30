/* =========================================================
   app.js - shared behaviour for EVERY page
   ---------------------------------------------------------
   Load order (handled by the layout):
     theme.js (in <head>) -> vendor/preline/preline.js -> app.js -> page scripts

   Dropdowns, modals, drawers, collapses, accordions, tabs and tooltips
   are run by Preline UI (no setup - see the README). This file adds the
   few things Preline does not have and a tiny global helper `App`:
     App.fa(1234)              -> "۱٬۲۳۴"   (Persian digits)
     App.notify("متن")          -> shows the small toast at the bottom
     App.openToast(el, {delay}) -> shows any .toast element (App.closeToast(el) hides it)
     App.collapse(panel, open) -> opens / closes a .hs-collapse panel from code
     App.cssVar("--c-text")    -> current value of a CSS variable
     App.isDark()              -> true when the dark theme is active
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Helpers ---------- */
  const fa = (n, decimals = 0) =>
    Number(n).toLocaleString("fa-IR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";

  /* ---------- Toasts ----------
     <div class="toast" role="status"> ... <button class="btn-close" data-toast-dismiss></button></div>
     Shown with App.openToast(el). Options (or data-toast-delay / data-toast-autohide="false"):
       delay: ms before it hides (5000) | autohide: false keeps it open
     Events on the element: toast:shown, toast:hidden */
  function hideToast(el) {
    if (!el || !el.classList.contains("show") || el.classList.contains("hiding")) return;
    clearTimeout(el._toastTimer);
    el.classList.add("hiding");
    setTimeout(() => {
      el.classList.remove("show", "hiding");
      el.dispatchEvent(new CustomEvent("toast:hidden", { bubbles: true }));
    }, 150);                                         /* = the fade in ui.css */
  }

  function toast(el, opts = {}) {
    if (!el) return;
    const delay = opts.delay ?? Number(el.dataset.toastDelay || 5000);
    const autohide = opts.autohide ?? el.dataset.toastAutohide !== "false";
    const schedule = () => {
      clearTimeout(el._toastTimer);
      if (autohide) el._toastTimer = setTimeout(() => hideToast(el), delay);
    };
    if (!el._toastBound) {                           /* hovering or focusing the toast keeps it open */
      el._toastBound = true;
      el.addEventListener("mouseenter", () => clearTimeout(el._toastTimer));
      el.addEventListener("focusin", () => clearTimeout(el._toastTimer));
      el.addEventListener("mouseleave", () => el._toastSchedule?.());
      el.addEventListener("focusout", () => el._toastSchedule?.());
    }
    el._toastSchedule = schedule;
    el.classList.remove("hiding");
    el.classList.add("show", "showing");
    void el.offsetWidth;                             /* start the fade from opacity 0 */
    requestAnimationFrame(() => {
      el.classList.remove("showing");
      el.dispatchEvent(new CustomEvent("toast:shown", { bubbles: true }));
    });
    schedule();
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-toast-dismiss]");
    if (btn) hideToast(btn.closest(".toast"));
  });

  /* the small notice at the bottom of every page */
  const toastEl = document.getElementById("appToast");
  function notify(text) {
    if (!toastEl) return;
    document.getElementById("appToastText").textContent = text;
    toast(toastEl, { delay: 2500 });
  }

  /* ---------- Collapse from code ----------
     App.collapse(panel)        toggles | App.collapse(panel, true / false) opens / closes
     (panel = the .hs-collapse element; its toggle button keeps its state in sync) */
  function collapse(panel, open) {
    if (typeof panel === "string") panel = document.querySelector(panel);
    if (!panel) return;
    const item = (window.$hsCollapseCollection || []).find((i) => i.element.content === panel);
    const isOpen = !panel.classList.contains("hidden");
    const want = open ?? !isOpen;
    if (want === isOpen) return;
    if (item) want ? item.element.show() : item.element.hide();
    else panel.classList.toggle("hidden", !want);
  }

  /* one button for several panels: <button class="js-collapse-all" data-collapse-all=".multi-collapse"> */
  document.querySelectorAll(".js-collapse-all").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panels = [...document.querySelectorAll(btn.dataset.collapseAll)];
      panels.forEach((p) => collapse(p));
      btn.setAttribute("aria-expanded", String(panels.some((p) => !p.classList.contains("hidden"))));
    });
  });

  window.App = { fa, notify, openToast: toast, closeToast: hideToast, collapse, cssVar, isDark };

  /* ---------- Sidebar: demo links (href="#") just move the active state ---------- */
  document.querySelectorAll(".side-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (link.getAttribute("href") !== "#") return;   /* real page links navigate normally */
      e.preventDefault();
      document.querySelector(".side-link.active")?.classList.remove("active");
      document.querySelector(".side-link[aria-current]")?.removeAttribute("aria-current");
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
      if (window.HSOverlay && document.getElementById("sidebar")?.classList.contains("open")) {
        HSOverlay.close("#sidebar");                   /* close the drawer on mobile */
      }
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
