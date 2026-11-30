/* =========================================================
   inbox.js - inbox.html only
   MESSAGES is sample data; replace it with your API
   (e.g. const MESSAGES = await (await fetch("/api/messages")).json()).
   Message shape: { id, folder: "inbox" | "sent" | "drafts" | "spam" | "trash", from, email,
                    avatar: "sara" | null, subject, time, date, unread, starred,
                    label: "work" | "billing" | "support" | "personal" | null,
                    attach: ["file.pdf"], body: "plain text\n\nparagraphs" }
   Message bodies are written as text (never as HTML from the server).
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const root = document.querySelector(".js-inbox");
  if (!root) return;
  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const LABELS = { work: ["کاری", "primary"], personal: ["شخصی", "success"], billing: ["مالی", "warning"], support: ["پشتیبانی", "info"] };

  /* ===================== SAMPLE DATA ===================== */
  let MESSAGES = [
    { id: 1, folder: "inbox", from: "سارا محمدی", email: "sara@example.com", avatar: "sara", subject: "طرح نهایی صفحه\u200cی پرداخت", time: "۱۰:۴۲", date: "امروز", unread: true, starred: true, label: "work", attach: ["checkout-v3.fig"],
      body: "سلام میا،\n\nنسخه\u200cی نهایی طرح صفحه\u200cی پرداخت را پیوست کردم. تغییر اصلی، ساده\u200cتر شدن مرحله\u200cی انتخاب آدرس است و حالا کاربر می\u200cتواند آدرس جدید را بدون خروج از صفحه اضافه کند.\n\nاگر موافقی، از فردا با تیم توسعه شروع کنیم.\n\nممنون، سارا" },
    { id: 2, folder: "inbox", from: "درگاه پرداخت", email: "noreply@pay.example", avatar: null, subject: "تسویه\u200cی حساب هفتگی انجام شد", time: "۰۹:۱۵", date: "امروز", unread: true, starred: false, label: "billing", attach: ["settlement-1405-07.pdf"],
      body: "مبلغ ۴۸٬۶۰۰٬۰۰۰ تومان بابت فروش هفته\u200cی گذشته به حساب شما واریز شد.\n\nجزئیات تراکنش\u200cها در فایل پیوست آمده است." },
    { id: 3, folder: "inbox", from: "علی رضایی", email: "ali@example.com", avatar: "ali", subject: "گزارش باگ در فیلتر سفارش\u200cها", time: "دیروز", date: "دیروز", unread: true, starred: false, label: "support", attach: [],
      body: "سلام،\n\nوقتی فیلتر «در انتظار پرداخت» را با جستجو ترکیب می\u200cکنم، تعداد نتایج اشتباه نمایش داده می\u200cشود. لطفاً بررسی کنید.\n\nعلی" },
    { id: 4, folder: "inbox", from: "نگار احمدی", email: "negar@example.com", avatar: "negar", subject: "جلسه\u200cی برنامه\u200cریزی کمپین پاییز", time: "دیروز", date: "دیروز", unread: false, starred: true, label: "work", attach: [],
      body: "جلسه را برای شنبه ساعت ۱۰ صبح گذاشتم. لطفاً آمار فروش پارسال را هم همراه بیاورید تا هدف\u200cگذاری دقیق\u200cتری داشته باشیم." },
    { id: 5, folder: "inbox", from: "رضا کریمی", email: "reza@example.com", avatar: "reza", subject: "درخواست مرخصی", time: "۲۴ مهر", date: "۲۴ مهر", unread: false, starred: false, label: "personal", attach: [],
      body: "سلام، برای روزهای ۵ تا ۷ آبان درخواست مرخصی دارم. کارهای جاری را تا قبل از آن تحویل می\u200cدهم." },
    { id: 6, folder: "inbox", from: "مریم نوری", email: "maryam@example.com", avatar: "maryam", subject: "قرارداد تأمین\u200cکننده\u200cی جدید", time: "۲۲ مهر", date: "۲۲ مهر", unread: false, starred: false, label: "billing", attach: ["contract.pdf", "price-list.xlsx"],
      body: "پیش\u200cنویس قرارداد با تأمین\u200cکننده\u200cی جدید لوازم جانبی آماده است. لطفاً بخش شرایط پرداخت را بررسی کنید." },
    { id: 7, folder: "inbox", from: "آرش حسینی", email: "arash@example.com", avatar: "arash", subject: "پیشنهاد همکاری تبلیغاتی", time: "۲۰ مهر", date: "۲۰ مهر", unread: false, starred: false, label: null, attach: [],
      body: "سلام، ما یک صفحه\u200cی بررسی گجت با ۲۰۰ هزار دنبال\u200cکننده داریم و علاقه\u200cمند به معرفی محصولات شما هستیم." },
    { id: 8, folder: "sent", from: "میا رضایی", email: "mia@example.com", to: "sara@example.com", avatar: null, subject: "پاسخ: نسخه\u200cی اول طرح", time: "۱۸ مهر", date: "۱۸ مهر", unread: false, starred: false, label: "work", attach: [],
      body: "ممنون سارا، چند نکته روی نسخه\u200cی موبایل دارم که در جلسه می\u200cگویم." },
    { id: 9, folder: "drafts", from: "میا رضایی", email: "mia@example.com", to: "team@example.com", avatar: null, subject: "برنامه\u200cی هفته\u200cی آینده", time: "۱۷ مهر", date: "۱۷ مهر", unread: false, starred: false, label: null, attach: [],
      body: "سلام به همه، برنامه\u200cی هفته\u200cی آینده:" },
    { id: 10, folder: "spam", from: "جایزه\u200cی بزرگ", email: "win@spam.example", avatar: null, subject: "شما برنده شدید!!!", time: "۱۵ مهر", date: "۱۵ مهر", unread: true, starred: false, label: null, attach: [],
      body: "برای دریافت جایزه روی لینک کلیک کنید..." },
  ];
  /* ======================================================= */

  const list = root.querySelector(".js-mail-list");
  const empty = root.querySelector(".js-mail-empty");
  const readerEmpty = root.querySelector(".js-reader-empty");
  const reader = root.querySelector(".js-reader-body");
  const search = root.querySelector(".js-mail-search");
  const selectAll = root.querySelector(".js-select-all");
  let folder = "inbox", label = null, openId = null;
  const selected = new Set();

  const avatar = (m) => (m.avatar
    ? `<span class="avatar avatar-sm is-circle"><img src="assets/img/avatars/${esc(m.avatar)}.svg" alt=""></span>`
    : `<span class="avatar avatar-sm is-circle"><span class="avatar-initials">${esc(m.from.trim()[0] || "؟")}</span></span>`);

  function visible() {
    const q = search.value.trim();
    return MESSAGES.filter((m) => {
      if (folder === "starred" ? !m.starred || m.folder === "trash" : m.folder !== folder) return false;
      if (label && m.label !== label) return false;
      return !q || [m.from, m.subject, m.body].some((t) => t.includes(q));
    });
  }

  function counts() {
    root.querySelectorAll(".js-count").forEach((el) => {
      const f = el.dataset.countFor;
      const n = f === "inbox" ? MESSAGES.filter((m) => m.folder === "inbox" && m.unread).length
        : f === "drafts" ? MESSAGES.filter((m) => m.folder === "drafts").length
        : f === "spam" ? MESSAGES.filter((m) => m.folder === "spam" && m.unread).length : 0;
      el.textContent = n ? fa(n) : "";
    });
  }

  function renderList() {
    const items = visible();
    list.innerHTML = items.map((m) => `
      <li class="mail-item${m.unread ? " is-unread" : ""}${m.id === openId ? " is-open" : ""}${selected.has(m.id) ? " is-selected" : ""}" data-id="${m.id}">
        <input class="form-check-input js-pick" type="checkbox" aria-label="انتخاب پیام ${esc(m.subject)}"${selected.has(m.id) ? " checked" : ""}>
        <button type="button" class="mail-star js-star" aria-pressed="${m.starred}" aria-label="${m.starred ? "حذف ستاره" : "ستاره\u200cدار کردن"}"><i class="bi bi-star${m.starred ? "-fill" : ""}"></i></button>
        <button type="button" class="mail-open js-open">
          ${avatar(m)}
          <span class="mail-text">
            <span class="mail-top"><b>${esc(folder === "sent" || folder === "drafts" ? `به: ${m.to || ""}` : m.from)}</b><time>${esc(m.time)}</time></span>
            <span class="mail-subject">${m.label ? `<span class="label-dot tone-${LABELS[m.label][1]}" title="${LABELS[m.label][0]}"></span>` : ""}${esc(m.subject)}${m.attach.length ? ' <i class="bi bi-paperclip"></i>' : ""}</span>
            <span class="mail-snippet">${esc(m.body.replace(/\s+/g, " ").slice(0, 90))}</span>
          </span>
        </button>
      </li>`).join("");
    empty.hidden = items.length > 0;
    selectAll.checked = items.length > 0 && items.every((m) => selected.has(m.id));
    selectAll.indeterminate = !selectAll.checked && items.some((m) => selected.has(m.id));
    counts();
  }

  function open(id) {
    const m = MESSAGES.find((x) => x.id === id);
    if (!m) return;
    openId = id;
    m.unread = false;
    readerEmpty.hidden = true;
    reader.hidden = false;
    root.classList.add("is-reading");                          /* phones: show the reader instead of the list */
    reader.innerHTML = `
      <header class="reader-head">
        <button type="button" class="btn btn-ghost btn-icon btn-sm reader-back js-back" aria-label="بازگشت به فهرست"><i class="bi bi-arrow-right"></i></button>
        <h2>${esc(m.subject)}</h2>
        <div class="reader-actions">
          <button type="button" class="btn btn-ghost btn-icon btn-sm js-r-star" aria-pressed="${m.starred}" aria-label="ستاره"><i class="bi bi-star${m.starred ? "-fill" : ""}"></i></button>
          <button type="button" class="btn btn-ghost btn-icon btn-sm js-r-delete" aria-label="حذف"><i class="bi bi-trash3"></i></button>
        </div>
      </header>
      <div class="reader-from">
        ${avatar(m)}
        <div><b>${esc(m.from)}</b><span class="dir-ltr">${esc(m.email)}</span></div>
        ${m.label ? `<span class="badge badge-soft tone-${LABELS[m.label][1]}">${LABELS[m.label][0]}</span>` : ""}
        <time>${esc(m.date)} | ${esc(m.time)}</time>
      </div>
      <div class="reader-text"></div>
      ${m.attach.length ? `<div class="reader-attach">${m.attach.map((a) => `<a href="#" class="tl-attach js-attach"><i class="bi bi-file-earmark"></i> <span class="dir-ltr">${esc(a)}</span></a>`).join("")}</div>` : ""}
      <form class="reader-reply js-reply">
        <label class="form-label" for="replyText">پاسخ به ${esc(m.from)}</label>
        <textarea class="form-control" id="replyText" rows="3" placeholder="پاسخ خود را بنویسید..." required></textarea>
        <div class="d-flex justify-content-end mt-2"><button type="submit" class="btn btn-coral btn-sm"><i class="bi bi-reply"></i> ارسال پاسخ</button></div>
      </form>`;
    reader.querySelector(".reader-text").textContent = m.body;   /* text only */
    renderList();
  }

  function closeReader() {
    openId = null;
    reader.hidden = true;
    readerEmpty.hidden = false;
    root.classList.remove("is-reading");
    renderList();
  }

  function remove(ids) {
    ids.forEach((id) => {
      const m = MESSAGES.find((x) => x.id === id);
      if (!m) return;
      if (m.folder === "trash") MESSAGES = MESSAGES.filter((x) => x.id !== id);   /* second delete: gone */
      else m.folder = "trash";
      selected.delete(id);
    });
    if (ids.includes(openId)) closeReader(); else renderList();
    notify(`${fa(ids.length)} پیام حذف شد`);
  }

  /* ---------- events ---------- */
  root.querySelector(".inbox-folders").addEventListener("click", (e) => {
    const b = e.target.closest("[data-folder]");
    if (!b) return;
    folder = b.dataset.folder;
    root.querySelectorAll("[data-folder]").forEach((x) => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    selected.clear();
    closeReader();
  });
  root.querySelector(".inbox-labels").addEventListener("click", (e) => {
    const b = e.target.closest("[data-label]");
    if (!b) return;
    label = label === b.dataset.label ? null : b.dataset.label;
    root.querySelectorAll("[data-label]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.label === label)));
    renderList();
  });
  search.addEventListener("input", renderList);

  list.addEventListener("click", (e) => {
    const li = e.target.closest(".mail-item");
    if (!li) return;
    const id = Number(li.dataset.id), m = MESSAGES.find((x) => x.id === id);
    if (e.target.closest(".js-star")) { m.starred = !m.starred; renderList(); if (openId === id) open(id); return; }
    if (e.target.closest(".js-pick")) { if (e.target.checked) selected.add(id); else selected.delete(id); renderList(); return; }
    if (e.target.closest(".js-open")) open(id);
  });
  selectAll.addEventListener("change", () => { visible().forEach((m) => (selectAll.checked ? selected.add(m.id) : selected.delete(m.id))); renderList(); });
  root.querySelector(".js-mark-read").addEventListener("click", () => {
    if (!selected.size) { notify("ابتدا پیام\u200cها را انتخاب کنید"); return; }
    MESSAGES.forEach((m) => { if (selected.has(m.id)) m.unread = false; });
    selected.clear();
    renderList();
  });
  root.querySelector(".js-delete-selected").addEventListener("click", () => {
    if (!selected.size) { notify("ابتدا پیام\u200cها را انتخاب کنید"); return; }
    remove([...selected]);
  });

  reader.addEventListener("click", (e) => {
    if (e.target.closest(".js-back")) closeReader();
    if (e.target.closest(".js-r-star")) { const m = MESSAGES.find((x) => x.id === openId); m.starred = !m.starred; open(openId); }
    if (e.target.closest(".js-r-delete")) remove([openId]);
    if (e.target.closest(".js-attach")) { e.preventDefault(); notify("دانلود پیوست (نمونه)"); }
  });
  reader.addEventListener("submit", (e) => {
    if (!e.target.matches(".js-reply")) return;
    e.preventDefault();
    const text = e.target.querySelector("textarea").value.trim();
    if (!text) return;
    const m = MESSAGES.find((x) => x.id === openId);
    MESSAGES.unshift({ id: Date.now(), folder: "sent", from: "میا رضایی", email: "mia@example.com", to: m.email, avatar: null, subject: `پاسخ: ${m.subject}`, time: "همین حالا", date: "امروز", unread: false, starred: false, label: m.label, attach: [], body: text });
    e.target.reset();
    notify("پاسخ ارسال شد");                                   /* DEMO: send through your API */
  });

  /* ---------- compose ---------- */
  const compose = document.querySelector(".js-compose");
  const modal = document.getElementById("composeModal");
  function addMail(folderName) {
    const f = new FormData(compose);
    const html = String(f.get("body") || "");
    const tmp = document.createElement("div");
    tmp.innerHTML = window.ClayEditor ? ClayEditor.sanitize(html) : "";
    MESSAGES.unshift({ id: Date.now(), folder: folderName, from: "میا رضایی", email: "mia@example.com", to: String(f.get("to") || ""), avatar: null,
      subject: String(f.get("subject") || "(بدون موضوع)"), time: "همین حالا", date: "امروز", unread: false, starred: false, label: null, attach: [], body: tmp.innerText.trim() });
    bootstrap.Modal.getOrCreateInstance(modal).hide();
    renderList();
  }
  compose?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!compose.checkValidity()) { compose.classList.add("was-validated"); compose.querySelector(":invalid")?.focus(); return; }
    addMail("sent");
    notify("نامه ارسال شد");
  });
  document.querySelector(".js-save-draft")?.addEventListener("click", () => { addMail("drafts"); notify("در پیش\u200cنویس\u200cها ذخیره شد"); });
  modal?.addEventListener("hidden.bs.modal", () => { compose.reset(); compose.classList.remove("was-validated"); compose.querySelector("[data-editor]")?.editor?.clear(); });

  renderList();
})();
