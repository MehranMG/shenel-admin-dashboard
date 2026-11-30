/* =========================================================
   profile.js - profile.html only
   (password fields use auth.js, the birth date uses datepicker.js)
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const $ = (s) => document.querySelector(s);
  const faDigits = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

  /* ---------- Avatar: preview the chosen image ---------- */
  $(".js-avatar-input")?.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { notify("حجم عکس باید کمتر از ۲ مگابایت باشد"); return; }
    const url = URL.createObjectURL(file);
    document.querySelectorAll(".js-avatar-img, .sidebar .avatar-img, #profileBtn img").forEach((img) => { img.src = url; });
    notify("عکس پروفایل به\u200cروز شد");                     /* DEMO: upload the file to your server here */
  });
  $(".js-cover")?.addEventListener("click", () => notify("انتخاب تصویر کاور - به سرور خودتان وصل کنید"));
  $(".js-share")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(location.href); notify("پیوند پروفایل کپی شد"); } catch { notify("کپی پیوند ممکن نشد"); }
  });

  /* "edit profile" button opens the edit tab */
  $(".js-go-edit")?.addEventListener("click", () => {
    bootstrap.Tab.getOrCreateInstance($("#pf-edit-tab")).show();
    $("#pfFirst")?.focus();
  });

  /* ---------- Save personal info (updates the page) ---------- */
  const form = $(".js-profile-form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.classList.add("was-validated"); form.querySelector(":invalid")?.focus(); return; }
    form.classList.remove("was-validated");
    const name = `${$("#pfFirst").value.trim()} ${$("#pfLast").value.trim()}`;
    $(".js-pf-name").textContent = name;
    $(".js-pf-city").textContent = $("#pfCity").value;
    $(".js-pf-email").textContent = $("#pfEmail").value.trim();
    $(".js-pf-phone").textContent = faDigits($("#pfPhone").value.trim());
    $(".js-pf-birth").textContent = $("#pfBirth").value;
    $(".js-pf-bio").textContent = $("#pfBio").value.trim();
    const site = $("#pfSite").value.trim();
    $(".js-pf-site").textContent = site.replace(/^https?:\/\//, "");
    $(".js-pf-site").href = site || "#";
    notify("تغییرات ذخیره شد");                             /* DEMO: send the form to your API */
  });

  /* ---------- Sessions ---------- */
  document.querySelectorAll(".js-logout").forEach((btn) => btn.addEventListener("click", () => {
    btn.closest(".session-item").remove();
    notify("از آن دستگاه خارج شدید");
  }));
  $(".js-logout-all")?.addEventListener("click", () => {
    document.querySelectorAll(".js-sessions .js-logout").forEach((b) => b.closest(".session-item").remove());
    notify("از همه\u200cی دستگاه\u200cهای دیگر خارج شدید");
  });
  $("#pf2fa")?.addEventListener("change", (e) => notify(e.target.checked ? "ورود دو مرحله\u200cای فعال شد" : "ورود دو مرحله\u200cای غیرفعال شد"));
  $(".js-save-notif")?.addEventListener("click", () => notify("تنظیمات اعلان ذخیره شد"));

  /* ---------- Delete account: type «حذف» to enable the button ---------- */
  const confirmInput = $(".js-del-confirm");
  const delBtn = $(".js-del-account");
  confirmInput?.addEventListener("input", () => { delBtn.disabled = confirmInput.value.trim() !== "حذف"; });
  delBtn?.addEventListener("click", () => {
    bootstrap.Modal.getOrCreateInstance(delBtn.closest(".modal")).hide();
    notify("درخواست حذف حساب ثبت شد (نمونه)");
    setTimeout(() => { window.location.href = "login.html"; }, 1200);
  });
  $("#deleteAccountModal")?.addEventListener("hidden.bs.modal", () => { confirmInput.value = ""; delBtn.disabled = true; });
})();
