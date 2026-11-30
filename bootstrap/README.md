# قالب داشبورد شنل (Shenel)

قالب داشبورد مدیریتی **فارسی و راست چین** با ظاهر نرم و «خمیری» (Claymorphism)، تم روشن و تیره و مجموعه ای از کامپوننت های آماده.
بر پایه ی **Bootstrap 5.3** با HTML، CSS و جاوااسکریپت ساده ساخته شده - بدون هیچ ابزار ساخت یا نصب؛ کافی است `index.html` را باز کنید.

همین قالب با **Tailwind CSS** هم در پوشه ی کناری `tailwind/` آمده است (همان صفحه ها و همان ظاهر).

**نسخه ی ۱٫۰٫۰** | ۴۴ صفحه، بدون نیاز به اینترنت (همه ی کتابخانه ها و فونت داخل پروژه اند)، تغییرات: [`CHANGELOG.md`](CHANGELOG.md)، مجوز: [`LICENSE`](LICENSE)

---

## فهرست
- [شروع سریع](#شروع-سریع)
- [ساختار پوشه ها](#ساختار-پوشهها)
- [ساختار هر صفحه](#ساختار-هر-صفحه)
- [افزودن صفحه ی جدید](#افزودن-صفحهی-جدید)
- [تغییر رنگ ها و تم](#تغییر-رنگها-و-تم)
- [جاوااسکریپت](#جاوااسکریپت)
- [نمودارها](#نمودارها)
- [فرم ها](#فرمها)
- [جدول ها](#جدولها)
- [صفحه های کاربران](#صفحههای-کاربران)
- [صفحه های برنامه](#صفحههای-برنامه)
- [کامپوننت ها](#کامپوننتها)
- [صفحه های احراز هویت](#صفحههای-احراز-هویت)
- [کتابخانه ها و مجوز](#کتابخانهها-و-مجوز)

---

## شروع سریع

- برای دیدن قالب کافی است `index.html` را در مرورگر باز کنید؛ هیچ نصب، ابزار یا اتصال اینترنتی لازم نیست.
- همه ی صفحه ها **HTML ساده و مستقل** هستند: هر فایل، صفحه ی کامل خودش را دارد (head، سایدبار، هدر، محتوا و اسکریپت ها) و مستقیم ویرایش می شود.
- برای اجرا روی سرور محلی (اختیاری): `npx serve .` یا `python3 -m http.server`
- جاهایی که باید به سرور یا API خودتان وصل شوند، در فایل های JS با کلمه ی `DEMO` علامت خورده اند - کافی است این کلمه را جستجو کنید.

---

## ساختار پوشه ها

```
bootstrap/
|-- index.html            داشبورد
|-- charts.html           نمودارها (Chart.js)
|-- users-list.html       لیست کاربران
|-- profile.html          پروفایل من
|-- user-details.html     جزئیات کاربر
|-- orders.html           لیست سفارش ها
|-- invoice.html          فاکتور (قابل چاپ / PDF)
|-- products.html         محصولات
|-- reports.html          گزارش ها
|-- inbox.html            صندوق پیام
|-- calendar.html         تقویم شمسی و میلادی
|-- notifications.html    اعلان ها
|-- settings.html         تنظیمات
|-- pricing.html          قیمت گذاری
|-- help.html             راهنما و پشتیبانی (+ قوانین و حریم خصوصی)
|-- forms-basic.html      عناصر پایه ی فرم
|-- datepicker.html       انتخاب تاریخ شمسی و میلادی
|-- forms-editors.html    ویرایشگر متن پیشرفته
|-- tables-basic.html     جدول های ساده (بوت استرپ)
|-- tables-advanced.html  جدول داده ی پیشرفته
|-- buttons.html ... avatars.html   ۱۹ صفحه ی «رابط کاربری پایه»
|-- blank.html            صفحه ی خالی برای شروع صفحه ی جدید
|-- login.html | register.html | forgot-password.html | 404.html   (بدون سایدبار و هدر)
|-- README.md | CHANGELOG.md | LICENSE | THIRD-PARTY-NOTICES.md
`-- assets/
    |-- css/
    |   |-- style.css         پایه: متغیرهای رنگ، چیدمان، سایدبار، هدر، تم تیره
    |   |-- components.css    کامپوننت ها: دکمه، هشدار، فرم، جدول، تقویم، ویرایشگر، ...
    |   |-- apps.css          صفحه های برنامه: فاکتور، محصولات، گزارش، تنظیمات، صندوق پیام، تقویم، ...
    |   `-- auth.css          صفحه های ورود، ثبت نام، فراموشی رمز و ۴۰۴ (و فیلد رمز در پروفایل)
    |-- js/
    |   |-- theme.js          تم روشن/تیره (در <head> بارگذاری می شود)
    |   |-- app.js            رفتار مشترک: منوی موبایل، اعلان ها، پروفایل + ابزار App
    |   |-- ui-kit.js         دکمه ی «کد» در صفحه های کامپوننت
    |   |-- datepicker.js | editor.js | datatable.js   ابزارهای مستقل (روی هر صفحه ای کار می کنند)
    |   `-- dashboard.js, charts.js, orders.js, products.js, reports.js, settings.js, inbox.js, calendar.js, ... مخصوص هر صفحه
    |-- img/                  تصاویر، آواتارها، favicon
    `-- vendor/               کتابخانه ها (آفلاین): bootstrap | bootstrap-icons | chartjs | vazirmatn
```

---

## ساختار هر صفحه

همه ی صفحه ها یک اسکلت یکسان دارند و بخش ها با کامنت مشخص شده اند:

```html
<head> ... </head>                       <- عنوان، توضیح، فونت، CSS
<div class="app-shell">
  <aside class="sidebar"> ... </aside>   <- سایدبار (منوی سایدبار)
  <main class="main">
    <header class="topbar"> ... </header>  <- هدر: جستجو، تم، اعلان ها، پروفایل
    <section class="page-intro"> ... </section>  <- نوار معرفی صفحه (در صفحه های کامپوننت)
    ...محتوای صفحه...
  </main>
</div>
<script> ... </script>                    <- Bootstrap، app.js و اسکریپت صفحه
```

سایدبار و هدر در همه ی صفحه ها تکرار شده اند. اگر بخواهید مثلاً یک آیتم منو اضافه کنید، باید آن را در همه ی فایل های HTML تغییر دهید؛ ساده ترین راه «جستجو و جایگزینی در همه ی فایل ها» در ویرایشگر کد است (مثلاً `Ctrl+Shift+H` در VS Code).

**منوی سایدبار:** آیتم های اصلی کلاس `side-link` دارند. صفحه های کامپوننت زیر منوی جمع شونده ی **«رابط کاربری پایه»** هستند (افزونه ی Collapse بوت استرپ):
```html
<a href="#navUiBasic" class="side-link side-toggle" data-bs-toggle="collapse" aria-expanded="true" aria-controls="navUiBasic">...</a>
<div class="collapse show" id="navUiBasic">
  <div class="side-sub">
    <a href="badges.html" class="side-sublink active" aria-current="page">...</a>
  </div>
</div>
```
- **حالت فعال:** لینک همان صفحه کلاس `active` و ویژگی `aria-current="page"` دارد.
- **باز بودن زیرمنو:** در صفحه هایی که داخل زیرمنو هستند، `aria-expanded="true"` روی دکمه و `show` روی `.collapse` گذاشته شده؛ در بقیه ی صفحه ها (مثل داشبورد) زیرمنو بسته است.
- برای زیرمنوی جدید همین الگو را با یک `id` دیگر کپی کنید.

---

## افزودن صفحه ی جدید

1. `blank.html` را کپی کنید و نامش را عوض کنید، مثلاً `cards.html`.
2. در `<head>`، عنوان (`<title>`) و توضیح (`meta description`) را عوض کنید.
3. عنوان هدر (`<h1 class="page-title">`) و متن نوار معرفی را عوض کنید.
4. محتوای صفحه را داخل `<main>` و بعد از نوار معرفی بنویسید.
5. لینک صفحه را به سایدبار **همه ی صفحه ها** اضافه کنید - در منوی اصلی:
   ```html
   <a href="cards.html" class="side-link"><i class="bi bi-card-text ic-green"></i><span>کارت ها</span></a>
   ```
   یا داخل زیرمنو:
   ```html
   <a href="cards.html" class="side-sublink"><i class="bi bi-card-text"></i><span>کارت ها</span></a>
   ```
   و در خود صفحه ی جدید به این لینک `active` و `aria-current="page"` بدهید (اگر داخل زیرمنوست، زیرمنو را هم باز بگذارید).
6. اگر صفحه جاوااسکریپت مخصوص لازم دارد، `assets/js/cards.js` را بسازید و پایین صفحه بعد از `app.js` اضافه کنید.

آیکون ها: [icons.getbootstrap.com](https://icons.getbootstrap.com)

---

## تغییر رنگ ها و تم

همه ی رنگ ها **متغیر CSS** هستند و در بالای `assets/css/style.css` (بخش `:root`) تعریف شده اند:

| متغیر | کاربرد |
|-------|--------|
| `--c-page`, `--c-shell` | پس زمینه ی صفحه |
| `--c-panel` | کارت ها و پنل ها |
| `--c-raised`, `--c-hover` | دکمه ها، منوها، حالت هاور |
| `--c-track`, `--c-line` | شیارها (نوار پیشرفت) و خطوط جداکننده |
| `--c-text`, `--c-text-soft` | متن اصلی و کم رنگ |
| `--c-green`, `--c-coral` | رنگ های اصلی برند |
| `--r-*`, `--sh-*` | گردی گوشه ها و سایه ها |

**تم تیره:** همین متغیرها در انتهای `style.css` زیر `[data-theme="dark"]` دوباره مقدار می گیرند. اگر در CSS خودتان به جای رنگ ثابت از این متغیرها استفاده کنید، تم تیره خودکار کار می کند.

**رنگ های معنایی (tone):** کلاس های `tone-primary`, `tone-secondary`, `tone-success`, `tone-danger`, `tone-warning`, `tone-info`, `tone-dark` روی هر کامپوننتی (هشدار، نشان، نوار پیشرفت، آیکون...) رنگ آن را تعیین می کنند. برای افزودن رنگ جدید، یک کلاس `tone-...` با متغیرهای `--tone`، `--tone-2`، `--tone-soft`، `--tone-text` و `--tone-border` در `style.css` بسازید.

**دکمه ی تم:** هر عنصری با ویژگی `data-theme-toggle` تم را عوض می کند. انتخاب کاربر در `localStorage` ذخیره می شود و در اولین بازدید از تنظیم سیستم عامل پیروی می کند. با تغییر تم رویداد `themechange` روی `document` اجرا می شود.

---

## جاوااسکریپت

ترتیب بارگذاری در هر صفحه:
`theme.js` (در head) <- `bootstrap.bundle` <- `app.js` <- اسکریپت های مخصوص صفحه

`app.js` یک شیء کوچک `App` در اختیار بقیه ی اسکریپت ها می گذارد:

```js
App.fa(1234)              // "۱٬۲۳۴"  - عدد فارسی
App.notify("ذخیره شد")    // پیام کوچک پایین صفحه
App.cssVar("--c-text")    // مقدار فعلی یک متغیر CSS
App.isDark()              // آیا تم تیره فعال است؟
App.toast({ tone: "success", icon: "bi-check-lg", text: "..." })  // اعلان شناور (فقط صفحه ی هشدارها)
App.showToast({ tone: "success", title: "...", text: "..." })      // توست بوت استرپ (فقط وقتی toasts.js بارگذاری شده)
```

**داده های داشبورد:** نمودارها و اعداد صفحه ی اصلی در بخش `CONFIG` بالای `assets/js/dashboard.js` هستند.

**اعلان های هدر:** شمارنده ی زنگوله خودکار از تعداد آیتم های `.notif-item.unread` داخل هدر هر صفحه محاسبه می شود.

---

## نمودارها

`charts.html` نمونه ی همه ی نوع های Chart.js را دارد: خطی با گرادیان، خطی با برچسب داده، ناحیه ی انباشته، ستونی گروهی و انباشته و افقی، ترکیبی (ستون + خط)، حلقه ای، دایره ای، قطبی، راداری، پراکندگی، حبابی، نمودار زنده و کارت های آمار با نمودار کوچک.

هر نمودار یک `<canvas data-chart="نام">` داخل `.chart-box` است و تنظیماتش در شیء `CHARTS` در `assets/js/charts.js`. داده های نمونه در بخش `SAMPLE DATA` بالای همان فایل هستند.

افزودن نمودار جدید:

```html
<div class="chart-box">                       <!-- ارتفاع: پیش فرض ۳۰۰px، is-sm، is-lg، is-round -->
  <canvas data-chart="myChart" role="img" aria-label="توضیح نمودار"></canvas>
</div>
```

```js
/* داخل CHARTS در charts.js */
myChart: () => ({
  type: "bar",
  data: { labels: [...], datasets: [{ label: "...", data: [...], backgroundColor: palette()[0] }] },
  options: { scales: { x: xAxis(), y: yAxis() } },   // محور x راست به چپ و محور y در سمت راست
}),
```

| نکته | توضیح |
|------|-------|
| رنگ ها | `--chart-1` تا `--chart-5` در `components.css` (جدا برای تم روشن و تیره)؛ در JS با `palette()` |
| تم تیره | با تغییر تم همه ی نمودارها دوباره ساخته می شوند، پس رنگ ها را در CSS عوض کنید نه در JS |
| اعداد فارسی | تیک ها و راهنمای نمودار (tooltip) خودکار با `App.fa` فارسی می شوند |
| برچسب روی نقاط / متن وسط حلقه | افزونه های کوچک `pointLabels` و `centerText` داخل `charts.js` (بدون کتابخانه ی اضافه) |
| دانلود تصویر | دکمه ی `.js-chart-download` داخل پنل، نمودار همان پنل را PNG می کند |
| نمودار زنده | جای `rand(...)` در `startLive` مقدار واقعی خودتان را بگذارید |

---

## فرم ها

`forms-basic.html` همه ی عناصر پایه ی فرم را با **کلاس های استاندارد بوت استرپ** نشان می دهد. ظاهر قالب مستقیماً روی همین کلاس ها اعمال شده (بخش «Forms» در `components.css`)، پس کد هر نمونه ی مستندات بوت استرپ را می توانید بدون تغییر کپی کنید:

`form-label`، `form-control` (+ `-sm`/`-lg`)، `form-select`، `form-text`، `form-control-plaintext`، `form-control-color`، `form-check` (+ `-inline`/`-reverse`)، `form-switch`، `btn-check`، `form-range`، `input-group`، `form-floating`، `is-valid`/`is-invalid`، `needs-validation`.

| موضوع | نکته |
|-------|------|
| دکمه ی انتخابی | `btn-check` + `label.btn.btn-outline-clay` (حالت انتخاب شده سبز می شود) |
| نمایش مقدار range | `<output class="range-value js-range-value" data-for="#id" data-suffix=" ★">` |
| شمارنده ی کاراکتر | `maxlength` روی ورودی + `<span class="char-count" data-count="#id">` |
| چک باکس نیمه انتخاب | ویژگی `data-indeterminate` (فقط با JS ممکن است) |
| اعتبارسنجی | `<form class="needs-validation" novalidate>`؛ پیام ها در `valid-feedback` / `invalid-feedback` |
| ایمیل، تلفن، آدرس وب | `dir="ltr"` روی ورودی |

این رفتارها در `assets/js/forms-basic.js` هستند. کلاس های قدیمی تر `form-control-clay`، `form-select-clay`، `check-clay` و `switch-clay` (نسخه ی جمع وجور برای منوها و فیلترها) همچنان کار می کنند.

### انتخاب تاریخ - `datepicker.html`

انتخاب گر تاریخ **شمسی و میلادی** در `assets/js/datepicker.js` - بدون هیچ کتابخانه ی دیگری (حتی بوت استرپ لازم ندارد). کافی است فایل را در صفحه اضافه کنید و به ورودی `data-datepicker` بدهید:

```html
<div class="date-field">
  <input type="text" class="form-control" data-datepicker data-alt="#birth">
  <i class="bi bi-calendar3"></i>
</div>
<input type="hidden" name="birth" id="birth">   <!-- 2026-10-18 به سرور می رود -->
```

| ویژگی | مقدار |
|-------|-------|
| `data-calendar` | `jalali` (پیش فرض) یا `gregorian` |
| `data-locale` | `fa` (پیش فرض: اعداد فارسی، راست به چپ، شروع هفته از شنبه) یا `en` |
| `data-mode` | `single` (پیش فرض)، `range` (روی والدِ دو ورودی با کلاس `date-range`)، `multiple` |
| `data-time` | انتخاب ساعت و دقیقه |
| `data-inline` + `data-target` | تقویم ثابت روی صفحه؛ نتیجه در عنصر `data-target` نوشته می شود |
| `data-min` / `data-max` | `today`، تعداد روز مثل `+30` یا `-7`، یا تاریخ میلادی `2026-10-01` |
| `data-format` | پیش فرض `YYYY/MM/DD`؛ نشانه ها: `YYYY` `MM` `M` `DD` `D` `MMMM` (نام ماه) `HH` `mm` |
| `data-alt` | ورودی (مخفی) که تاریخ میلادی استاندارد ISO را می گیرد؛ بازه و چندتایی با `,` جدا می شوند |

- رویداد `datepicker:change` روی همان عنصر: `e.detail.iso` (آرایه ی تاریخ های ISO) و `e.detail.text`.
- از JS: `DatePicker.attach(el, { calendar: "gregorian" })`، `el.datepicker.setIso("2026-10-18")`، `el.datepicker.clear()`.
- تبدیل تاریخ: `DatePicker.toJalali(2026, 10, 18)` <- `{ y: 1405, m: 7, d: 26 }` و `DatePicker.toGregorian(1405, 7, 26)`.
- صفحه کلید: v در ورودی تقویم را باز می کند؛ پیکان ها روز به روز، PageUp/PageDown ماه به ماه، Esc بستن.
- در موبایل (زیر ۵۷۶ پیکسل) تقویم از پایین صفحه باز می شود.
- الگوریتم تقویم جلالی از پروژه ی متن باز jalaali-js (مجوز MIT) گرفته شده است.

### ویرایشگر متن - `forms-editors.html`

ویرایشگر متن پیشرفته (WYSIWYG) در `assets/js/editor.js` - بدون کتابخانه ی خارجی. فایل را اضافه کنید و به یک `div` ویژگی `data-editor` بدهید؛ محتوای داخل `div` متن اولیه است:

```html
<form method="post">
  <div class="editor" data-editor data-name="content" data-placeholder="متن خود را بنویسید...">
    <p>متن اولیه</p>
  </div>                                   <!-- HTML در <textarea name="content"> مخفی ارسال می شود -->
  <button class="btn btn-coral">ذخیره</button>
</form>
```

| ویژگی | توضیح |
|-------|-------|
| `data-toolbar` | `full` (پیش فرض)، `minimal` یا فهرست دلخواه: `"block|bold,italic,underline|ul,ol|link,image|source"` (`|` گروه ها را جدا می کند) |
| `data-name` | نام فیلد فرم که HTML در آن قرار می گیرد |
| `data-autosave` | کلید ذخیره ی خودکار پیش نویس در مرورگر (پس از بارگذاری دوباره بازیابی می شود) |
| `data-placeholder` / `data-height` / `data-label` | متن راهنما، کمینه ی ارتفاع (px)، برچسب دسترس پذیری |

نام دکمه ها: `undo` `redo` `block` `bold` `italic` `underline` `strike` `code` `sup` `sub` `color` `highlight` `alignRight` `alignCenter` `alignLeft` `justify` `rtl` `ltr` `ul` `ol` `indent` `outdent` `quote` `link` `image` `table` `hr` `clear` `source` `fullscreen`

- JS: `el.editor.getHTML()`، `setHTML(html)`، `getText()`، `clear()`، `focus()`، `setReadOnly(true)` و `ClayEditor.sanitize(html)`.
- رویداد `editor:change` با `e.detail.html`، `e.detail.text` و `e.detail.words`.
- میانبرها: `Ctrl+B/I/U`، `Ctrl+K` پیوند، `Ctrl+S` ذخیره ی پیش نویس، `Tab` در جدول خانه ی بعد و در فهرست تورفتگی، `Esc` خروج از تمام صفحه؛ و در ابتدای خط خالی: `#` `##` `###` `-` `1.` `>` و ` ``` ` سپس فاصله.
- متن چسبانده شده و کد واردشده در نمای HTML پاک سازی می شود: فقط تگ ها و ویژگی های امن می مانند (اسکریپت، `on...` و پیوندهای `javascript:` حذف می شوند). **روی سرور هم دوباره پاک سازی کنید.**
- تصویر از رایانه (تا ۲ مگابایت) به صورت داده داخل متن قرار می گیرد؛ در سایت واقعی فایل را آپلود کنید و آدرسش را درج کنید.

## جدول ها

### جدول های ساده - `tables-basic.html`
کلاس های استاندارد بوت استرپ با ظاهر قالب (بخش «Tables» در `components.css`):
`table`، `table-striped`، `table-striped-columns`، `table-bordered`، `table-borderless`، `table-hover`، `table-active`، `table-sm`، `table-dark`، رنگ های `table-primary` ... `table-light` (روی ردیف یا خانه)، `thead.table-dark` / `thead.table-light`، `caption`، `tfoot`، `table-group-divider`، `align-middle` و `table-responsive`.
کمکی های قالب: `table-card` (قاب کارتی)، `cell-user` (آواتار + نام)، `cell-actions` (دکمه ها)، `progress-mini`، `num-cell`، `dir-ltr`.

### جدول های پیشرفته - `tables-advanced.html`
جدول داده در `assets/js/datatable.js` (بدون کتابخانه ی خارجی): جستجو (با ارقام فارسی و یکسان سازی ی/ک و برجسته سازی نتیجه)، مرتب سازی، فیلتر، صفحه بندی، تعداد در صفحه، انتخاب ردیف و عملیات گروهی، نمایش/پنهان کردن ستون، حالت فشرده، خروجی CSV (فارسی در اکسل درست باز می شود)، ردیف بازشونده و ویرایش درجا.

همه ی کنترل ها HTML ساده اند و فقط با ویژگی `data-dt-...` پیدا می شوند؛ هر کدام را لازم ندارید حذف کنید:

| ویژگی | کار |
|-------|-----|
| `data-datatable` روی قاب | فعال سازی خودکار؛ `data-page-size`، `data-select` (ستون انتخاب)، `data-export` (نام فایل CSV) |
| `th[data-key]` | نام ستون برای فیلتر، خروجی و داده ی JSON؛ `data-type="number"` برای مرتب سازی عددی |
| `th[data-editable]` / `th[data-sortable="false"]` / `th[data-export="false"]` | ستون قابل ویرایش / بدون مرتب سازی / بیرون از CSV |
| `td[data-value]` | مقدار واقعی برای مرتب سازی، فیلتر و خروجی (مثلاً عدد بدون جداکننده یا کلید وضعیت) |
| `<template data-detail>` داخل ردیف | محتوای ردیف بازشونده |
| `data-dt-search` | `data-dt-filter="key"` | `data-dt-size` | `data-dt-pages` | `data-dt-info` | جستجو، فیلتر، تعداد در صفحه، صفحه بندی، متن «نمایش ۱ تا ۱۰ از ...» |
| `data-dt-columns` | `data-dt-density` | `data-dt-export` | منوی ستون ها، فشرده، خروجی CSV همه ی ردیف های فیلترشده |
| `data-dt-bulk` + `data-dt-count` + `data-dt-action="export|delete|clear|..."` | نوار عملیات گروهی |
| `data-dt-row-action="delete|..."` روی دکمه ی داخل ردیف | عملیات یک ردیف |

داده از API:

```js
DataTable.attach(document.getElementById("usersTable"), {
  data: await (await fetch("/api/users")).json(),         // آرایه ای از شیء ها با کلیدهای th[data-key]
  render: { active: (v) => v ? "فعال" : "غیرفعال" },     // نمایش دلخواه هر ستون
  detail: (row) => `<div>${row.city}</div>`,              // ردیف بازشونده (اختیاری)
});
el.datatable.setData(newArray);   el.datatable.getSelected();   el.datatable.search("علی");
```

رویدادها روی قاب جدول: `datatable:edit` (کلید، مقدار جدید و قبلی)، `datatable:delete`، `datatable:action` (دکمه های گروهی دلخواه)، `datatable:row-action` و `datatable:change` - جای فراخوانی API خودتان.

## صفحه های کاربران

در سایدبار، «کاربران» یک زیرمنو است با سه صفحه. «پروفایل من» در منوی پروفایل هدر هم به `profile.html` لینک شده است.

| صفحه | محتوا | اسکریپت |
|------|-------|---------|
| `users-list.html` | کارت های آمار، جدول کاربران با `datatable.js` (جستجو، فیلتر نقش و وضعیت، انتخاب گروهی، خروجی CSV)، پنجره ی «افزودن کاربر» | `datatable.js` + `users-list.js` |
| `profile.html` | کاور و آواتار (با تغییر عکس)، زبانه های نمای کلی / ویرایش اطلاعات / امنیت / اعلان ها، دستگاه های فعال، حذف حساب با تأیید | `datepicker.js` + `auth.js` + `profile.js` (و `auth.css` برای فیلدهای رمز) |
| `user-details.html` | نمای مدیر از یک کاربر: اطلاعات تماس و حساب، آمار، سفارش ها، فعالیت ها، یادداشت های داخلی، ارسال پیام، تعلیق | `user-details.js` |

اجزای مشترک (بخش «User pages» در `components.css`):

| بخش | کلاس |
|-----|------|
| سربرگ کاربر | `up-head` <- `up-cover` (`is-green` برای رنگ دیگر) + `up-body` (`up-avatar`، `up-name`، `up-meta`، `up-actions`) + `up-tabs` |
| دکمه ی تغییر عکس | `<label class="up-avatar-edit"><input type="file"></label>` داخل `up-avatar` |
| آمار کوچک | `up-stats` + `up-stat` |
| فهرست برچسب / مقدار | `info-list` (هر `li`: آیکون + `small` + `info-value`) |
| خط زمانی | `timeline` + `tl-dot tone-*` + `tl-body` (`tl-time`، `tl-attach`) |
| دستگاه ها / تنظیمات / یادداشت | `session-item` | `set-row` (متن + سوییچ) | `note-item` |
| سایر | `chip-list`، `panel-title`، `danger-zone`، `user-link` |

جدول داده یک متد جدید هم دارد: `el.datatable.addRow(tr)` (یا یک شیء داده) که ردیف را به ابتدای جدول اضافه می کند.

## صفحه های برنامه

صفحه های کاربردی آماده؛ ظاهرشان در `assets/css/apps.css` و رفتارشان در یک فایل JS هم نام است. داده ها نمونه اند و جای اتصال به سرور با `DEMO` مشخص شده.

| صفحه | محتوا | اسکریپت |
|------|-------|---------|
| `orders.html` | آمار، جدول سفارش ها با فیلتر وضعیت و روش پرداخت، جزئیات بازشونده، عملیات گروهی «ثبت ارسال» و «لغو» | `datatable.js` + `orders.js` |
| `invoice.html` | فاکتور فروش با فروشنده/خریدار، اقلام، جمع، مالیات و مبلغ به حروف؛ هنگام چاپ فقط فاکتور روی کاغذ می آید (`@media print`) | `invoice.js` |
| `products.html` | کارت محصولات، جستجو، فیلتر دسته و موجودی، مرتب سازی، نمای شبکه ای/فهرستی، افزودن و ویرایش با تصویر | `products.js` |
| `reports.html` | بازه ی ۷ روز تا یک سال یا بازه ی دلخواه شمسی، شاخص ها با نمودار کوچک، روند درآمد، کانال ها، شهرها، قیف تبدیل، خروجی CSV و چاپ | Chart.js + `datepicker.js` + `reports.js` |
| `settings.html` | منوی عمودی: عمومی، ظاهر (تم همان لحظه)، اعلان ها، امنیت، درگاه پرداخت، نقش ها و دسترسی، پشتیبان گیری؛ نوار «ذخیره» فقط وقتی چیزی تغییر کرده | `settings.js` |
| `inbox.html` | پوشه ها و برچسب ها، فهرست پیام با جستجو و ستاره، خواندن و پاسخ، نامه ی جدید با ویرایشگر | `editor.js` + `inbox.js` |
| `calendar.html` | تقویم ماهانه ی شمسی/میلادی، رویدادهای رنگی، فیلتر دسته، نمای فهرستی، رویدادهای پیش رو، افزودن/ویرایش/حذف | `datepicker.js` + `calendar.js` |
| `notifications.html` | اعلان ها به تفکیک روز، فیلتر نوع، خواندن و حذف | `notifications.js` |
| `pricing.html` | پلن ها با قیمت ماهانه/سالانه، جدول مقایسه، پرسش های پرتکرار | `pricing.js` |
| `help.html` | جستجو در پرسش ها، دسته ها، تیکت پشتیبانی، `#terms` قوانین و `#privacy` حریم خصوصی | `help.js` |

**داده ها کجاست؟** پیام ها در `MESSAGES` (inbox.js)، رویدادها در `EVENTS` (calendar.js)، گزارش ها در تابع `makeData` (reports.js) و بقیه مستقیم در HTML. هر کدام را با پاسخ API خودتان جایگزین کنید؛ شکل داده در کامنت بالای هر فایل آمده است.

**منوی سایدبار (به همین ترتیب):** داشبورد، کاربران (زیرمنو)، سفارش ها (لیست، فاکتور)، محصولات، گزارش ها، رابط کاربری پایه، فرم ها، جدول ها، صفحه های نمونه (قیمت گذاری، راهنما، ورود، ثبت نام، فراموشی رمز، ۴۰۴)، نمودارها، اپلیکیشن ها (صندوق پیام، تقویم، اعلان ها)، تنظیمات. منو در همه ی صفحه ها یکسان و به صورت HTML ثابت تکرار شده است.

---

## کامپوننت ها

هر صفحه ی بخش «رابط کاربری» برای هر نمونه یک دکمه ی **«کد»** دارد که HTML همان نمونه را نشان می دهد و کپی می کند.

### دکمه ها - `buttons.html`
کلاس پایه ی `.btn` بوت استرپ به علاوه ی:

| نوع | کلاس ها |
|-----|---------|
| توپُر | `btn-coral` (اصلی)، `btn-green` (ثانویه)، `btn-clay` (خنثی)، `btn-danger-clay` |
| حاشیه دار / شبح / لینک | `btn-outline-clay`، `btn-ghost`، `btn-link-clay` |
| نرم | `btn-soft-peach`، `btn-soft-green`، `btn-soft-yellow`، `btn-soft-red`، `btn-soft-blue` |
| اندازه | `btn-xs`، `btn-sm`، پیش فرض، `btn-lg`، `btn-xl` |
| شکل | `btn-icon` (فقط آیکون)، `btn-rounded`، `w-100` |
| گروه | `.seg-group` + `.seg`، `.join`، `.btn-stack` |
| حالت | ویژگی `disabled`، کلاس `.is-loading` + `.spinner-border` |

### هشدارها - `alerts.html`
`alert-clay` + یک سبک (`alert-solid`، `alert-grad`، `alert-outline`، `alert-soft`، `alert-side`) + یک رنگ `tone-*`.
اجزا: `.alert-icon`، `.alert-body`، `.alert-title`، `.alert-text`، `.alert-actions`، `.alert-link-clay`، `.alert-close`.

### نشان ها - `badges.html`
`badge` + یک سبک (`badge-solid`، `badge-soft`، `badge-outline`) + یک رنگ `tone-*`.

| ویژگی | کلاس |
|-------|------|
| قرصی | `is-pill` |
| اندازه | `badge-sm`، `badge-lg` |
| نقطه ی وضعیت | `badge-status` |
| روی گوشه ی دکمه | `has-badge` روی دکمه + `badge-pos` روی نشان |
| نقطه ی تنها | `badge-ping` |
| برچسب قابل حذف | `tag` + `tag-close` داخل `.tag-box.js-tag-box` |

### کارت ها - `cards.html`
ساختار استاندارد `.card` بوت استرپ (`card-img-top`، `card-body`، `card-title`، `card-text`، `card-header`، `card-footer`، `list-group-flush`) + کلاس `.card-clay`.

| نوع | کلاس |
|-----|------|
| بالا آمدن با هاور | `is-hover` |
| افقی | `card-horizontal` + `card-img-side` |
| متن روی تصویر | `card-overlay` + `card-img` + `card-img-overlay` |
| رنگی | `card-tone` + `tone-*` (توپُر: `is-solid`) |
| آمار | `card-stat` (`stat-ico`، `stat-num`، `stat-trend`، `spark`) |
| محصول | `card-product` (`wish`، `rating`، `price`) |
| قیمت گذاری | `card-pricing` (پلن پیشنهادی: `is-featured`) - قیمت ها در `data-monthly` و `data-yearly` |
| ابزار در هدر | `card-actions` + `card-tools` (دکمه های `js-card-refresh`، `js-card-collapse`، `js-card-close`) |

### نشانگر صفحات - `breadcrumb.html`
ساختار استاندارد `.breadcrumb` بوت استرپ + کلاس `.bc-clay` (بدون نیاز به جاوااسکریپت).

| ویژگی | کلاس |
|-------|------|
| تقسیم کننده ی آماده | `bc-slash`، `bc-dot`، `bc-arrow`، `bc-line` (پیش فرض: پیکان کوچک) |
| تقسیم کننده ی دلخواه | `style="--bs-breadcrumb-divider: '»';"` روی `<ol>` |
| قرصی / رنگی | `bc-pill` / `bc-soft` + `tone-*` |
| مرحله ای (پیکانی) | `bc-steps` (مرحله ی انجام شده: `is-done`) |
| اندازه | `bc-sm`، `bc-lg` |
| مسیر کوتاه شده | دکمه ی `bc-more` با dropdown بوت استرپ |

### جمع شونده - `collapse.html`
رفتار با افزونه ی Collapse بوت استرپ (`data-bs-toggle="collapse"`)؛ هیچ جاوااسکریپت اضافه ای ندارد.

| ویژگی | کلاس |
|-------|------|
| جعبه ی محتوا | `collapse-box` |
| افقی | `collapse-horizontal` (به محتوا عرض ثابت بدهید، مثل `collapse-h-content`) |
| چرخش آیکون هنگام باز شدن | `toggle-chevron` روی آیکون داخل دکمه |
| تغییر متن دکمه | `when-closed` و `when-open` داخل دکمه |
| درخت پوشه | `tree` + `tree-toggle` و `tree-file` |

### منوی کشویی - `dropdown.html`
ساختار `.dropdown` بوت استرپ + کلاس `menu-clay` روی `.dropdown-menu` (همان ظاهر منوهای هدر).

| ویژگی | کلاس / ویژگی |
|-------|--------------|
| عنوان، جداکننده، متن | `dropdown-header`، `dropdown-divider`، `dropdown-item-text` |
| مورد خطر / میانبر | `is-danger` / `menu-kbd` |
| بسته نشدن با کلیک داخل منو | `data-bs-auto-close="outside"` |
| دکمه ی سه نقطه بدون فلش | `btn-kebab` |
| انتخاب گر / منوی قابل جستجو | `js-dd-select` / `js-dd-search` (در `dropdown.js`) |

### پنجره ی مودال - `modal.html`
ساختار `.modal` بوت استرپ + کلاس `modal-clay`.

| ویژگی | کلاس |
|-------|------|
| اندازه | `modal-sm`، `modal-lg`، `modal-xl`، `modal-fullscreen` روی `.modal-dialog` |
| وسط چین / اسکرول داخلی | `modal-dialog-centered` / `modal-dialog-scrollable` |
| پس زمینه ی ثابت | `data-bs-backdrop="static" data-bs-keyboard="false"` |
| پنجره ی تأیید / پیام | `modal-alert` + `modal-icon tone-*` |
| مراحل | `wizard-steps` (+ `wizard-pane` و منطق در `modal.js`) |

### تب ها - `tabs.html`
ساختار `.nav` + `.tab-content` بوت استرپ + کلاس `tabs-clay` روی `.nav` (بدون جاوااسکریپت اضافه).

| نوع | کلاس |
|-----|------|
| کلاسیک / قرصی / زیرخط دار | `nav-tabs` / `nav-pills` (توپُر: `is-solid`) / `nav-underline` |
| تمام عرض | `nav-fill` یا `nav-justified` |
| جعبه ی محتوا | `tab-box` روی `.tab-content` |
| عمودی | والد `tabs-vertical` |
| اسکرول افقی در موبایل | `tabs-scroll` |

### پنل کناری - `offcanvas.html`
ساختار `.offcanvas` بوت استرپ + کلاس `offcanvas-clay`؛ بخش پایین اختیاری: `offcanvas-footer`.
در راست چین `offcanvas-start` از **راست** و `offcanvas-end` از **چپ** باز می شود. رفتار: `data-bs-scroll`، `data-bs-backdrop="static"` یا `"false"`؛ واکنش گرا: `offcanvas-lg`.
منطق سبد خرید نمونه در `offcanvas.js` است.

### صفحه بندی - `pagination.html`
`.pagination` بوت استرپ + `pg-clay`. سبک ها: `pg-pill`، `pg-soft`، `pg-joined` | اندازه: `pagination-sm`، `pagination-lg` | «...»: `page-item page-gap disabled`.
در راست چین «قبلی» = `bi-chevron-right` و «بعدی» = `bi-chevron-left`. جدول تعاملی نمونه در `pagination.js` (تابع `makeRows` را با داده ی خودتان عوض کنید).

### جانگهدارها - `placeholders.html`
`.placeholder` بوت استرپ با رنگ های قالب؛ عرض با `col-*`، ارتفاع با `placeholder-xs/sm/lg`، رنگ با `tone-*`، انیمیشن با `placeholder-glow` یا `placeholder-wave` روی والد. کمکی ها: `skeleton-img`، `skeleton-circle`، `skeleton-row`.

### اعلان های موقت - `toasts.html`
ساختار `.toast` بوت استرپ + کلاس `toast-clay`. نمونه های ثابت با کلاس `show` بدون جاوااسکریپت دیده می شوند.

| ویژگی | کلاس |
|-------|------|
| یک خطی بدون هدر | `toast-row` + `toast-icon` |
| نوار رنگی کنار / توپُر | `toast-side` / `toast-solid` + `tone-*` |
| دکمه ها داخل توست | `toast-actions` |
| نوار زمان سنج | `toast-timer` (مدت با `--toast-time`) |
| محل نمایش | `.toast-container position-fixed` + کلاس های `top-0`، `bottom-0`، `start-0`، `end-0`، ... |

ساخت توست با جاوااسکریپت (`toasts.js` لازم است):

```js
App.showToast({
  tone: "success",            // primary | secondary | success | danger | warning | info | dark
  icon: "bi-check-circle-fill",
  title: "ذخیره شد",
  text: "تغییرات با موفقیت ذخیره شد.",
  autohide: true,             // false = تا بستن دستی می ماند
  delay: 5000,                // میلی ثانیه
});
```

### پاپ اوور - `popovers.html`
بوت استرپ پاپ اوور و تول تیپ را خودکار فعال نمی کند؛ در هر صفحه ای که از آن ها استفاده می کنید `assets/js/popovers.js` را اضافه کنید.
ظاهر قالب: `data-bs-custom-class="popover-clay"` (رنگ عنوان: `"popover-clay is-tone tone-success"`) و برای تول تیپ `data-bs-custom-class="tooltip-clay"`.
محتوای HTML: یک `<template id="...">` بسازید و روی دکمه `data-bs-html="true" data-bs-template-id="..."` بگذارید.

### راهنمای ابزار - `tooltips.html`
بوت استرپ تول تیپ را خودکار فعال نمی کند؛ در هر صفحه ای که `data-bs-toggle="tooltip"` دارد `assets/js/tooltips.js` (یا `popovers.js`) را اضافه کنید.

| ویژگی | ویژگی / کلاس |
|-------|--------------|
| متن | `data-bs-title="..."` |
| جهت | `data-bs-placement="top \| bottom \| left \| right"` |
| ظاهر قالب / رنگی | `data-bs-custom-class="tooltip-clay"` / `"tooltip-clay tone-success"` |
| محتوای HTML | `data-bs-html="true"` |
| فقط هنگام فوکوس / کلیک | `data-bs-trigger="focus"` / `"click"` |
| دکمه ی غیرفعال | تول تیپ را روی یک `<span tabindex="0">` دور دکمه بگذارید |
| دکمه ی کپی | `js-copy` + `data-copy-target="#id"` |

### نوار پیشرفت - `progress.html`
`.prog` (شیار) + `.prog-bar.tone-*` با `style="--val:40"` (۰ تا ۱۰۰).
انواع: `prog-striped`، `prog-animated`، `prog-soft`، `prog-stacked` | اندازه ها: `prog-xs` تا `prog-xxl` | حلقه ای: `.ring.tone-*`.

### نشانگر بارگذاری - `spinners.html`
`.spinner-border` و `.spinner-grow` بوت استرپ + یک رنگ `tone-*`.

| ویژگی | کلاس |
|-------|------|
| اندازه | `spinner-border-sm` / `spinner-grow-sm`، پیش فرض، `spinner-lg`، `spinner-xl` |
| شیار کم رنگ | `is-soft` (فقط `spinner-border`) |
| لودرهای سفارشی | `loader-dots`، `loader-bars`، `loader-ring`، `loader-pulse` |
| دکمه در حال ذخیره | `js-spin-btn` (منطق در `spinners.js`) |
| لایه ی بارگذاری روی کارت | `card-loading` داخل کارت؛ نمونه: `js-overlay-btn` |

همیشه یک `<span class="visually-hidden">در حال بارگذاری...</span>` داخل اسپینر بگذارید.

### آکاردئون - `accordion.html`
ساختار استاندارد `.accordion` بوت استرپ + کلاس `.acc-clay`.
فقط یکی باز: `data-bs-parent` | همیشه باز: بدون `data-bs-parent` | `accordion-flush` | کارت جدا: `acc-separated` | تودرتو: `acc-nested`.

### آواتارها - `avatars.html`
`<span class="avatar avatar-md is-circle"><img ...></span>`
اندازه ها: `avatar-xs` (۲۸) تا `avatar-xxl` (۱۱۲)، شکل: `is-circle`، `is-rounded`، `is-square`، `is-thumb`، `is-ring` |
اضافه ها: `.avatar-initials`، `.avatar-status`، `.avatar-badge`، `.avatar-group`، `.avatar-story`.

---

## صفحه های احراز هویت

`login.html`، `register.html` و `forgot-password.html` سایدبار و هدر ندارند و ساختار ساده تری دارند:

```text
<div class="auth-shell">
  <main class="auth-main">   <- لوگو + دکمه ی تم، فرم، فوتر
  <aside class="auth-side">  <- تصویر و متن کنار فرم (زیر ۹۹۲ پیکسل پنهان می شود)
</div>
```

این صفحه ها `style.css`، `components.css` و `auth.css` را بارگذاری می کنند و اسکریپت هایشان `app.js` و `auth.js` است. در سایدبار بقیه ی صفحه ها، زیرمنوی «صفحه های نمونه» به آن ها لینک می دهد و «خروج از حساب» در منوی پروفایل به `login.html` می رود.

| بخش | کلاس / ویژگی |
|-----|--------------|
| فیلد با آیکون | `.field` + `.field-icon` + `input.form-control.field-input` (ایمیل و رمز با `dir="ltr"`) |
| پیام خطا | `.invalid-feedback` درست بعد از `.field` (با `.was-validated` روی فرم نمایش داده می شود) |
| نمایش / پنهان کردن رمز | دکمه ی `.field-btn.js-pass-toggle` داخل `.field` |
| قدرت رمز | `.pass-meter.js-pass-meter` و `.pass-rules.js-pass-rules` با `data-for="#idفیلد"` |
| تکرار رمز | `data-match="#idرمز"` روی فیلد تکرار |
| ارسال فرم | `.js-auth-form` + `data-success="پیام"` + `data-redirect="index.html"` (اختیاری) |
| کد ۶ رقمی | `.otp.js-otp` با ۶ `input` (پرش خودکار، چسباندن کد، پذیرش ارقام فارسی) |
| مراحل فراموشی رمز | `.js-forgot` شامل `.auth-steps` و بلوک های `.auth-step[data-step="1..4"]` |

**این صفحه ها نمونه اند و چیزی به سرور نمی فرستند.** در `auth.js` کامنت های `DEMO` را پیدا کنید و جایشان درخواست واقعی (مثلاً `fetch`) بگذارید. در نسخه ی نمونه کد تأیید فراموشی رمز `123456` است.

### صفحه ی ۴۰۴ - `404.html`
ساختار: `.error-shell` <- `.auth-top` (لوگو و تم) + `.error-main` + `.auth-foot`.
عدد بزرگ: `.error-code` با دو `.error-digit` و یک `.error-planet` در وسط، جستجو: `.search-box.error-search` | دکمه ی «صفحه ی قبل»: `.js-back` (اگر تاریخچه ای نباشد به `href` خودش می رود)، لینک های پرکاربرد: `.error-links`.

برای اینکه سرور این صفحه را برای آدرس های ناموجود نشان دهد:
- **Apache** (فایل `.htaccess`): `ErrorDocument 404 /404.html`
- **Nginx**: `error_page 404 /404.html;`

اگر صفحه برای آدرس های تودرتو (مثلاً `/a/b/c`) نمایش داده می شود، مسیر فایل های `assets/` و لینک ها را با `/` شروع کنید تا درست بارگذاری شوند.

---

## کتابخانه ها و مجوز

همه ی کتابخانه ها **داخل پروژه** در `assets/vendor/` هستند؛ قالب بدون اینترنت کامل کار می کند:

| کتابخانه | نسخه | پوشه | مجوز |
|----------|------|------|------|
| [Bootstrap](https://getbootstrap.com/) (نسخه ی RTL) | 5.3.3 | `assets/vendor/bootstrap/` | MIT |
| [Bootstrap Icons](https://icons.getbootstrap.com/) | 1.11.3 | `assets/vendor/bootstrap-icons/` | MIT |
| [Chart.js](https://www.chartjs.org/) | 4.4.4 | `assets/vendor/chartjs/` | MIT |
| فونت [وزیرمتن](https://github.com/rastikerdar/vazirmatn) (وزن های ۴۰۰ تا ۹۰۰) | 33.003 | `assets/vendor/vazirmatn/` | SIL OFL 1.1 |

Chart.js فقط در صفحه های داشبورد، نمودارها و گزارش ها بارگذاری می شود. متن کامل مجوزها کنار هر کتابخانه و خلاصه ی آن ها در [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) است.

**به روزرسانی یک کتابخانه:** فایل نسخه ی جدید را جایگزین فایل همان پوشه کنید (نام فایل ها ثابت است، پس HTML تغییری لازم ندارد).

### تصاویر
تصاویر صفحه ی داشبورد و سایدبار (`hero-girl.png`، `plant.jpg`، `crown.jpg`، `star.jpg`، `daily-mix.jpg`، کاورها و `avatar.jpg`) و آواتارها و تصویرهای `assets/img/avatars/` و `assets/img/cards/` مخصوص همین قالب اند و مثل بقیه ی قالب تحت مجوز [`LICENSE`](LICENSE) (MIT) منتشر شده اند.

### مجوز قالب
این قالب با مجوز **MIT** منتشر شده است: استفاده، تغییر و انتشار آن (شخصی یا تجاری) آزاد است؛ فقط متن [`LICENSE`](LICENSE) را در نسخه های خود نگه دارید.
