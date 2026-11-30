# قالب داشبورد شنل - نسخه ی Tailwind CSS

قالب داشبورد مدیریتی **فارسی و راست چین** با ظاهر نرم و «خمیری» (Claymorphism)، تم روشن و تیره و مجموعه ای از کامپوننت های آماده.
این نسخه با **Tailwind CSS 4** و **Preline UI** (برای منوها، مودال ها، تب ها، آکاردئون ها و تول تیپ ها) ساخته شده است. ظاهر، صفحه ها و رفتارها دقیقاً همان نسخه ی بوت استرپ هستند.

**نسخه ی ۱٫۰٫۰** | ۴۴ صفحه، بدون نیاز به اینترنت، فایل CSS ساخته شده همراه پروژه است، پس برای دیدن قالب به هیچ ابزاری نیاز ندارید، تغییرات: [`CHANGELOG.md`](CHANGELOG.md)، مجوز: [`LICENSE`](LICENSE)

---

## فهرست
- [شروع سریع](#شروع-سریع)
- [ساخت CSS (Build)](#ساخت-css-build)
- [ساختار پوشه ها](#ساختار-پوشهها)
- [ساختار هر صفحه](#ساختار-هر-صفحه)
- [افزودن صفحه ی جدید](#افزودن-صفحهی-جدید)
- [Tailwind در این قالب](#tailwind-در-این-قالب)
- [تغییر رنگ ها و تم](#تغییر-رنگها-و-تم)
- [کامپوننت های تعاملی (Preline)](#کامپوننتهای-تعاملی-preline)
- [جاوااسکریپت](#جاوااسکریپت)
- [نمودارها، فرم ها و جدول ها](#نمودارها-فرمها-و-جدولها)
- [صفحه های کاربران و برنامه](#صفحههای-کاربران-و-برنامه)
- [کامپوننت ها](#کامپوننتها)
- [صفحه های احراز هویت](#صفحههای-احراز-هویت)
- [کتابخانه ها و مجوز](#کتابخانهها-و-مجوز)

---

## شروع سریع

- برای دیدن قالب کافی است `index.html` را در مرورگر باز کنید؛ `assets/css/app.css` از قبل ساخته شده است.
- همه ی صفحه ها **HTML ساده و مستقل** هستند: هر فایل، صفحه ی کامل خودش را دارد (head، سایدبار، هدر، محتوا و اسکریپت ها) و مستقیم ویرایش می شود.
- اگر **کلاس Tailwind جدیدی** در HTML می نویسید یا فایل های `src/css` را تغییر می دهید، CSS را دوباره بسازید (بخش بعد).
- جاهایی که باید به سرور یا API خودتان وصل شوند، در فایل های JS با کلمه ی `DEMO` علامت خورده اند.

---

## ساخت CSS (Build)

Tailwind فقط کلاس هایی را در خروجی می گذارد که در فایل های HTML و JS پیدا کند. برای همین بعد از هر تغییر در کلاس ها، CSS را دوباره بسازید.

**با Node.js (پیشنهادی):**
```bash
npm install          # فقط بار اول
npm run dev          # هنگام کار: با هر ذخیره دوباره می سازد
npm run build        # نسخه ی نهایی و فشرده
```

**بدون Node.js:** فایل اجرایی مستقل Tailwind را از [صفحه ی انتشار رسمی](https://github.com/tailwindlabs/tailwindcss/releases) (نسخه ی ۴، مناسب سیستم عامل خودتان) بگیرید و در پوشه ی پروژه اجرا کنید:
```bash
./tailwindcss -i src/css/app.css -o assets/css/app.css --minify
./tailwindcss -i src/css/app.css -o assets/css/app.css --watch    # هنگام کار
```

ورودی: `src/css/app.css` - خروجی: `assets/css/app.css` (همه ی صفحه ها همین یک فایل را بارگذاری می کنند).
**`assets/css/app.css` را مستقیم ویرایش نکنید**؛ با ساخت بعدی بازنویسی می شود.

---

## ساختار پوشه ها

```
tailwind/
|-- index.html ... avatars.html     ۴۴ صفحه (همان صفحه های نسخه ی بوت استرپ)
|-- package.json                  دستورهای ساخت CSS
|-- README.md | CHANGELOG.md | LICENSE | THIRD-PARTY-NOTICES.md
|-- src/css/                      <- CSS را این جا ویرایش کنید
|   |-- app.css                   ورودی Tailwind: تم، نقطه های شکست، ترتیب لایه ها
|   |-- preline-variants.css      واریانت های Preline (hs-dropdown-open:، hs-overlay-open: ...)
|   |-- base.css                  پیش فرض های متن (تیترها، پاراگراف، جدول...) روی preflight تیلویند
|   |-- ui.css                    کامپوننت های پایه: دکمه، فرم، کارت، جدول، منو، مودال، پنل کناری، تب، آکاردئون، توست...
|   |-- style.css                 متغیرهای رنگ، چیدمان، سایدبار، هدر، داشبورد، تم تیره
|   |-- components.css            ظاهر خمیری کامپوننت ها (مثل نسخه ی بوت استرپ)
|   |-- apps.css                  صفحه های برنامه: فاکتور، محصولات، گزارش، تنظیمات، صندوق پیام، تقویم...
|   `-- auth.css                  ورود، ثبت نام، فراموشی رمز و ۴۰۴
`-- assets/
    |-- css/app.css               خروجی ساخته شده (ویرایش نکنید)
    |-- js/                       theme.js | app.js | datepicker.js | editor.js | datatable.js | اسکریپت هر صفحه
    |-- img/                      تصاویر، آواتارها، favicon
    `-- vendor/                   preline | bootstrap-icons | chartjs | vazirmatn (همه آفلاین)
```

---

## ساختار هر صفحه

```html
<head> ... app.css ... </head>
<div class="app-shell">
  <aside class="sidebar hs-overlay hidden lg:flex [--auto-close:992]" id="sidebar"> ... </aside>   <- سایدبار
  <main class="main">
    <header class="topbar"> ... </header>              <- هدر: جستجو، تم، اعلان ها، پروفایل
    <section class="page-intro"> ... </section>        <- نوار معرفی صفحه
    ...محتوای صفحه...
  </main>
</div>
<script src="assets/vendor/preline/preline.js"></script>   <- رفتار کامپوننت ها
<script src="assets/js/app.js"></script>                   <- رفتار مشترک + App
<script src="assets/js/..."></script>                        <- اسکریپت مخصوص صفحه
```

سایدبار و هدر در همه ی صفحه ها تکرار شده اند (HTML ثابت، بدون ساخت با جاوااسکریپت). برای تغییر منو از «جستجو و جایگزینی در همه ی فایل ها» در ویرایشگر کد استفاده کنید (مثلاً `Ctrl+Shift+H` در VS Code).

**سایدبار:** در دسکتاپ (از ۹۹۲ پیکسل) یک ستون ثابت است و در موبایل و تبلت یک پنل کناری (Preline overlay) که دکمه ی منوی هدر بازش می کند.

**زیرمنوها** با collapse پریلاین کار می کنند:
```html
<button type="button" class="side-link side-toggle hs-collapse-toggle open" data-hs-collapse="#navUiBasic" aria-expanded="true" aria-controls="navUiBasic">...</button>
<div id="navUiBasic" class="hs-collapse open">
  <div class="side-sub">
    <a href="badges.html" class="side-sublink active" aria-current="page">...</a>
  </div>
</div>
```
- **حالت فعال:** لینک همان صفحه کلاس `active` و `aria-current="page"` دارد.
- **باز بودن زیرمنو در شروع:** کلاس `open` روی دکمه و بخش، و `aria-expanded="true"`. زیرمنوی بسته: بخش کلاس `hidden` دارد و دکمه `open` ندارد.

**منوی سایدبار (به همین ترتیب):** داشبورد، کاربران، سفارش ها، محصولات، گزارش ها، رابط کاربری پایه، فرم ها، جدول ها، صفحه های نمونه، نمودارها، اپلیکیشن ها، تنظیمات.

---

## افزودن صفحه ی جدید

1. `blank.html` را کپی کنید و نامش را عوض کنید.
2. `<title>`، `meta description`، عنوان هدر (`page-title`) و متن نوار معرفی را عوض کنید.
3. محتوا را داخل `<main>` بنویسید - با کلاس های Tailwind و کامپوننت های قالب.
4. لینک صفحه را به سایدبار **همه ی صفحه ها** اضافه کنید و در خود صفحه به آن `active` و `aria-current="page"` بدهید.
5. CSS را دوباره بسازید (`npm run build`) تا کلاس های تازه ی Tailwind در خروجی بیایند.

آیکون ها: [icons.getbootstrap.com](https://icons.getbootstrap.com) (`<i class="bi bi-...">`).

---

## Tailwind در این قالب

**چیدمان با کلاس های Tailwind:** فاصله ها، گرید، فلکس، نمایش/پنهان در اندازه های مختلف، متن و موقعیت با کلاس های خود Tailwind نوشته شده اند:

```html
<div class="grid grid-cols-12 gap-4 xl:gap-6">
  <div class="col-span-12 md:col-span-6 xl:col-span-3"> ... </div>
</div>
<div class="flex items-center justify-between gap-2 mb-4"> ... </div>
<span class="hidden md:inline">...</span>
```

**نقطه های شکست** با چیدمان قالب هماهنگ اند (در `src/css/app.css`):

| پیشوند | از عرض |
|--------|--------|
| `sm:` | ۵۷۶px |
| `md:` | ۷۶۸px |
| `lg:` | ۹۹۲px |
| `xl:` | ۱۲۰۰px |
| `2xl:` | ۱۴۰۰px |

**راست چین:** از کلاس های منطقی استفاده کنید: `ms-*` / `me-*` (فاصله ی شروع/پایان)، `ps-*` / `pe-*`، `start-*` / `end-*`، `text-start` / `text-end`. در صفحه ی راست چین «شروع» یعنی سمت راست.

**کامپوننت های قالب** (دکمه، کارت، فرم، جدول، منو ...) کلاس های آماده اند که در لایه ی `components` تعریف شده اند؛ هر کلاس Tailwind روی آن ها اولویت دارد، پس می توانید هر جزئی را با یک کلاس عوض کنید:

```html
<button class="btn btn-coral">ذخیره</button>
<button class="btn btn-coral w-full mt-6">ذخیره</button>     <!-- تمام عرض با فاصله از بالا -->
<div class="card card-clay"> <div class="card-body"> ... </div> </div>
```

**کلاس های رنگ تم** (در تم تیره خودکار عوض می شوند): `bg-panel`، `bg-raised`، `bg-hover`، `text-ink`، `text-soft`، `border-line`، `text-green-dk`، `text-coral-dk`، `text-positive`، `text-danger`، `shadow-clay`، `shadow-soft`، `rounded-clay-lg` و ... (فهرست کامل در `@theme inline` داخل `app.css`).

**تم تیره در کلاس ها:** پیشوند `dark:` با تم قالب کار می کند (`<html data-theme="dark">`)، مثلاً `bg-white dark:bg-black`.

---

## تغییر رنگ ها و تم

همه ی رنگ ها **متغیر CSS** هستند و در بالای `src/css/style.css` (بخش `:root`) تعریف شده اند:

| متغیر | کاربرد |
|-------|--------|
| `--c-page`, `--c-shell` | پس زمینه ی صفحه |
| `--c-panel` | کارت ها و پنل ها |
| `--c-raised`, `--c-hover` | دکمه ها، منوها، حالت هاور |
| `--c-track`, `--c-line` | شیارها و خطوط جداکننده |
| `--c-text`, `--c-text-soft` | متن اصلی و کم رنگ |
| `--c-green`, `--c-coral` | رنگ های اصلی برند |
| `--r-*`, `--sh-*` | گردی گوشه ها و سایه ها |

همین متغیرها زیر `[data-theme="dark"]` در انتهای `style.css` برای تم تیره دوباره مقدار می گیرند. کلاس های رنگی Tailwind قالب (`bg-panel` ...) هم از همین متغیرها می آیند.

**رنگ های معنایی (tone):** کلاس های `tone-primary`، `tone-secondary`، `tone-success`، `tone-danger`، `tone-warning`، `tone-info`، `tone-dark` روی هر کامپوننتی رنگ آن را تعیین می کنند.

**دکمه ی تم:** هر عنصری با `data-theme-toggle` تم را عوض می کند؛ انتخاب در `localStorage` ذخیره می شود و رویداد `themechange` روی `document` اجرا می شود.

---

## کامپوننت های تعاملی (Preline)

[Preline UI](https://preline.co) همه ی کامپوننت ها را **خودکار** راه اندازی می کند؛ کافی است ساختار HTML درست باشد. در `assets/vendor/preline/preline.js` فقط افزونه هایی که قالب لازم دارد هست (آکاردئون، collapse، منوی کشویی، overlay، تب، تول تیپ).

**گزینه ها با کلاس CSS:** Preline تنظیمات را از کلاس هایی مثل `[--placement:bottom-left]` می خواند (این ها کلاس های واقعی Tailwind هستند که یک متغیر CSS می سازند).

### منوی کشویی
```html
<div class="hs-dropdown relative [--placement:bottom-right] [--offset:8]">
  <button type="button" class="hs-dropdown-toggle btn btn-clay dropdown-toggle" aria-haspopup="menu" aria-expanded="false">منو</button>
  <ul class="hs-dropdown-menu dropdown-menu menu-clay hidden">
    <li><a class="dropdown-item" href="#">گزینه</a></li>
  </ul>
</div>
```
- جهت در صفحه ی راست چین: `bottom-left` = هم تراز با لبه ی راست دکمه (پیش فرض)، `bottom-right` = هم تراز با لبه ی چپ؛ `top-left`، `top-right`، `bottom`، `top`، `right-start`، `left-start`.
- `[--auto-close:inside]`: کلیک داخل منو آن را نمی بندد (فرم و فیلتر داخل منو).
- رویدادها روی `.hs-dropdown`: `open.hs.dropdown` و `close.hs.dropdown` | از JS: `HSDropdown.open(el)` و `HSDropdown.close(el)`.

### مودال
```html
<button type="button" class="btn btn-coral" data-hs-overlay="#myModal" aria-haspopup="dialog" aria-expanded="false" aria-controls="myModal">باز کردن</button>

<div id="myModal" class="modal modal-clay hs-overlay hidden" role="dialog" tabindex="-1" aria-labelledby="myModalTitle">
  <div class="modal-dialog modal-dialog-centered hs-overlay-animation-target">
    <div class="modal-content">
      <div class="modal-header"><h3 class="modal-title" id="myModalTitle">عنوان</h3>
        <button type="button" class="btn-close" aria-label="بستن" data-hs-overlay="#myModal"></button></div>
      <div class="modal-body">...</div>
      <div class="modal-footer"><button type="button" class="btn btn-ghost" data-hs-overlay="#myModal">انصراف</button></div>
    </div>
  </div>
</div>
```
- بستن: دکمه ای با همان `data-hs-overlay`، کلید Esc یا کلیک روی پس زمینه.
- پس زمینه ی ثابت (کلیک بیرون نمی بندد): `[--overlay-backdrop:static]` | بدون پس زمینه: `[--overlay-backdrop:false]` | بدون Esc: `data-hs-overlay-keyboard="false"`.
- اندازه و چیدمان: `modal-sm`، `modal-lg`، `modal-xl`، `modal-fullscreen`، `modal-dialog-centered`، `modal-dialog-scrollable`.
- از JS: `HSOverlay.open("#myModal")` و `HSOverlay.close("#myModal")` | رویدادها روی مودال: `open.hs.overlay` و `close.hs.overlay`.

### پنل کناری (Offcanvas)
همان ساختار مودال با کلاس `offcanvas` و یک جهت: `offcanvas-start` (از راست)، `offcanvas-end` (از چپ)، `offcanvas-top`، `offcanvas-bottom`:
```html
<div id="cart" class="offcanvas offcanvas-end offcanvas-clay hs-overlay hidden" tabindex="-1">
  <div class="offcanvas-header"> ... <button class="btn-close" data-hs-overlay="#cart"></button></div>
  <div class="offcanvas-body"> ... </div>
</div>
```
اسکرول صفحه ی پشت پنل: `[--body-scroll:true]` | واکنش گرا (در دسکتاپ محتوای عادی): `offcanvas-lg offcanvas-start hs-overlay hidden lg:flex [--auto-close:992]`.

### Collapse
```html
<button type="button" class="btn btn-clay hs-collapse-toggle" data-hs-collapse="#more" aria-expanded="false" aria-controls="more">بیشتر</button>
<div id="more" class="hs-collapse hidden"> ... </div>
```
باز در شروع: کلاس `open` روی دکمه و بخش و حذف `hidden`. یک دکمه برای چند بخش: `class="js-collapse-all" data-collapse-all=".multi-collapse"` (در `app.js`). از JS: `App.collapse(panel, true|false)`.

### آکاردئون
```html
<div class="accordion acc-clay hs-accordion-group">      <!-- همیشه چندتا باز: data-hs-accordion-always-open -->
  <div class="accordion-item hs-accordion active">
    <h3 class="accordion-header">
      <button type="button" class="accordion-button hs-accordion-toggle" aria-expanded="true" aria-controls="a1">عنوان</button>
    </h3>
    <div id="a1" class="accordion-collapse hs-accordion-content"><div class="accordion-body">...</div></div>
  </div>
  <div class="accordion-item hs-accordion"> ... <div class="accordion-collapse hs-accordion-content hidden">...</div></div>
</div>
```
مورد باز در شروع: کلاس `active` روی `.hs-accordion` و بدون `hidden`. از JS: `HSAccordion.show(item)` و `HSAccordion.hide(item)`.

### تب ها
```html
<ul class="nav nav-tabs tabs-clay" role="tablist">
  <li><button type="button" class="nav-link active" data-hs-tab="#t1" aria-controls="t1" role="tab">اول</button></li>
  <li><button type="button" class="nav-link" data-hs-tab="#t2" aria-controls="t2" role="tab">دوم</button></li>
</ul>
<div class="tab-content tab-box">
  <div id="t1" role="tabpanel">...</div>
  <div id="t2" class="hidden" role="tabpanel">...</div>
</div>
```
سبک ها: `nav-tabs`، `nav-pills`، `nav-underline` (+ `nav-fill`). از JS: `HSTabs.open(button)`.

### تول تیپ و پاپ اوور
```html
<button type="button" class="btn btn-clay hs-tooltip [--placement:top] [--scope:window]">
  بالا
  <span class="hs-tooltip-content hidden tooltip tooltip-clay" role="tooltip"><span class="tooltip-inner">راهنما</span></span>
</button>

<button type="button" class="btn btn-coral hs-tooltip [--trigger:click] [--placement:top] [--scope:window]">
  پاپ اوور
  <span class="hs-tooltip-content hidden popover popover-clay" role="tooltip">
    <span class="popover-header">عنوان</span><span class="popover-body">متن</span>
  </span>
</button>
```
- جهت: `[--placement:top|bottom|left|right]` (همان سمتی که روی صفحه می بینید)، نمایش: `[--trigger:hover|focus|click]` (پیش فرض hover).
- رنگ: `tooltip-clay tone-success` / `popover-clay is-tone tone-success` روی `.hs-tooltip-content`.
- برای `input` یا عنصری که نمی تواند فرزند داشته باشد، یک `<div class="hs-tooltip ...">` دورش بگذارید و به خود فیلد `hs-tooltip-toggle` بدهید.

---

## جاوااسکریپت

ترتیب بارگذاری: `theme.js` (در head) <- `vendor/preline/preline.js` <- `app.js` <- اسکریپت های صفحه.

```js
App.fa(1234)                       // "۱٬۲۳۴" - عدد فارسی
App.notify("ذخیره شد")             // پیام کوچک پایین صفحه
App.openToast(el, { delay: 5000 }) // نمایش هر .toast (autohide: false = تا بستن می ماند) - App.closeToast(el)
App.collapse(panel, true)          // باز/بسته کردن یک .hs-collapse از کد
App.cssVar("--c-text")             // مقدار فعلی یک متغیر CSS
App.isDark()                       // آیا تم تیره فعال است؟
App.showToast({ tone, icon, title, text })   // توست آماده (صفحه ی اعلان های موقت، toasts.js)
App.toast({ tone, icon, text })              // اعلان شناور (صفحه ی هشدارها، alerts.js)
```

- دکمه ی بستن توست: ویژگی `data-toast-dismiss` | رویدادهای `toast:shown` و `toast:hidden` روی خود توست.
- **داده های داشبورد** در بخش `CONFIG` بالای `assets/js/dashboard.js` هستند.
- شمارنده ی زنگوله ی اعلان ها خودکار از تعداد `.notif-item.unread` در هدر محاسبه می شود.
- اسکریپت ها هیچ بخشی از چیدمان را نمی سازند؛ فقط به HTML موجود رفتار اضافه می کنند.

---

## نمودارها، فرم ها و جدول ها

این بخش ها در هر دو نسخه یکسان اند:

- **نمودارها** (`charts.html`, Chart.js): هر نمودار یک `<canvas data-chart="نام">` داخل `.chart-box`؛ تنظیمات در `CHARTS` داخل `assets/js/charts.js`؛ رنگ ها `--chart-1` تا `--chart-5` در `components.css`.
- **فرم ها** (`forms-basic.html`): کلاس های `form-label`، `form-control` (+ `-sm`/`-lg`)، `form-select`، `form-check`، `form-switch`، `btn-check`، `form-range`، `input-group`، `form-floating`، `is-valid`/`is-invalid` و `needs-validation` (پایه در `ui.css`، ظاهر در `components.css`). چیدمان فرم با گرید Tailwind: `grid grid-cols-12 gap-4` + `md:col-span-6`.
- **انتخاب تاریخ** (`datepicker.html`, `assets/js/datepicker.js`): شمسی و میلادی، بازه، چندتایی، ساعت، درون صفحه - `<input class="form-control" data-datepicker data-alt="#iso">`. ویژگی ها: `data-calendar`، `data-locale`، `data-mode`، `data-time`، `data-inline`، `data-min`/`data-max`، `data-format`، `data-alt`؛ رویداد `datepicker:change`.
- **ویرایشگر متن** (`forms-editors.html`, `assets/js/editor.js`): `<div class="editor" data-editor data-name="content">`؛ `data-toolbar`، `data-autosave`؛ رویداد `editor:change`؛ پاک سازی امن HTML با `ClayEditor.sanitize` (روی سرور هم پاک سازی کنید).
- **جدول های ساده** (`tables-basic.html`): `table`، `table-striped`، `table-hover`، `table-bordered`، `table-sm`، `table-dark`، `table-primary` ... و `table-responsive`.
- **جدول داده** (`tables-advanced.html`, `assets/js/datatable.js`): جستجو، مرتب سازی، فیلتر، صفحه بندی، انتخاب و عملیات گروهی، نمایش ستون ها، CSV، ردیف بازشونده و ویرایش درجا با ویژگی های `data-dt-...`؛ از API: `DataTable.attach(el, { data })`، `el.datatable.setData()`، `addRow()`.

---

## صفحه های کاربران و برنامه

| صفحه | محتوا | اسکریپت |
|------|-------|---------|
| `users-list.html` | جدول کاربران، فیلتر نقش و وضعیت، افزودن کاربر در مودال | `datatable.js` + `users-list.js` |
| `profile.html` | کاور و آواتار، تب های نمای کلی / ویرایش / امنیت / اعلان ها، حذف حساب | `datepicker.js` + `auth.js` + `profile.js` |
| `user-details.html` | نمای مدیر از یک کاربر، یادداشت ها، پیام، تعلیق | `user-details.js` |
| `orders.html` | جدول سفارش ها، فیلتر، جزئیات، عملیات گروهی | `datatable.js` + `orders.js` |
| `invoice.html` | فاکتور قابل چاپ (`@media print`) | `invoice.js` |
| `products.html` | کارت محصولات، فیلتر، مرتب سازی، افزودن و ویرایش در مودال | `products.js` |
| `reports.html` | گزارش با بازه ی دلخواه، نمودارها، قیف، CSV | Chart.js + `datepicker.js` + `reports.js` |
| `settings.html` | تنظیمات در ۷ تب عمودی، نوار ذخیره | `settings.js` |
| `inbox.html` | صندوق پیام، خواندن و پاسخ، نامه ی جدید با ویرایشگر | `editor.js` + `inbox.js` |
| `calendar.html` | تقویم شمسی/میلادی با افزودن و ویرایش رویداد | `datepicker.js` + `calendar.js` |
| `notifications.html` | `pricing.html` | `help.html` | اعلان ها، قیمت گذاری، راهنما، تیکت، قوانین و حریم خصوصی | هم نام هر صفحه |

داده ها نمونه اند: `MESSAGES` (inbox.js)، `EVENTS` (calendar.js)، `makeData` (reports.js) و بقیه در HTML. جای اتصال به سرور با `DEMO` مشخص شده است.

---

## کامپوننت ها

هر صفحه ی «رابط کاربری» برای هر نمونه دکمه ی **«کد»** دارد که HTML همان نمونه را نشان می دهد و کپی می کند.

| صفحه | کلاس های اصلی |
|------|----------------|
| دکمه ها | `btn` + `btn-coral`، `btn-green`، `btn-clay`، `btn-outline-clay`، `btn-ghost`، `btn-link-clay`، `btn-soft-*` | اندازه `btn-xs` تا `btn-xl` | `btn-icon` | گروه `seg-group`، `join`، `btn-stack` |
| هشدارها | `alert-clay` + `alert-solid|grad|outline|soft|side` + `tone-*` |
| نشان ها | `badge` + `badge-solid|soft|outline` + `tone-*` | `is-pill`، `badge-status`، `badge-pos`، `badge-ping`، `tag` |
| کارت ها | `card card-clay` + `card-body`، `card-title`، `card-text` | `card-horizontal`، `card-overlay`، `card-tone`، `card-stat`، `card-product`، `card-pricing`، `card-actions` |
| نشانگر صفحات | `breadcrumb bc-clay` | `bc-slash|dot|arrow|line`، `bc-pill`، `bc-soft`، `bc-steps` | تقسیم کننده ی دلخواه: `style="--breadcrumb-divider: '»';"` |
| صفحه بندی | `pagination pg-clay` | `pg-pill`، `pg-soft`، `pg-joined` | `pagination-sm|lg` | تراز با `justify-center` / `justify-end` |
| نوار پیشرفت | `prog` + `prog-bar tone-*` با `style="--val:40"` | `ring` |
| نشانگر بارگذاری | `spinner-border` / `spinner-grow` + `tone-*` (متن پنهان: `<span class="sr-only">`) | `loader-dots|bars|ring|pulse` |
| جانگهدار | `placeholder` + عرض با `w-6/12` ... | `placeholder-glow` / `placeholder-wave` |
| اعلان موقت | `toast toast-clay` (+ `toast-side`، `toast-solid`، `toast-timer`) داخل `toast-container fixed bottom-0 start-0 p-4` |
| آواتار | `avatar avatar-md is-circle` | `avatar-group`، `avatar-status`، `avatar-badge`، `avatar-story` |
| منو / مودال / پنل کناری / تب / آکاردئون / تول تیپ | بخش [کامپوننت های تعاملی](#کامپوننتهای-تعاملی-preline) |

---

## صفحه های احراز هویت

`login.html`، `register.html`، `forgot-password.html` و `404.html` سایدبار و هدر ندارند (`auth-shell` <- `auth-main` + `auth-side`). منطق فرم ها، قدرت رمز، کد ۶ رقمی و مراحل فراموشی رمز در `assets/js/auth.js` است.
این صفحه ها چیزی به سرور نمی فرستند؛ کامنت های `DEMO` را با درخواست واقعی جایگزین کنید (کد نمونه ی فراموشی رمز: `123456`).
برای نمایش ۴۰۴ از سرور: Apache `ErrorDocument 404 /404.html` | Nginx `error_page 404 /404.html;`

---

## کتابخانه ها و مجوز

| کتابخانه | نسخه | محل | مجوز |
|----------|------|-----|------|
| [Tailwind CSS](https://tailwindcss.com) | 4.1 | ساخت `assets/css/app.css` (ابزار توسعه) | MIT |
| [Preline UI](https://github.com/htmlstreamofficial/preline) | 4.2.0 (ساخت سفارشی) | `assets/vendor/preline/` | MIT + Preline UI Fair Use License |
| [Floating UI](https://floating-ui.com) (داخل preline.js) | 1.x | `assets/vendor/preline/preline.js` | MIT |
| [Bootstrap Icons](https://icons.getbootstrap.com/) | 1.11.3 | `assets/vendor/bootstrap-icons/` | MIT |
| [Chart.js](https://www.chartjs.org/) | 4.4.4 | `assets/vendor/chartjs/` | MIT |
| فونت [وزیرمتن](https://github.com/rastikerdar/vazirmatn) | 33.003 | `assets/vendor/vazirmatn/` | SIL OFL 1.1 |

بخش هایی از این قالب بر پایه ی **Preline UI** (https://github.com/htmlstreamofficial/preline) ساخته شده است؛ رفتار منوها، مودال ها، پنل ها، تب ها، آکاردئون ها و تول تیپ ها از Preline است و ظاهر و بقیه ی قالب کار سازنده ی این قالب. متن کامل مجوزها در `assets/vendor/*/` و خلاصه در [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).

### تصاویر و مجوز قالب
تصاویر `assets/img/` مخصوص همین قالب اند. کل قالب با مجوز **MIT** منتشر شده است: استفاده، تغییر و انتشار آن (شخصی یا تجاری) آزاد است؛ فقط متن [`LICENSE`](LICENSE) را در نسخه های خود نگه دارید.
