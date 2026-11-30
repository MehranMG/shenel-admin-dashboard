/* =========================================================
   toasts.js - toasts page demos
   ---------------------------------------------------------
   showToast({ tone, icon, title, text, autohide, delay, actions })
   builds a .toast-clay inside .js-toast-stack and shows it with
   Bootstrap's Toast plugin. The toast removes itself when hidden.
   The static examples on the page use class "show" and need no JS.
   ========================================================= */
(function () {
  "use strict";

  if (!window.bootstrap) return;
  const stack = document.querySelector(".js-toast-stack");

  function showToast({ tone = "primary", icon = "bi-bell-fill", title = "", text = "", autohide = true, delay = 5000, actions = null } = {}) {
    const el = document.createElement("div");
    el.className = `toast toast-clay toast-side tone-${tone}`;
    el.setAttribute("role", tone === "danger" ? "alert" : "status");
    el.setAttribute("aria-live", tone === "danger" ? "assertive" : "polite");
    el.setAttribute("aria-atomic", "true");
    el.style.setProperty("--toast-time", `${delay}ms`);

    el.innerHTML = `
      <div class="toast-header">
        <span class="toast-icon tone-${tone}"><i class="bi ${icon}"></i></span>
        <strong></strong>
        <small>همین حالا</small>
        <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="بستن"></button>
      </div>
      <div class="toast-body"></div>
      ${autohide ? '<div class="toast-timer"></div>' : ""}`;
    el.querySelector(".toast-header strong").textContent = title;   /* text, never HTML */
    el.querySelector(".toast-body").textContent = text;
    if (actions) el.querySelector(".toast-body").append(actions);

    stack.prepend(el);
    const toast = new bootstrap.Toast(el, { autohide, delay });
    el.addEventListener("hidden.bs.toast", () => el.remove());

    /* pause the countdown while hovered (Bootstrap pauses the timer too) */
    toast.show();
    return toast;
  }
  window.App.showToast = showToast;

  /* ---------- Demo buttons ---------- */
  const demos = {
    basic: () => showToast({ title: "پنل مدیریت", text: "سلام! این یک اعلان موقت است." }),
    simple: () => showToast({ tone: "success", icon: "bi-check-lg", title: "ذخیره شد", text: "تغییرات با موفقیت ذخیره شد." }),
    position: () => showToast({ tone: "info", icon: "bi-geo-alt-fill", title: "موقعیت اعلان", text: "اعلان در موقعیت انتخاب\u200cشده نمایش داده شد." }),
    sticky: () => showToast({ tone: "warning", icon: "bi-pin-angle-fill", title: "اعلان ماندگار", text: "این اعلان تا وقتی آن را نبندید می\u200cماند.", autohide: false }),
    stack: () => {
      const items = [
        { tone: "primary", icon: "bi-envelope-fill", title: "پیام جدید", text: "سارا رحیمی برای شما پیام فرستاد." },
        { tone: "success", icon: "bi-bag-check-fill", title: "سفارش جدید", text: "سفارش #۱۰۴۹ ثبت شد." },
        { tone: "info", icon: "bi-person-plus-fill", title: "کاربر جدید", text: "۳ کاربر امروز ثبت\u200cنام کردند." },
      ];
      items.forEach((t, i) => setTimeout(() => showToast(t), i * 400));
    },
    undo: () => {
      const actions = document.createElement("div");
      actions.className = "toast-actions";
      actions.innerHTML = '<button type="button" class="btn btn-coral">بازگرداندن</button>';
      const toast = showToast({ tone: "danger", icon: "bi-trash3", title: "حذف شد", text: "فایل «گزارش فروش مهر» حذف شد.", delay: 6000, actions });
      actions.querySelector("button").addEventListener("click", () => {
        toast.hide();
        showToast({ tone: "success", icon: "bi-arrow-counterclockwise", title: "بازگردانده شد", text: "فایل به جای قبلی برگشت." });
      });
    },
  };

  document.querySelectorAll(".js-toast-live").forEach((btn) => {
    btn.addEventListener("click", () => demos[btn.dataset.kind]?.());
  });

  /* "Undo" inside the static example toast */
  document.querySelectorAll(".toast-demo .js-undo").forEach((btn) => {
    btn.addEventListener("click", () => showToast({ tone: "success", icon: "bi-arrow-counterclockwise", title: "بازگردانده شد", text: "فایل به جای قبلی برگشت." }));
  });

  /* ---------- Position picker: moves the live container ---------- */
  const POS_CLASSES = ["top-0", "top-50", "bottom-0", "start-0", "start-50", "end-0", "translate-middle", "translate-middle-x", "translate-middle-y"];
  document.querySelectorAll(".js-toast-positions").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pos]");
      if (!btn) return;
      group.querySelectorAll("[data-pos]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      stack.classList.remove(...POS_CLASSES);
      stack.classList.add(...btn.dataset.pos.split(" "));
      demos.position();
    });
  });
})();
