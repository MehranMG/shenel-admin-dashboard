/* =========================================================
   forms-editors.js - demos on forms-editors.html only.
   The editor itself is assets/js/editor.js (works on any page).
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;

  /* ---------- Form with an editor: preview what would be sent ---------- */
  const form = document.getElementById("postForm");
  if (form) {
    const preview = document.getElementById("postPreview");
    const code = document.getElementById("postCode");
    form.addEventListener("submit", (e) => {
      e.preventDefault();                                   /* DEMO: remove to really submit */
      const data = new FormData(form);                      /* the editor's HTML is in the "content" field */
      const html = data.get("content");
      if (!data.get("title").trim() || !html) {
        notify("عنوان و متن را بنویسید");
        return;
      }
      preview.innerHTML = `<h3>${data.get("title").replace(/</g, "&lt;")}</h3>${window.ClayEditor.sanitize(html)}`;
      code.textContent = html;
      notify("مطلب آماده\u200cی ارسال است");
    });
    form.addEventListener("reset", () => {
      form.querySelector("[data-editor]").editor.clear();
      preview.innerHTML = "";
      code.textContent = "";
    });
  }

  /* ---------- Read-only switch ---------- */
  document.querySelectorAll(".js-readonly").forEach((sw) => {
    const editor = document.querySelector(sw.dataset.target).editor;
    sw.addEventListener("change", () => editor.setReadOnly(sw.checked));
  });

  /* ---------- Live character limit on the comment editor ---------- */
  document.querySelectorAll("[data-limit]").forEach((host) => {
    const out = document.querySelector(host.dataset.limitOut);
    const max = Number(host.dataset.limit);
    const show = (len) => {
      out.textContent = `${len.toLocaleString("fa-IR")} / ${max.toLocaleString("fa-IR")}`;
      out.classList.toggle("is-limit", len > max);
    };
    host.addEventListener("editor:change", (e) => show(e.detail.text.length));
    show(host.editor.getText().length);
  });
})();
