/* =========================================================
   auth.js - login / register / forgot-password pages
   ---------------------------------------------------------
   Every part looks for its own markup, so one file serves all
   three pages:
     .js-pass-toggle   show / hide the password in the same .field
     .js-pass-meter    strength meter      (data-for="#inputId")
     .js-pass-rules    rule checklist      (data-for="#inputId")
     [data-match]      "repeat password" must equal another input
     .js-auth-form     validate + demo submit (loading button, message, redirect)
     .js-otp           6-box one-time code (auto-advance, paste, Persian digits)
     .js-forgot        the 3-step forgot-password flow
     .js-back          "previous page" button (404 page)

   Demo only: nothing is sent to a server. Look for "DEMO" below
   and replace those parts with your real requests (fetch / form post).
   ========================================================= */
(function () {
  "use strict";

  const { notify, fa } = window.App;
  const FAKE_DELAY = 1200;                         /* DEMO: pretend the server takes 1.2s */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* Persian / Arabic digits -> Latin, so "۱۲۳" is accepted as a code */
  const toLatin = (str) => str.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));

  /* ---------- Loading state for a submit button ---------- */
  function setLoading(btn, on) {
    if (on) {
      btn.dataset.label = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> لطفاً صبر کنید...';
    } else {
      btn.disabled = false;
      btn.innerHTML = btn.dataset.label;
    }
  }

  /* ---------- Show / hide password ---------- */
  document.querySelectorAll(".js-pass-toggle").forEach((btn) => {
    const input = btn.closest(".field").querySelector("input");
    btn.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-pressed", String(show));
      btn.setAttribute("aria-label", show ? "پنهان کردن رمز" : "نمایش رمز");
      btn.querySelector("i").className = show ? "bi bi-eye-slash" : "bi bi-eye";
    });
  });

  /* ---------- Password strength ----------
     Rules are listed once here; the checklist <li>s use the same keys in data-rule. */
  const RULES = {
    length: (v) => v.length >= 8,
    number: (v) => /\d/.test(v),
    case:   (v) => /[a-z]/.test(v) && /[A-Z]/.test(v),
    symbol: (v) => /[^A-Za-z0-9]/.test(v),
  };
  const LEVELS = ["", "ضعیف", "متوسط", "خوب", "قوی"];

  function strength(v) {
    if (!v) return 0;
    const passed = Object.values(RULES).filter((test) => test(v)).length;
    return Math.max(1, passed);                    /* 1 ... 4 */
  }

  function bindStrength(input) {
    const meter = document.querySelector(`.js-pass-meter[data-for="#${input.id}"]`);
    const rules = document.querySelector(`.js-pass-rules[data-for="#${input.id}"]`);
    if (!meter && !rules) return;
    const update = () => {
      const v = input.value;
      const level = strength(v);
      if (meter) {
        meter.dataset.level = level;
        meter.querySelector(".pass-meter-label").textContent = LEVELS[level];
      }
      rules?.querySelectorAll("[data-rule]").forEach((li) => {
        const ok = RULES[li.dataset.rule](v);
        li.classList.toggle("is-ok", ok);
        li.querySelector("i").className = ok ? "bi bi-check-circle-fill" : "bi bi-circle";
      });
      /* treat a weak password as invalid (change "< 3" to allow weaker ones) */
      input.setCustomValidity(v && level < 3 ? "weak" : "");
    };
    input.addEventListener("input", update);
    update();
  }
  document.querySelectorAll(".js-pass-meter, .js-pass-rules").forEach((el) => {
    const input = document.querySelector(el.dataset.for);
    if (input && !input.dataset.strengthBound) { input.dataset.strengthBound = "1"; bindStrength(input); }
  });

  /* ---------- Repeat password ---------- */
  document.querySelectorAll("[data-match]").forEach((input) => {
    const other = document.querySelector(input.dataset.match);
    const check = () => input.setCustomValidity(input.value && input.value !== other.value ? "mismatch" : "");
    input.addEventListener("input", check);
    other.addEventListener("input", check);
  });

  /* ---------- Login / register forms ----------
     data-success  : message shown after a successful (demo) submit
     data-redirect : page to open afterwards (optional) */
  document.querySelectorAll(".js-auth-form").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        form.querySelector(":invalid")?.focus();
        return;
      }
      const btn = form.querySelector('[type="submit"]');
      setLoading(btn, true);
      await wait(FAKE_DELAY);                      /* DEMO: replace with fetch(form.action, { method: "POST", body: new FormData(form) }) */
      setLoading(btn, false);
      notify(form.dataset.success || "انجام شد");
      if (form.dataset.redirect) setTimeout(() => { window.location.href = form.dataset.redirect; }, 900);
    });
  });

  /* ---------- "Previous page" (404) - falls back to the dashboard ---------- */
  document.querySelectorAll(".js-back").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (history.length > 1 && document.referrer) history.back();
      else window.location.href = btn.getAttribute("href") || "index.html";
    });
  });

  /* Social buttons are placeholders */
  document.querySelectorAll(".js-social").forEach((btn) => {
    btn.addEventListener("click", () => notify(`ورود با ${btn.dataset.provider} در نسخه\u200cی نمونه فعال نیست`));
  });

  /* ---------- One-time code boxes ---------- */
  function bindOtp(box) {
    const inputs = [...box.querySelectorAll("input")];
    const value = () => inputs.map((i) => i.value).join("");

    inputs.forEach((input, i) => {
      input.addEventListener("input", () => {
        const digits = toLatin(input.value).replace(/\D/g, "");
        input.value = digits.slice(-1);
        box.classList.remove("is-invalid");
        if (digits && i < inputs.length - 1) inputs[i + 1].focus();
        if (value().length === inputs.length) box.dispatchEvent(new CustomEvent("otp:complete", { detail: value() }));
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !input.value && i > 0) inputs[i - 1].focus();
        if (e.key === "ArrowLeft" && i < inputs.length - 1) { e.preventDefault(); inputs[i + 1].focus(); }
        if (e.key === "ArrowRight" && i > 0) { e.preventDefault(); inputs[i - 1].focus(); }
      });
      input.addEventListener("paste", (e) => {     /* paste "123456" into any box */
        e.preventDefault();
        const digits = toLatin(e.clipboardData.getData("text")).replace(/\D/g, "").slice(0, inputs.length);
        digits.split("").forEach((d, k) => { inputs[k].value = d; });
        inputs[Math.min(digits.length, inputs.length - 1)].focus();
        if (digits.length === inputs.length) box.dispatchEvent(new CustomEvent("otp:complete", { detail: digits }));
      });
      input.addEventListener("focus", () => input.select());
    });

    return {
      value,
      clear() { inputs.forEach((i) => { i.value = ""; }); inputs[0].focus(); },
      focus() { inputs[0].focus(); },
      invalid() { box.classList.remove("is-invalid"); void box.offsetWidth; box.classList.add("is-invalid"); },
    };
  }

  /* ---------- Forgot-password flow ----------
     Steps are static blocks in the HTML: .auth-step[data-step="1..4"].
     This only switches which one is visible. */
  const flow = document.querySelector(".js-forgot");
  if (flow) {
    const steps = [...flow.querySelectorAll(".auth-step")];
    const dots = [...flow.querySelectorAll(".auth-steps li")];
    const emailForm = flow.querySelector("#forgotEmailForm");
    const codeForm = flow.querySelector("#forgotCodeForm");
    const passForm = flow.querySelector("#forgotPassForm");
    const sentTo = flow.querySelector(".js-sent-to");
    const resendBtn = flow.querySelector(".js-resend");
    const timerEl = flow.querySelector(".js-timer");
    const otp = bindOtp(flow.querySelector(".js-otp"));
    const RESEND_SECONDS = 60;
    const DEMO_CODE = "123456";                    /* DEMO: the server checks the real code */
    let timer = null;

    function go(n) {
      steps.forEach((s) => { s.hidden = Number(s.dataset.step) !== n; });
      dots.forEach((d, i) => {
        d.classList.toggle("is-done", i < n - 1);
        d.classList.toggle("is-current", i === n - 1);
      });
      flow.querySelector(".auth-steps")?.toggleAttribute("hidden", n > dots.length);
      const first = steps[n - 1].querySelector("input, .btn");
      first?.focus();
    }

    function startTimer() {
      let left = RESEND_SECONDS;
      clearInterval(timer);
      resendBtn.disabled = true;
      const tick = () => {
        const m = Math.floor(left / 60), s = String(left % 60).padStart(2, "0");
        timerEl.textContent = `${fa(m)}:${s.replace(/\d/g, (d) => fa(d))}`;
        if (left-- <= 0) { clearInterval(timer); resendBtn.disabled = false; timerEl.textContent = ""; }
      };
      tick();
      timer = setInterval(tick, 1000);
    }

    async function submitStep(form, next) {
      if (!form.checkValidity()) { form.classList.add("was-validated"); form.querySelector(":invalid")?.focus(); return false; }
      const btn = form.querySelector('[type="submit"]');
      setLoading(btn, true);
      await wait(FAKE_DELAY);                      /* DEMO: send the request here */
      setLoading(btn, false);
      next();
      return true;
    }

    /* step 1 -> send the code */
    emailForm.addEventListener("submit", (e) => {
      e.preventDefault();
      submitStep(emailForm, () => {
        sentTo.textContent = emailForm.querySelector("input").value;
        go(2); otp.clear(); startTimer();
        notify(`کد تأیید ارسال شد (نمونه: ${fa(DEMO_CODE).replace(/٬/g, "")})`);
      });
    });

    /* step 2 -> check the code */
    async function checkCode() {
      if (otp.value().length < 6) { otp.invalid(); return; }
      const btn = codeForm.querySelector('[type="submit"]');
      setLoading(btn, true);
      await wait(FAKE_DELAY);
      setLoading(btn, false);
      if (otp.value() !== DEMO_CODE) { otp.invalid(); notify("کد واردشده درست نیست"); return; }
      clearInterval(timer);
      go(3);
    }
    codeForm.addEventListener("submit", (e) => { e.preventDefault(); checkCode(); });
    flow.querySelector(".js-otp").addEventListener("otp:complete", checkCode);

    resendBtn.addEventListener("click", () => { otp.clear(); startTimer(); notify("کد جدید ارسال شد"); });
    flow.querySelector(".js-edit-email").addEventListener("click", () => { clearInterval(timer); go(1); });

    /* step 3 -> save the new password */
    passForm.addEventListener("submit", (e) => { e.preventDefault(); submitStep(passForm, () => go(4)); });

    go(1);
  }
})();
