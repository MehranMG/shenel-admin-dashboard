/* =========================================================
   modal.js - modal page demos
   Opening/closing is Bootstrap's Modal plugin; this file only adds:
   - confirm-delete action          (.js-confirm-delete)
   - form validation inside a modal (#userForm, Bootstrap's .needs-validation)
   - multi-step wizard              (.js-wizard)
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const hide = (el) => bootstrap.Modal.getOrCreateInstance(el.closest(".modal")).hide();

  /* ---------- Confirm delete ---------- */
  document.querySelectorAll(".js-confirm-delete").forEach((btn) => {
    btn.addEventListener("click", () => {
      hide(btn);
      notify("فایل حذف شد");                 /* replace with your real delete request */
    });
  });

  /* ---------- Form inside a modal ---------- */
  const form = document.getElementById("userForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {          /* show Bootstrap's invalid-feedback messages */
        form.classList.add("was-validated");
        return;
      }
      hide(form);
      notify(`کاربر «${form.querySelector("#uName").value}» اضافه شد`);
      form.reset();
      form.classList.remove("was-validated");
    });
    /* clear old errors whenever the modal is opened again */
    form.closest(".modal").addEventListener("hidden.bs.modal", () => form.classList.remove("was-validated"));
  }

  /* ---------- Wizard ---------- */
  document.querySelectorAll(".js-wizard").forEach((modal) => {
    const panes = [...modal.querySelectorAll(".wizard-pane")];
    const steps = [...modal.querySelectorAll(".wizard-steps li")];
    const prev = modal.querySelector(".js-wizard-prev");
    const next = modal.querySelector(".js-wizard-next");
    const summary = modal.querySelector(".js-wizard-summary");
    let current = 0;

    function render() {
      panes.forEach((p, i) => { p.hidden = i !== current; });
      steps.forEach((s, i) => {
        s.classList.toggle("is-done", i < current);
        s.classList.toggle("is-current", i === current);
        if (i === current) s.setAttribute("aria-current", "step"); else s.removeAttribute("aria-current");
      });
      prev.disabled = current === 0;
      const last = current === panes.length - 1;
      next.innerHTML = last ? '<i class="bi bi-check-lg"></i> ساخت پروژه' : 'بعدی <i class="bi bi-arrow-left"></i>';

      if (last && summary) {                /* fill the summary on the final step (text only - no HTML) */
        const rows = [
          ["نوع", modal.querySelector('input[name="pType"]:checked').value],
          ["نام", modal.querySelector("#pName").value],
          ["مهلت", modal.querySelector("#pDeadline").value],
        ];
        summary.replaceChildren(...rows.map(([k, v]) => {
          const li = document.createElement("li");
          li.innerHTML = '<i class="bi bi-check-circle-fill"></i> ';
          li.append(`${k}: ${v}`);
          return li;
        }));
      }
    }

    next.addEventListener("click", () => {
      if (current < panes.length - 1) { current += 1; render(); return; }
      hide(next);
      notify(`پروژه\u200cی «${modal.querySelector("#pName").value}» ساخته شد`);
    });
    prev.addEventListener("click", () => { if (current > 0) { current -= 1; render(); } });

    /* start from step 1 every time the modal opens */
    modal.addEventListener("show.bs.modal", () => { current = 0; render(); });
  });
})();
