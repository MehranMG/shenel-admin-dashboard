/* =========================================================
   ui-kit.js - shared by the component (UI kit) pages
   Adds the "کد" button behaviour: shows the HTML of the panel's
   .demo block with a copy button. No setup needed - any
   .kit-panel with a .code-toggle button and a .demo block works.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Code preview for each panel ---------- */
  const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  function dedent(html) {
    const lines = html.replace(/^\n+|\s+$/g, "").split("\n");
    const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
    const min = Math.min(...indents);
    return lines.map((l) => l.slice(min)).join("\n");
  }

  /* Snapshot every demo before other scripts change its state (open/close, toggles...) */
  const snapshots = new Map();
  document.querySelectorAll(".kit-panel .demo").forEach((demo) => snapshots.set(demo, dedent(demo.innerHTML)));

  document.querySelectorAll(".code-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = btn.closest(".kit-panel");
      let box = panel.querySelector(".code-box");

      if (!box) {
        const demo = panel.querySelector(".demo");
        const code = snapshots.get(demo) || dedent(demo.innerHTML);
        box = document.createElement("div");
        box.className = "code-box";
        box.hidden = true;
        box.innerHTML = `<button type="button" class="code-copy">کپی</button><pre><code>${escapeHtml(code)}</code></pre>`;
        demo.after(box);

        box.querySelector(".code-copy").addEventListener("click", async (e) => {
          try {
            await navigator.clipboard.writeText(code);
            e.target.textContent = "کپی شد ✓";
          } catch {
            e.target.textContent = "خطا";
          }
          setTimeout(() => (e.target.textContent = "کپی"), 1500);
        });
      }

      const open = box.hidden;
      box.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    });
  });
})();
