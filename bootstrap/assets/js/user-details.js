/* =========================================================
   user-details.js - user-details.html only
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const $ = (s) => document.querySelector(s);

  /* ---------- Suspend / reactivate ---------- */
  const badge = $(".js-ud-status");
  const suspendBtn = $(".js-ud-suspend");
  suspendBtn?.addEventListener("click", () => {
    const suspended = badge.classList.contains("tone-success");
    badge.classList.toggle("tone-success", !suspended);
    badge.classList.toggle("tone-danger", suspended);
    badge.textContent = suspended ? "معلق" : "فعال";
    suspendBtn.querySelector("span").textContent = suspended ? "فعال\u200cسازی دوباره" : "تعلیق حساب";
    notify(suspended ? "حساب کاربر معلق شد" : "حساب کاربر دوباره فعال شد");   /* DEMO: call your API */
  });
  $(".js-ud-reset")?.addEventListener("click", () => notify("لینک بازنشانی رمز به ایمیل کاربر فرستاده شد"));
  $(".js-ud-edit")?.addEventListener("click", () => notify("صفحه یا پنجره\u200cی ویرایش کاربر را این\u200cجا باز کنید"));
  $(".js-ud-delete")?.addEventListener("click", () => {
    notify("کاربر حذف شد (نمونه)");
    setTimeout(() => { window.location.href = "users-list.html"; }, 1000);
  });

  /* ---------- Send message ---------- */
  const msg = $(".js-message-form");
  msg?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!msg.checkValidity()) { msg.classList.add("was-validated"); return; }
    bootstrap.Modal.getOrCreateInstance(msg.closest(".modal")).hide();
    notify("پیام ارسال شد");
    msg.reset();
    msg.classList.remove("was-validated");
  });

  /* ---------- Admin notes ---------- */
  const noteForm = $(".js-note-form");
  const list = $(".js-notes");
  const count = $(".js-notes-count");
  noteForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = $("#udNote").value.trim();
    if (!text) { $("#udNote").focus(); return; }
    const note = document.createElement("article");
    note.className = "note-item";
    note.innerHTML = '<header><span class="avatar avatar-xs is-circle"><img src="assets/img/avatar.jpg" alt=""></span><b>شما</b> | همین حالا</header><p></p>';
    note.querySelector("p").textContent = text;               /* text only - never HTML from the textarea */
    list.prepend(note);
    count.textContent = list.children.length.toLocaleString("fa-IR");
    noteForm.reset();
    notify("یادداشت ثبت شد");
  });
})();
