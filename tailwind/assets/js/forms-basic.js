/* =========================================================
   forms-basic.js - basic form elements page (forms-basic.html)
   Everything on the page is plain HTML with the template classes; this file
   only adds the few behaviours HTML can't do by itself:
   - [data-indeterminate]      checkbox in the "partly checked" state
   - .js-range-value           shows a range input's value (data-for="#id", data-suffix)
   - [data-count]              character counter under a textarea / input with maxlength
   - .needs-validation         browser validation on submit (.was-validated shows the messages)
   ========================================================= */
(function () {
  "use strict";

  const { fa, notify } = window.App;

  /* ---------- Indeterminate checkbox (only possible from JS) ---------- */
  document.querySelectorAll("[data-indeterminate]").forEach((el) => { el.indeterminate = true; });

  /* ---------- Range value badge ---------- */
  document.querySelectorAll(".js-range-value").forEach((out) => {
    const input = document.querySelector(out.dataset.for);
    const show = () => { out.textContent = Number(input.value).toLocaleString("fa-IR") + (out.dataset.suffix || ""); };   /* keeps decimals like ۳٫۵ */
    input.addEventListener("input", show);
    show();
  });

  /* ---------- Character counter ----------
     <textarea id="bio" maxlength="200"></textarea>
     <span class="char-count" data-count="#bio"></span> */
  document.querySelectorAll("[data-count]").forEach((out) => {
    const input = document.querySelector(out.dataset.count);
    const max = Number(input.getAttribute("maxlength"));
    const show = () => {
      const n = input.value.length;
      out.textContent = `${fa(n)} / ${fa(max)}`;
      out.classList.toggle("is-limit", n >= max);
    };
    input.addEventListener("input", show);
    show();
  });

  /* ---------- Validation (.needs-validation -> .was-validated) ---------- */
  document.querySelectorAll(".needs-validation").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();                          /* DEMO: remove to really submit */
      if (!form.checkValidity()) {
        e.stopPropagation();
        form.classList.add("was-validated");
        form.querySelector(":invalid")?.focus();
        return;
      }
      form.classList.add("was-validated");
      notify("فرم با موفقیت ارسال شد");
    });
    form.addEventListener("reset", () => form.classList.remove("was-validated"));
  });

  /* Demo forms that just show a message */
  document.querySelectorAll(".js-demo-form").forEach((form) => {
    form.addEventListener("submit", (e) => { e.preventDefault(); notify("فرم ارسال شد (نمونه)"); });
  });
})();
