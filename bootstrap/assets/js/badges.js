/* =========================================================
   badges.js - badges page: removable / addable tags
   ---------------------------------------------------------
   Markup:
     <div class="tag-box js-tag-box" data-tone="success">
       <span class="badge badge-soft is-pill tag tone-...">متن
         <button class="tag-close" aria-label="حذف برچسب متن">...</button>
       </span>
       <input class="tag-input">
     </div>
   data-tone = colour used for newly added tags.
   ========================================================= */
(function () {
  "use strict";

  const { notify } = window.App;

  /* Build one tag element (text is inserted as text, never as HTML) */
  function createTag(text, tone) {
    const tag = document.createElement("span");
    tag.className = `badge badge-soft is-pill tag tone-${tone}`;
    tag.textContent = text;

    const close = document.createElement("button");
    close.type = "button";
    close.className = "tag-close";
    close.setAttribute("aria-label", `حذف برچسب ${text}`);
    close.innerHTML = '<i class="bi bi-x-lg"></i>';
    tag.append(close);
    return tag;
  }

  const tagText = (tag) => tag.firstChild.textContent.trim();

  document.querySelectorAll(".js-tag-box").forEach((box) => {
    const input = box.querySelector(".tag-input");
    const tone = box.dataset.tone || "primary";
    const has = (text) => [...box.querySelectorAll(".tag")].some((t) => tagText(t) === text);

    function add(text) {
      text = text.trim();
      if (!text) return;
      if (has(text)) { notify(`برچسب «${text}» از قبل هست`); return; }
      box.insertBefore(createTag(text, tone), input);
    }

    /* click anywhere in the box focuses the input */
    box.addEventListener("click", (e) => { if (e.target === box) input.focus(); });

    /* remove (event delegation -> works for tags added later too) */
    box.addEventListener("click", (e) => {
      const btn = e.target.closest(".tag-close");
      if (!btn) return;
      const tag = btn.closest(".tag");
      tag.classList.add("is-leaving");
      tag.addEventListener("animationend", () => tag.remove(), { once: true });
      setTimeout(() => tag.remove(), 300);             /* fallback when animations are off */
      input.focus();
    });

    /* Enter or comma adds; Backspace on an empty input removes the last tag */
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === "," || e.key === "،") {
        e.preventDefault();
        add(input.value);
        input.value = "";
      } else if (e.key === "Backspace" && !input.value) {
        box.querySelector(".tag:last-of-type")?.remove();
      }
    });

    /* suggestion chips right after the box */
    box.parentElement.querySelectorAll(".js-tag-suggest").forEach((btn) => {
      btn.addEventListener("click", () => add(btn.textContent));
    });
  });
})();
