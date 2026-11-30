/* =========================================================
   Light / dark theme
   Load in <head> (not deferred) so the right theme is applied
   before the page paints - no light flash in dark mode.
   ========================================================= */
(function () {
  "use strict";

  const KEY = "clay-theme";   /* localStorage key for the saved choice */
  const root = document.documentElement;
  const media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch { /* storage blocked: theme still works for this visit */ } };

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-bs-theme", theme);           /* Bootstrap's own dark styles (close buttons, menus...) */
    root.style.colorScheme = theme;
  }

  /* 1. Initial theme: saved choice -> system setting -> light */
  apply(stored() || (media && media.matches ? "dark" : "light"));

  /* 2. Follow system changes until the user picks a theme */
  media?.addEventListener?.("change", (e) => {
    if (!stored()) { apply(e.matches ? "dark" : "light"); sync(); notify(); }
  });

  function current() { return root.getAttribute("data-theme"); }

  function notify() {
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: current() } }));
  }

  /* 3. Toggle button(s): any element with [data-theme-toggle] */
  function sync() {
    const dark = current() === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(dark));
      btn.setAttribute("aria-label", dark ? "تغییر به تم روشن" : "تغییر به تم تیره");
      btn.title = dark ? "تم روشن" : "تم تیره";
      const icon = btn.querySelector("i");
      if (icon) icon.className = dark ? "bi bi-sun-fill ic-gold" : "bi bi-moon-stars-fill ic-moon";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    sync();
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = current() === "dark" ? "light" : "dark";
        root.classList.add("theme-switching");          /* smooth colour cross-fade */
        apply(next);
        save(next);
        sync();
        notify();
        setTimeout(() => root.classList.remove("theme-switching"), 400);
      });
    });
  });
})();
