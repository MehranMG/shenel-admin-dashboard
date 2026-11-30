/* =========================================================
   help.js - help.html only
   FAQ search + category filter (each .accordion-item has data-cat),
   and the demo support-ticket form.
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const items = [...document.querySelectorAll("#faqAcc .accordion-item")];
  const search = document.querySelector(".js-help-search");
  const count = document.querySelector(".js-help-count");
  const empty = document.querySelector(".js-help-empty");
  const clear = document.querySelector(".js-help-clear");
  const cats = [...document.querySelectorAll(".js-help-cat")];
  let cat = null;
  const norm = (s) => s.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ").trim();

  function apply() {
    const q = norm(search.value);
    let shown = 0;
    items.forEach((it) => {
      const ok = (!cat || it.dataset.cat === cat) && (!q || norm(it.textContent).includes(q));
      it.hidden = !ok;
      if (ok) shown += 1;
    });
    count.textContent = `${fa(shown)} پرسش`;
    empty.hidden = shown > 0;
    clear.hidden = !cat && !q;
    cats.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.cat === cat)));
  }
  search?.addEventListener("input", apply);
  cats.forEach((c) => c.addEventListener("click", () => {
    cat = cat === c.dataset.cat ? null : c.dataset.cat;
    apply();
    document.getElementById("faqAcc").scrollIntoView({ behavior: "smooth", block: "start" });
  }));
  clear?.addEventListener("click", () => { cat = null; search.value = ""; apply(); });

  /* ---------- Ticket ---------- */
  const form = document.querySelector(".js-ticket");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.classList.add("was-validated"); form.querySelector(":invalid")?.focus(); return; }
    const no = Math.floor(10000 + Math.random() * 89999);
    notify(`تیکت شما با شماره\u200cی ${fa(no).replace(/٬/g, "")} ثبت شد`);   /* DEMO: send new FormData(form) to your API */
    form.reset();
    form.classList.remove("was-validated");
  });

  apply();
})();
