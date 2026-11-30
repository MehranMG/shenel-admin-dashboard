/* =========================================================
   editor.js - rich text (WYSIWYG) editor, no library needed
   ---------------------------------------------------------
   Usage:
     <div class="editor" data-editor
          data-toolbar="full"                 full | minimal | your own list (see PRESETS)
          data-placeholder="متن خود را بنویسید..."
          data-name="content"                 adds <textarea name="content" hidden> with the HTML (for forms)
          data-autosave="post-draft"          keeps a draft in this browser (localStorage key)
          data-height="320">                  min height in px
       <p>محتوای اولیه...</p>
     </div>

   JS:  ClayEditor.attach(el, { toolbar: "bold,italic|link" })
        el.editor.getHTML() | setHTML(html) | getText() | clear() | focus() | setReadOnly(true)
   Event: "editor:change" on the .editor element - detail = { html, text, words }

   Shortcuts: Ctrl+B / I / U, Ctrl+K (link), Ctrl+S (save draft), Ctrl+Z / Y,
              Tab in a table -> next cell, Tab in a list -> indent, Esc -> leave full screen
   Markdown-style shortcuts at the start of an empty line, then Space:
              #  ##  ###  ->  headings | - or *  ->  bullet list | 1.  ->  numbered list
              >  ->  quote | ```  ->  code block

   Built on the browser's contenteditable + execCommand (supported by all
   current browsers). Pasted and HTML-view content is cleaned by sanitize()
   (only safe tags/attributes are kept). Always sanitize again on the server.
   ========================================================= */
