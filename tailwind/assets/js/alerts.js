/* =========================================================
   UI Kit - alerts page interactions
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Dismiss with a collapse animation ---------- */
  function closeAlert(alert) {
    alert.style.maxHeight = alert.scrollHeight + "px";   /* fix height so it can animate to 0 */
    requestAnimationFrame(() => alert.classList.add("is-closing"));
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      alert.hidden = true;
      alert.dispatchEvent(new CustomEvent("alert:closed", { bubbles: true }));
    };
    alert.addEventListener("transitionend", finish, { once: true });
    setTimeout(finish, 450);   /* fallback when transitions are disabled (reduced motion) */
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".alert-close");
    if (!btn) return;
    const alert = btn.closest(".alert-clay");
    if (alert) closeAlert(alert);
  });

  /* Show "restore" button in panels where something was closed */
  document.addEventListener("alert:closed", (e) => {
    const panel = e.target.closest(".kit-panel");
    panel?.querySelector(".js-restore")?.removeAttribute("hidden");
  });

  document.querySelectorAll(".js-restore").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.closest(".kit-panel").querySelectorAll(".alert-clay").forEach((a) => {
        a.hidden = false;
        a.classList.remove("is-closing");
        a.style.maxHeight = "";
      });
      btn.hidden = true;
    });
  });

  /* ---------- Floating toasts with countdown ---------- */
  const stack = document.getElementById("toastStack");
  const DURATION = 4000;

  function showToast({ tone = "info", icon = "bi-info-lg", text = "" }) {
    if (!stack) return;
    const el = document.createElement("div");
    el.className = `alert-clay alert-side tone-${tone}`;
    el.setAttribute("role", tone === "danger" ? "alert" : "status");
    el.style.setProperty("--toast-time", DURATION + "ms");
    el.innerHTML = `
      <span class="alert-icon round"><i class="bi ${icon}"></i></span>
      <div class="alert-body"></div>
      <button type="button" class="alert-close" aria-label="بستن"><i class="bi bi-x-lg"></i></button>`;
    el.querySelector(".alert-body").textContent = text;
    stack.prepend(el);

    /* keep at most 4 on screen */
    [...stack.children].slice(4).forEach((old) => old.remove());

    let timer = setTimeout(() => closeAlert(el), DURATION);

    /* pause while hovered */
    el.addEventListener("mouseenter", () => {
      clearTimeout(timer);
      el.classList.add("is-paused");
    });
    el.addEventListener("mouseleave", () => {
      el.classList.remove("is-paused");
      timer = setTimeout(() => closeAlert(el), 1500);
    });
    el.addEventListener("alert:closed", () => el.remove());
  }

  document.querySelectorAll(".js-toast").forEach((btn) => {
    btn.addEventListener("click", () =>
      showToast({ tone: btn.dataset.tone, icon: btn.dataset.icon, text: btn.dataset.text })
    );
  });

  /* Other scripts can show a floating toast too: App.toast({ tone, icon, text }) */
  window.App.toast = showToast;
})();
