/* =========================================================
   notifications.js - notifications.html only
   Each .notif-row has data-type (orders | users | system) and the
   class .is-unread. Filtering only shows / hides rows and groups.
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const rows = () => [...document.querySelectorAll(".notif-row")];
  const summary = document.querySelector(".js-n-summary");
  const empty = document.querySelector(".js-n-empty");
  const seg = document.querySelector(".js-n-filter");
  let filter = "";

  function apply() {
    let shown = 0;
    rows().forEach((r) => {
      const ok = !filter || (filter === "unread" ? r.classList.contains("is-unread") : r.dataset.type === filter);
      r.hidden = !ok;
      if (ok) shown += 1;
    });
    document.querySelectorAll(".notif-group").forEach((g) => { g.hidden = !g.querySelector(".notif-row:not([hidden])"); });
    const unread = document.querySelectorAll(".notif-row.is-unread").length;
    summary.textContent = unread ? `${fa(unread)} اعلان خوانده\u200cنشده` : "همه\u200cی اعلان\u200cها خوانده شده\u200cاند";
    empty.hidden = shown > 0;
  }

  seg?.addEventListener("click", (e) => {
    const b = e.target.closest(".seg");
    if (!b) return;
    seg.querySelectorAll(".seg").forEach((s) => { s.classList.toggle("active", s === b); s.setAttribute("aria-pressed", String(s === b)); });
    filter = b.dataset.filter;
    apply();
  });

  document.addEventListener("click", (e) => {
    const row = e.target.closest(".notif-row");
    if (!row) return;
    if (e.target.closest(".js-n-read")) { row.classList.remove("is-unread"); apply(); }
    if (e.target.closest(".js-n-del")) { row.remove(); apply(); notify("اعلان حذف شد"); }
    if (e.target.closest(".js-n-open")) row.classList.remove("is-unread");      /* the link then opens its page */
  });
  document.querySelector(".js-n-read-all")?.addEventListener("click", () => { rows().forEach((r) => r.classList.remove("is-unread")); apply(); });
  document.querySelector(".js-n-clear")?.addEventListener("click", () => {
    const read = rows().filter((r) => !r.classList.contains("is-unread"));
    read.forEach((r) => r.remove());
    apply();
    notify(`${fa(read.length)} اعلان خوانده\u200cشده پاک شد`);
  });

  apply();
})();
