/* =========================================================
   dropdown.js - dropdown page demos
   Opening/closing is Preline's dropdown plugin (.hs-dropdown); this file only adds:
   - .js-dd-select : clicked item becomes the active one and its text
                     is shown in the button's .js-dd-label
   - .js-dd-search : typing filters the items; clicking one picks it
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;
  const itemText = (item) => item.textContent.trim();

  /* ---------- Select-like menu ---------- */
  document.querySelectorAll(".js-dd-select").forEach((dd) => {
    const label = dd.querySelector(".js-dd-label");
    dd.querySelectorAll(".dropdown-item").forEach((item) => {
      item.addEventListener("click", () => {
        dd.querySelectorAll(".dropdown-item").forEach((i) => i.classList.toggle("active", i === item));
        label.textContent = itemText(item);
      });
    });
  });

  /* ---------- Searchable menu ---------- */
  document.querySelectorAll(".js-dd-search").forEach((dd) => {
    const input = dd.querySelector(".menu-search input");
    const items = [...dd.querySelectorAll(".dropdown-item")];
    const empty = dd.querySelector(".menu-empty");
    const label = dd.querySelector(".js-dd-label");
    const menuRoot = dd.closest(".hs-dropdown") || dd.querySelector(".hs-dropdown");

    /* focus the search box when the menu opens */
    dd.addEventListener("open.hs.dropdown", () => input.focus());

    input.addEventListener("input", () => {
      const q = input.value.trim();
      let visible = 0;
      items.forEach((item) => {
        const show = itemText(item).includes(q);
        item.parentElement.hidden = !show;
        if (show) visible += 1;
      });
      empty.hidden = visible > 0;
    });

    items.forEach((item) => {
      item.addEventListener("click", () => {
        label.textContent = itemText(item);
        HSDropdown.close(menuRoot);
        notify(`${itemText(item)} به\u200cعنوان مسئول انتخاب شد`);
      });
    });
  });
})();