(function () {
  "use strict";

  const notify = (t) => window.App?.notify?.(t);
  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* ===================== Toolbar ===================== */
  /* "|" separates groups. Use any of the TOOLS keys in data-toolbar. */
  const PRESETS = {
    full: "undo,redo|block|bold,italic,underline,strike,code|color,highlight|alignRight,alignCenter,alignLeft,justify|rtl,ltr|ul,ol,indent,outdent,quote|link,image,table,hr|sup,sub,clear|source,fullscreen",
    minimal: "bold,italic,underline|ul,ol|link|clear",
  };

  const TOOLS = {
    undo:        { icon: "bi-arrow-counterclockwise", title: "واگرد (Ctrl+Z)", cmd: "undo" },
    redo:        { icon: "bi-arrow-clockwise", title: "انجام دوباره (Ctrl+Y)", cmd: "redo" },
    block:       { select: true, title: "نوع پاراگراف" },
    bold:        { icon: "bi-type-bold", title: "پررنگ (Ctrl+B)", cmd: "bold", state: true },
    italic:      { icon: "bi-type-italic", title: "کج (Ctrl+I)", cmd: "italic", state: true },
    underline:   { icon: "bi-type-underline", title: "زیرخط (Ctrl+U)", cmd: "underline", state: true },
    strike:      { icon: "bi-type-strikethrough", title: "خط\u200cخورده", cmd: "strikeThrough", state: true },
    code:        { icon: "bi-code", title: "کد درون\u200cخطی", action: "inlineCode" },
    sup:         { icon: "bi-superscript", title: "بالانویس", cmd: "superscript", state: true },
    sub:         { icon: "bi-subscript", title: "زیرنویس", cmd: "subscript", state: true },
    color:       { icon: "bi-fonts", title: "رنگ متن", pop: "color", colorCmd: "foreColor" },
    highlight:   { icon: "bi-highlighter", title: "رنگ پس\u200cزمینه\u200cی متن", pop: "color", colorCmd: "hiliteColor" },
    alignRight:  { icon: "bi-text-right", title: "راست\u200cچین", cmd: "justifyRight", state: true },
    alignCenter: { icon: "bi-text-center", title: "وسط\u200cچین", cmd: "justifyCenter", state: true },
    alignLeft:   { icon: "bi-text-left", title: "چپ\u200cچین", cmd: "justifyLeft", state: true },
    justify:     { icon: "bi-justify", title: "تراز دو طرف", cmd: "justifyFull", state: true },
    rtl:         { label: "RTL", title: "جهت راست به چپ", action: "dir", value: "rtl" },
    ltr:         { label: "LTR", title: "جهت چپ به راست", action: "dir", value: "ltr" },
    ul:          { icon: "bi-list-ul", title: "فهرست نقطه\u200cای", cmd: "insertUnorderedList", state: true },
    ol:          { icon: "bi-list-ol", title: "فهرست شماره\u200cدار", cmd: "insertOrderedList", state: true },
    indent:      { icon: "bi-text-indent-right", title: "تورفتگی بیشتر", cmd: "indent" },
    outdent:     { icon: "bi-text-indent-left", title: "تورفتگی کمتر", cmd: "outdent" },
    quote:       { icon: "bi-quote", title: "نقل\u200cقول", action: "toggleBlock", value: "blockquote" },
    link:        { icon: "bi-link-45deg", title: "پیوند (Ctrl+K)", pop: "link" },
    image:       { icon: "bi-image", title: "تصویر", pop: "image" },
    table:       { icon: "bi-table", title: "جدول", pop: "table" },
    hr:          { icon: "bi-hr", title: "خط جداکننده", cmd: "insertHorizontalRule" },
    clear:       { icon: "bi-eraser", title: "پاک کردن قالب\u200cبندی", action: "clearFormat" },
    source:      { icon: "bi-filetype-html", title: "نمایش HTML", action: "source", keep: true },
    fullscreen:  { icon: "bi-arrows-fullscreen", title: "تمام صفحه", action: "fullscreen", keep: true },
  };

  const BLOCKS = [["p", "پاراگراف"], ["h2", "عنوان ۱"], ["h3", "عنوان ۲"], ["h4", "عنوان ۳"], ["blockquote", "نقل\u200cقول"], ["pre", "کد"]];
  const COLORS = ["#3d2a1c", "#6e5a4b", "#e26f4e", "#d64545", "#d9960f", "#1f9a80", "#4f8a75", "#3f7fc4", "#a2559c", "#f9d3b9", "#fde0b3", "#d9f0e6"];
  const IMAGE_MAX = 2 * 1024 * 1024;               /* 2MB for images embedded from a file */

  /* ===================== Sanitizer ===================== */
  const ALLOWED = new Set(["P", "BR", "H2", "H3", "H4", "STRONG", "B", "EM", "I", "U", "S", "STRIKE", "SUB", "SUP", "A", "UL", "OL", "LI",
    "BLOCKQUOTE", "PRE", "CODE", "HR", "IMG", "TABLE", "THEAD", "TBODY", "TR", "TH", "TD", "SPAN", "DIV", "FIGURE", "FIGCAPTION"]);
  const DROP = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "LINK", "META", "TITLE", "HEAD", "NOSCRIPT", "TEMPLATE", "SVG", "MATH", "FORM", "INPUT", "BUTTON", "SELECT", "TEXTAREA"]);
  const STYLE_OK = ["color", "background-color", "text-align"];
  const URL_OK = /^(https?:|mailto:|tel:|#|\/(?!\/))/i;

  function sanitize(html) {
    const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");   /* inert: nothing runs */
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.COMMENT_NODE) { child.remove(); return; }
        if (child.nodeType !== Node.ELEMENT_NODE) return;
        const tag = child.tagName;
        if (DROP.has(tag)) { child.remove(); return; }
        walk(child);
        if (tag === "H1") { const h = doc.createElement("h2"); h.append(...child.childNodes); child.replaceWith(h); return; }
        if (tag === "H5" || tag === "H6") { const h = doc.createElement("h4"); h.append(...child.childNodes); child.replaceWith(h); return; }
        if (!ALLOWED.has(tag)) { child.replaceWith(...child.childNodes); return; }   /* unknown tag: keep its text */
        [...child.attributes].forEach((attr) => {
          const name = attr.name.toLowerCase();
          const v = attr.value.trim();
          let keep = false;
          if (name === "href") keep = URL_OK.test(v);
          else if (name === "src") keep = /^https?:/i.test(v) || /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(v);
          else if (["alt", "title", "colspan", "rowspan"].includes(name)) keep = true;
          else if (name === "dir") keep = v === "rtl" || v === "ltr";
          else if (name === "target") keep = v === "_blank";
          else if (name === "style") {
            const clean = STYLE_OK.map((p) => (child.style.getPropertyValue(p) ? `${p}: ${child.style.getPropertyValue(p)}` : "")).filter(Boolean).join("; ");
            if (clean) { child.setAttribute("style", clean); return; }
          }
          if (!keep) child.removeAttribute(attr.name);
        });
        if (tag === "A" && child.getAttribute("target") === "_blank") child.setAttribute("rel", "noopener noreferrer");
        if (tag === "SPAN" && !child.attributes.length) child.replaceWith(...child.childNodes);   /* empty span */
      });
    };
    walk(doc.body);
    return doc.body.innerHTML;
  }

  /* simple pretty-print for the HTML view */
  const pretty = (html) => html.replace(/(<\/(p|h2|h3|h4|blockquote|pre|ul|ol|li|table|thead|tbody|tr|figure)>|<hr>|<br>(?=<\/?(p|li)))/g, "$1\n").replace(/(<(ul|ol|table|thead|tbody|tr)>)/g, "$1\n").trim();

  /* ===================== Editor ===================== */
  class Editor {
    constructor(host, options = {}) {
      const ds = host.dataset;
      this.host = host;
      this.toolbarSpec = PRESETS[options.toolbar || ds.toolbar || "full"] || options.toolbar || ds.toolbar;
      this.placeholder = options.placeholder || ds.placeholder || "";
      this.autosaveKey = options.autosave || ds.autosave || "";
      this.name = options.name || ds.name || "";

      const initial = sanitize(host.innerHTML.trim());
      host.innerHTML = "";
      host.classList.add("editor");

      this.buildToolbar();
      this.content = document.createElement("div");
      this.content.className = "editor-content";
      this.content.contentEditable = "true";
      this.content.setAttribute("role", "textbox");
      this.content.setAttribute("aria-multiline", "true");
      this.content.setAttribute("aria-label", options.label || ds.label || this.placeholder || "ویرایشگر متن");
      this.content.dataset.placeholder = this.placeholder;
      if (ds.height) this.content.style.minHeight = `${ds.height}px`;

      this.sourceBox = document.createElement("textarea");
      this.sourceBox.className = "editor-source";
      this.sourceBox.hidden = true;
      this.sourceBox.setAttribute("dir", "ltr");
      this.sourceBox.setAttribute("aria-label", "کد HTML");
      this.sourceBox.spellcheck = false;

      this.status = document.createElement("div");
      this.status.className = "editor-status";
      this.status.innerHTML = '<span class="js-count"></span><span class="editor-saved js-saved"></span>';

      host.append(this.toolbar, this.content, this.sourceBox, this.status);

      if (this.name) {
        this.field = document.createElement("textarea");
        this.field.name = this.name;
        this.field.hidden = true;
        host.append(this.field);
      }

      /* restore a saved draft (if any) */
      let draft = null;
      if (this.autosaveKey) { try { draft = localStorage.getItem(`clay-editor:${this.autosaveKey}`); } catch { /* storage blocked */ } }
      this.content.innerHTML = draft ? sanitize(draft) : (initial || "<p><br></p>");
      if (draft) setTimeout(() => notify("پیش\u200cنویس ذخیره\u200cشده بازیابی شد"), 300);

      try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch { /* old browsers */ }
      this.bindEvents();
      this.refresh();
      host.editor = this;
    }

    /* ---------- toolbar ---------- */
    buildToolbar() {
      this.toolbar = document.createElement("div");
      this.toolbar.className = "editor-toolbar";
      this.toolbar.setAttribute("role", "toolbar");
      this.toolbar.setAttribute("aria-label", "ابزارهای ویرایش");
      this.buttons = {};

      this.toolbarSpec.split("|").forEach((group) => {
        const g = document.createElement("div");
        g.className = "editor-group";
        group.split(",").map((s) => s.trim()).filter(Boolean).forEach((key) => {
          const t = TOOLS[key];
          if (!t) return;
          if (t.select) {
            const sel = document.createElement("select");
            sel.className = "form-select form-select-sm editor-select";
            sel.setAttribute("aria-label", t.title);
            sel.innerHTML = BLOCKS.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
            sel.addEventListener("change", () => { this.exec("formatBlock", `<${sel.value}>`); });
            this.blockSelect = sel;
            g.append(sel);
            return;
          }
          const b = document.createElement("button");
          b.type = "button";
          b.className = "editor-btn";
          b.dataset.tool = key;
          b.title = t.title;
          b.setAttribute("aria-label", t.title);
          if (t.state) b.setAttribute("aria-pressed", "false");
          if (t.pop) b.setAttribute("aria-haspopup", "true");
          b.innerHTML = t.icon ? `<i class="bi ${t.icon}"></i>` : `<span class="editor-btn-label">${t.label}</span>`;
          if (key === "color") b.innerHTML += '<span class="editor-swatch js-swatch"></span>';
          b.addEventListener("mousedown", (e) => e.preventDefault());       /* keep the text selection */
          b.addEventListener("click", () => this.onTool(key, b));
          this.buttons[key] = b;
          g.append(b);
        });
        if (g.children.length) this.toolbar.append(g);
      });

      /* table tools - only visible while the caret is inside a table */
      this.tableGroup = document.createElement("div");
      this.tableGroup.className = "editor-group editor-table-tools";
      this.tableGroup.hidden = true;
      [["rowAdd", "bi-plus-square", "افزودن ردیف"], ["colAdd", "bi-layout-sidebar-inset", "افزودن ستون"], ["rowDel", "bi-dash-square", "حذف ردیف"], ["colDel", "bi-layout-sidebar", "حذف ستون"], ["tableDel", "bi-trash3", "حذف جدول"]].forEach(([k, ic, title]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "editor-btn";
        b.title = title;
        b.setAttribute("aria-label", title);
        b.innerHTML = `<i class="bi ${ic}"></i>`;
        b.addEventListener("mousedown", (e) => e.preventDefault());
        b.addEventListener("click", () => this.tableAction(k));
        this.tableGroup.append(b);
      });
      if (this.toolbarSpec.includes("table")) this.toolbar.append(this.tableGroup);
    }

    onTool(key, btn) {
      const t = TOOLS[key];
      if (this.isSource && !t.keep) return;
      if (t.pop) { this.togglePop(t.pop, btn, t); return; }
      if (t.cmd) { this.exec(t.cmd); return; }
      switch (t.action) {
        case "inlineCode": this.inlineCode(); break;
        case "dir": this.setDir(t.value); break;
        case "toggleBlock": this.exec("formatBlock", this.currentBlock() === t.value ? "<p>" : `<${t.value}>`); break;
        case "clearFormat": this.exec("removeFormat"); break;
        case "source": this.toggleSource(); break;
        case "fullscreen": this.toggleFullscreen(); break;
        default: break;
      }
    }

    /* ---------- selection ---------- */
    saveRange() {
      const sel = window.getSelection();
      if (sel.rangeCount && this.content.contains(sel.getRangeAt(0).commonAncestorContainer)) this.range = sel.getRangeAt(0).cloneRange();
    }
    restoreRange() {
      this.content.focus({ preventScroll: true });
      if (!this.range) return;
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(this.range);
    }
    selectionNode() {
      const sel = window.getSelection();
      if (!sel.rangeCount) return null;
      const n = sel.getRangeAt(0).startContainer;
      return this.content.contains(n) ? (n.nodeType === 1 ? n : n.parentElement) : null;
    }
    currentBlock() {
      try { return (document.queryCommandValue("formatBlock") || "p").toLowerCase(); } catch { return "p"; }
    }

    exec(cmd, value = null) {
      this.restoreRange();
      document.execCommand("styleWithCSS", false, cmd === "foreColor" || cmd === "hiliteColor");
      document.execCommand(cmd, false, value);
      this.saveRange();
      this.changed();
    }
    insertHTML(html) { this.exec("insertHTML", html); }

    inlineCode() {
      this.restoreRange();
      const sel = window.getSelection();
      const text = sel.toString();
      const inCode = this.selectionNode()?.closest("code");
      if (inCode && !inCode.closest("pre")) { inCode.replaceWith(document.createTextNode(inCode.textContent)); this.changed(); return; }
      this.insertHTML(`<code>${esc(text || "code")}</code>&#8203;`);
    }

    setDir(dir) {
      this.restoreRange();
      const node = this.selectionNode();
      const block = node?.closest("p,h2,h3,h4,li,blockquote,pre,td,th,div:not(.editor-content)");
      if (block && this.content.contains(block)) {
        block.setAttribute("dir", dir);
        block.style.textAlign = "";
        if (!block.getAttribute("style")) block.removeAttribute("style");
      }
      this.changed();
    }

    /* ---------- popovers (link, image, table, colours) ---------- */
    togglePop(kind, btn, tool) {
      if (this.pop && this.pop.dataset.kind === kind + (tool.colorCmd || "")) { this.closePop(); return; }
      this.closePop();
      this.saveRange();
      const pop = document.createElement("div");
      pop.className = "editor-pop";
      pop.dataset.kind = kind + (tool.colorCmd || "");
      pop.setAttribute("role", "dialog");
      pop.setAttribute("aria-label", tool.title);
      this[`pop_${kind}`](pop, tool);
      this.host.append(pop);                         /* on the editor, so a scrolling toolbar can't clip it */
      /* place under the button, kept inside the editor */
      const tb = this.host.getBoundingClientRect(), r = btn.getBoundingClientRect();
      const w = pop.offsetWidth;
      let right = tb.right - r.right;
      right = Math.max(0, Math.min(right, tb.width - w));
      pop.style.insetInlineEnd = "auto";
      pop.style.right = `${right}px`;
      pop.style.top = `${r.bottom - tb.top + 6}px`;
      btn.setAttribute("aria-expanded", "true");
      this.popBtn = btn;
      this.pop = pop;
      pop.querySelector("input:not([type=checkbox]):not([type=file]), button")?.focus();
      this.onDocDown = (e) => { if (!pop.contains(e.target) && e.target !== btn && !btn.contains(e.target)) this.closePop(); };
      document.addEventListener("pointerdown", this.onDocDown);
      pop.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); this.closePop(); this.restoreRange(); } });
    }
    closePop() {
      if (!this.pop) return;
      this.pop.remove();
      this.pop = null;
      this.popBtn?.setAttribute("aria-expanded", "false");
      document.removeEventListener("pointerdown", this.onDocDown);
    }

    pop_link(pop) {
      const a = this.selectionNode()?.closest("a");
      const text = window.getSelection().toString();
      const uid = `lnk${Math.random().toString(36).slice(2, 8)}`;
      pop.innerHTML = `
        <label class="form-label">آدرس پیوند</label>
        <input type="url" class="form-control form-control-sm js-url" dir="ltr" placeholder="https://" value="${esc(a ? a.getAttribute("href") : "")}">
        ${!a && !text ? '<label class="form-label mt-2">متن پیوند</label><input type="text" class="form-control form-control-sm js-text" placeholder="متن نمایشی">' : ""}
        <div class="form-check mt-2 mb-0"><input class="form-check-input js-blank" type="checkbox" id="${uid}" ${a?.target === "_blank" ? "checked" : ""}><label class="form-check-label" for="${uid}">باز شدن در زبانه\u200cی جدید</label></div>
        <div class="editor-pop-actions">
          ${a ? '<button type="button" class="btn btn-sm btn-ghost js-unlink"><i class="bi bi-link-45deg"></i> حذف پیوند</button>' : ""}
          <button type="button" class="btn btn-sm btn-coral js-apply">ثبت</button>
        </div>`;
      const apply = () => {
        const url = pop.querySelector(".js-url").value.trim();
        if (!URL_OK.test(url)) { pop.querySelector(".js-url").classList.add("is-invalid"); return; }
        const blank = pop.querySelector(".js-blank").checked;
        this.closePop();
        if (a) {
          a.setAttribute("href", url);
          if (blank) { a.target = "_blank"; a.rel = "noopener noreferrer"; } else { a.removeAttribute("target"); a.removeAttribute("rel"); }
          this.changed();
          return;
        }
        const label = pop.querySelector(".js-text")?.value.trim();
        const attrs = blank ? ' target="_blank" rel="noopener noreferrer"' : "";
        if (!text) this.insertHTML(`<a href="${esc(url)}"${attrs}>${esc(label || url)}</a>&nbsp;`);
        else {
          this.exec("createLink", url);
          if (blank) this.content.querySelectorAll(`a[href="${CSS.escape(url)}"]:not([target])`).forEach((l) => { l.target = "_blank"; l.rel = "noopener noreferrer"; });
          this.changed();
        }
      };
      pop.querySelector(".js-apply").addEventListener("click", apply);
      pop.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } }));
      pop.querySelector(".js-unlink")?.addEventListener("click", () => { this.closePop(); a.replaceWith(...a.childNodes); this.changed(); });
    }

    pop_image(pop) {
      pop.innerHTML = `
        <label class="form-label">آدرس تصویر</label>
        <input type="url" class="form-control form-control-sm js-src" dir="ltr" placeholder="https://.../image.jpg">
        <label class="form-label mt-2">یا انتخاب از رایانه</label>
        <input type="file" class="form-control form-control-sm js-file" accept="image/png,image/jpeg,image/gif,image/webp">
        <label class="form-label mt-2">متن جایگزین (alt)</label>
        <input type="text" class="form-control form-control-sm js-alt" placeholder="توضیح کوتاه تصویر">
        <div class="editor-pop-actions"><button type="button" class="btn btn-sm btn-coral js-apply">درج تصویر</button></div>`;
      const put = (src) => {
        const alt = pop.querySelector(".js-alt").value.trim();
        this.closePop();
        this.insertHTML(`<img src="${esc(src)}" alt="${esc(alt)}">`);
      };
      pop.querySelector(".js-apply").addEventListener("click", () => {
        const file = pop.querySelector(".js-file").files[0];
        const src = pop.querySelector(".js-src").value.trim();
        if (file) {
          if (file.size > IMAGE_MAX) { notify("حجم تصویر بیشتر از ۲ مگابایت است"); return; }
          /* DEMO: the image is embedded as data. In a real site upload it and use the returned URL. */
          const reader = new FileReader();
          reader.onload = () => put(reader.result);
          reader.readAsDataURL(file);
        } else if (/^https?:\/\//i.test(src)) put(src);
        else pop.querySelector(".js-src").classList.add("is-invalid");
      });
    }

    pop_table(pop) {
      const N = 8;
      pop.innerHTML = `<div class="editor-grid" role="grid" aria-label="اندازه\u200cی جدول"></div><div class="editor-grid-label js-size">جدول را انتخاب کنید</div>`;
      const grid = pop.querySelector(".editor-grid");
      for (let r = 1; r <= N; r += 1) for (let c = 1; c <= N; c += 1) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.dataset.r = r;
        cell.dataset.c = c;
        cell.setAttribute("aria-label", `${fa(r)} ردیف در ${fa(c)} ستون`);
        grid.append(cell);
      }
      const label = pop.querySelector(".js-size");
      const mark = (r, c) => {
        grid.querySelectorAll("button").forEach((b) => b.classList.toggle("is-on", b.dataset.r <= r && b.dataset.c <= c));
        label.textContent = `${fa(r)} × ${fa(c)}`;
      };
      grid.addEventListener("mouseover", (e) => { const b = e.target.closest("button"); if (b) mark(+b.dataset.r, +b.dataset.c); });
      grid.addEventListener("focusin", (e) => { const b = e.target.closest("button"); if (b) mark(+b.dataset.r, +b.dataset.c); });
      grid.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        const rows = +b.dataset.r, cols = +b.dataset.c;
        const head = `<tr>${"<th><br></th>".repeat(cols)}</tr>`;
        const body = Array.from({ length: rows - 1 }, () => `<tr>${"<td><br></td>".repeat(cols)}</tr>`).join("");
        this.closePop();
        this.insertHTML(`<table><thead>${head}</thead><tbody>${body}</tbody></table><p><br></p>`);
      });
    }

    pop_color(pop, tool) {
      const cmd = tool.colorCmd;
      pop.innerHTML = `
        <div class="editor-colors">${COLORS.map((c) => `<button type="button" style="background:${c}" data-color="${c}" aria-label="${c}"></button>`).join("")}</div>
        <div class="editor-pop-actions">
          <button type="button" class="btn btn-sm btn-ghost js-none"><i class="bi bi-slash-circle"></i> بدون رنگ</button>
          <label class="editor-custom" title="رنگ دلخواه"><input type="color" class="js-custom" value="#e26f4e"><span>دلخواه</span></label>
        </div>`;
      const apply = (color) => {
        this.closePop();
        this.exec(cmd, color);
        if (cmd === "foreColor" && this.buttons.color) this.buttons.color.querySelector(".js-swatch").style.background = color;
      };
      pop.querySelectorAll("[data-color]").forEach((b) => b.addEventListener("click", () => apply(b.dataset.color)));
      pop.querySelector(".js-custom").addEventListener("change", (e) => apply(e.target.value));
      pop.querySelector(".js-none").addEventListener("click", () => {
        this.closePop();
        this.restoreRange();
        const prop = cmd === "foreColor" ? "color" : "background-color";
        const range = this.range;
        if (!range) return;
        this.content.querySelectorAll("[style]").forEach((n) => {
          if (range.intersectsNode(n)) { n.style.removeProperty(prop); if (!n.getAttribute("style")) n.removeAttribute("style"); }
        });
        this.content.querySelectorAll("font[color]").forEach((n) => { if (range.intersectsNode(n)) n.removeAttribute("color"); });
        this.changed();
      });
    }

    /* ---------- table editing ---------- */
    tableAction(kind) {
      this.restoreRange();
      const cell = this.selectionNode()?.closest("td,th");
      if (!cell) return;
      const row = cell.parentElement, table = cell.closest("table");
      const index = [...row.children].indexOf(cell);
      if (kind === "rowAdd") {
        const tr = document.createElement("tr");
        [...row.children].forEach(() => { const td = document.createElement("td"); td.innerHTML = "<br>"; tr.append(td); });
        (row.closest("thead") ? table.tBodies[0] || table.createTBody() : row.parentElement).insertBefore(tr, row.closest("thead") ? (table.tBodies[0]?.firstChild || null) : row.nextSibling);
      }
      if (kind === "colAdd") table.querySelectorAll("tr").forEach((tr) => {
        const ref = tr.children[index];
        const c = document.createElement(tr.parentElement.tagName === "THEAD" ? "th" : "td");
        c.innerHTML = "<br>";
        ref ? ref.after(c) : tr.append(c);
      });
      if (kind === "rowDel") { row.remove(); if (!table.querySelector("tr")) table.remove(); }
      if (kind === "colDel") { table.querySelectorAll("tr").forEach((tr) => tr.children[index]?.remove()); if (!table.querySelector("td,th")) table.remove(); }
      if (kind === "tableDel") table.remove();
      this.changed();
    }

    /* ---------- HTML view / full screen ---------- */
    toggleSource() {
      this.isSource = !this.isSource;
      if (this.isSource) {
        this.sourceBox.value = pretty(sanitize(this.content.innerHTML));
        this.sourceBox.style.minHeight = `${this.content.offsetHeight}px`;
      } else {
        this.content.innerHTML = sanitize(this.sourceBox.value) || "<p><br></p>";
      }
      this.content.hidden = this.isSource;
      this.sourceBox.hidden = !this.isSource;
      this.host.classList.toggle("is-source", this.isSource);
      this.buttons.source?.setAttribute("aria-pressed", String(this.isSource));
      (this.isSource ? this.sourceBox : this.content).focus();
      this.changed();
    }
    toggleFullscreen(force) {
      const on = force ?? !this.host.classList.contains("is-fullscreen");
      this.host.classList.toggle("is-fullscreen", on);
      document.documentElement.classList.toggle("editor-lock", on);
      const b = this.buttons.fullscreen;
      if (b) {
        b.setAttribute("aria-pressed", String(on));
        b.querySelector("i").className = `bi ${on ? "bi-fullscreen-exit" : "bi-arrows-fullscreen"}`;
        b.title = on ? "خروج از تمام صفحه (Esc)" : "تمام صفحه";
      }
      this.content.focus();
    }

    /* ---------- events ---------- */
    bindEvents() {
      const c = this.content;
      c.addEventListener("input", () => this.changed());
      c.addEventListener("keyup", () => { this.saveRange(); this.refresh(); });
      c.addEventListener("mouseup", () => { this.saveRange(); this.refresh(); });
      c.addEventListener("focus", () => this.host.classList.add("is-focused"));
      c.addEventListener("blur", () => { this.saveRange(); this.host.classList.remove("is-focused"); });
      document.addEventListener("selectionchange", () => {
        if (document.activeElement === c) { this.saveRange(); this.refresh(); }
      });
      this.sourceBox.addEventListener("input", () => this.changed());

      /* paste: keep only safe HTML (or plain text) */
      c.addEventListener("paste", (e) => {
        e.preventDefault();
        const html = e.clipboardData.getData("text/html");
        const text = e.clipboardData.getData("text/plain");
        if (html) document.execCommand("insertHTML", false, sanitize(html));
        else document.execCommand("insertText", false, text);
      });
      /* dropping files/images is disabled - use the image button */
      c.addEventListener("drop", (e) => { if (e.dataTransfer?.files?.length) e.preventDefault(); });

      /* links inside the editor: Ctrl/Cmd + click opens them */
      c.addEventListener("click", (e) => {
        const a = e.target.closest("a");
        if (a && (e.ctrlKey || e.metaKey)) window.open(a.href, "_blank", "noopener");
      });

      c.addEventListener("keydown", (e) => this.onKey(e));
      this.host.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.host.classList.contains("is-fullscreen") && !this.pop) this.toggleFullscreen(false);
      });
    }

    onKey(e) {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "k" && this.buttons.link) { e.preventDefault(); this.togglePop("link", this.buttons.link, TOOLS.link); return; }
      if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); this.save(true); return; }

      const node = this.selectionNode();
      if (e.key === "Tab") {
        const cell = node?.closest("td,th");
        if (cell) {                                         /* move between table cells */
          e.preventDefault();
          const cells = [...cell.closest("table").querySelectorAll("td,th")];
          const next = cells[cells.indexOf(cell) + (e.shiftKey ? -1 : 1)];
          if (next) { const r = document.createRange(); r.selectNodeContents(next); r.collapse(false); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
          else if (!e.shiftKey) { this.tableAction("rowAdd"); }
          return;
        }
        if (node?.closest("li")) { e.preventDefault(); this.exec(e.shiftKey ? "outdent" : "indent"); return; }
      }

      /* markdown-style shortcuts: marker typed at the start of an empty block, then Space */
      if (e.key === " " && node) {
        const block = node.closest("p,div:not(.editor-content)");
        if (!block || !this.content.contains(block) || block.closest("li,pre,td,th")) return;
        const marker = block.textContent;
        const map = { "#": ["formatBlock", "<h2>"], "##": ["formatBlock", "<h3>"], "###": ["formatBlock", "<h4>"], "-": ["insertUnorderedList"], "*": ["insertUnorderedList"],
          "1.": ["insertOrderedList"], "۱.": ["insertOrderedList"], ">": ["formatBlock", "<blockquote>"], "```": ["formatBlock", "<pre>"] };
        if (!map[marker]) return;
        e.preventDefault();
        block.innerHTML = "<br>";
        const r = document.createRange();
        r.setStart(block, 0);
        r.collapse(true);
        const s = window.getSelection();
        s.removeAllRanges();
        s.addRange(r);
        this.range = r.cloneRange();
        this.exec(...map[marker]);
      }
    }

    /* ---------- state ---------- */
    refresh() {
      if (this.isSource) return;
      Object.entries(this.buttons).forEach(([key, b]) => {
        const t = TOOLS[key];
        if (!t.state) return;
        let on = false;
        try { on = document.queryCommandState(t.cmd); } catch { /* not supported */ }
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      if (this.blockSelect) {
        const v = this.currentBlock();
        this.blockSelect.value = BLOCKS.some(([b]) => b === v) ? v : "p";
      }
      const inTable = !!this.selectionNode()?.closest("td,th");
      this.tableGroup.hidden = !inTable;
      if (this.buttons.quote) {
        const q = this.currentBlock() === "blockquote";
        this.buttons.quote.classList.toggle("is-active", q);
      }
      const a = this.selectionNode()?.closest("a");
      this.buttons.link?.classList.toggle("is-active", !!a);
    }

    changed() {
      const empty = !this.content.textContent.trim() && !this.content.querySelector("img,table,hr");
      this.content.classList.toggle("is-empty", empty);
      const text = this.getText();
      const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
      const minutes = Math.max(1, Math.round(words / 200));
      this.status.querySelector(".js-count").textContent = `${fa(words)} کلمه | ${fa(text.replace(/\s/g, "").length)} نویسه، حدود ${fa(minutes)} دقیقه مطالعه`;
      if (this.field) this.field.value = this.getHTML();
      clearTimeout(this.saveTimer);
      if (this.autosaveKey) this.saveTimer = setTimeout(() => this.save(), 800);
      this.refresh();
      this.host.dispatchEvent(new CustomEvent("editor:change", { bubbles: true, detail: { html: this.getHTML(), text, words } }));
    }

    save(manual) {
      if (!this.autosaveKey) { if (manual) notify("ذخیره\u200cی خودکار برای این ویرایشگر فعال نیست"); return; }
      try { localStorage.setItem(`clay-editor:${this.autosaveKey}`, this.getHTML()); } catch { return; }
      const t = new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
      this.status.querySelector(".js-saved").innerHTML = `<i class="bi bi-cloud-check"></i> پیش\u200cنویس ذخیره شد | ${t}`;
      if (manual) notify("پیش\u200cنویس ذخیره شد");
    }

    /* ---------- public API ---------- */
    getHTML() {
      const html = sanitize(this.isSource ? this.sourceBox.value : this.content.innerHTML).replace(/\u200b/g, "");
      return html === "<p><br></p>" ? "" : html;
    }
    getText() { return (this.isSource ? sanitize(this.sourceBox.value).replace(/<[^>]+>/g, " ") : this.content.innerText).replace(/\u200b/g, "").trim(); }
    setHTML(html) { this.content.innerHTML = sanitize(html) || "<p><br></p>"; if (this.isSource) this.sourceBox.value = pretty(this.getHTML()); this.changed(); }
    clear() { this.setHTML(""); if (this.autosaveKey) { try { localStorage.removeItem(`clay-editor:${this.autosaveKey}`); } catch { /* ignore */ } } this.status.querySelector(".js-saved").textContent = ""; }
    focus() { this.content.focus(); }
    setReadOnly(on) {
      this.content.contentEditable = String(!on);
      this.host.classList.toggle("is-readonly", on);
      this.toolbar.querySelectorAll("button, select").forEach((b) => { b.disabled = on; });
    }
  }

  window.ClayEditor = {
    attach: (host, options) => host.editor || new Editor(host, options),
    sanitize,
  };
  document.querySelectorAll("[data-editor]").forEach((host) => window.ClayEditor.attach(host));
})();
