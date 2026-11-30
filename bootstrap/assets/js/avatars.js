/* =========================================================
   UI Kit - avatars page interactions
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;   /* toast helper from app.js */

  /* ---------- Name tooltips on avatar groups ---------- */
  if (window.bootstrap) {
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => new bootstrap.Tooltip(el));
  }

  /* ---------- Stories: clicking marks a story as seen (grey ring) ---------- */
  document.querySelectorAll(".js-story").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.closest(".av-item").querySelector(".story-name").textContent;
      btn.classList.add("is-seen");
      notify(`${name} مشاهده شد`);
    });
  });

  /* ---------- Follow buttons ---------- */
  document.querySelectorAll(".js-follow").forEach((btn) => {
    btn.addEventListener("click", () => {
      const on = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", String(on));
      btn.classList.toggle("btn-green", !on);
      btn.classList.toggle("btn-clay", on);
      btn.classList.toggle("is-following", on);
      btn.textContent = on ? "دنبال می\u200cکنید" : "دنبال کردن";
    });
  });

  /* ---------- Avatar picker + upload preview ---------- */
  const preview = document.getElementById("uploadPreview");
  const file = document.getElementById("avatarFile");
  const picks = document.querySelectorAll(".js-pick");

  const clearPicks = () => picks.forEach((p) => p.setAttribute("aria-pressed", "false"));

  picks.forEach((btn) => {
    btn.addEventListener("click", () => {
      clearPicks();
      btn.setAttribute("aria-pressed", "true");
      preview.src = btn.querySelector("img").src;
    });
  });

  file?.addEventListener("change", () => {
    const f = file.files && file.files[0];
    if (!f) return;
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { notify("فقط فایل JPG، PNG یا WEBP"); return; }
    if (f.size > 2 * 1024 * 1024) { notify("حجم عکس بیشتر از ۲ مگابایت است"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      clearPicks();
      preview.src = reader.result;           /* preview only - nothing is uploaded */
      notify("عکس جدید پیش\u200cنمایش شد");
    };
    reader.readAsDataURL(f);
  });
})();
