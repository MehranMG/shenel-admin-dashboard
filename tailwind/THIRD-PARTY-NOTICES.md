# Third-party notices / مجوز کتابخانه های استفاده شده

This template includes the following open-source components. All of them allow
commercial use. Their full license texts are kept next to the files in `assets/vendor/`.

این قالب از کتابخانه های متن باز زیر استفاده می کند. همه ی آن ها استفاده ی تجاری را مجاز می دانند
و متن کامل مجوزشان کنار فایل ها در پوشه ی `assets/vendor/` قرار دارد.

| Component | Version | License | Copyright | File |
|-----------|---------|---------|-----------|------|
| Tailwind CSS (build tool; its output is `assets/css/app.css`) | 4.1 | MIT | © Tailwind Labs, Inc. | notice kept at the top of `assets/css/app.css` |
| Preline UI (custom build: accordion, collapse, dropdown, overlay, remove-element, tabs, tooltip) | 4.2.0 | MIT + Preline UI Fair Use License | © 2026 Preline Labs Ltd. | `assets/vendor/preline/LICENSE` |
| Floating UI (@floating-ui/core, dom, utils - bundled inside `preline.js`) | 1.8.0 | MIT | © 2021-present Floating UI contributors | `assets/vendor/preline/LICENSE-floating-ui` |
| Bootstrap Icons | 1.11.3 | MIT | © 2019-2024 The Bootstrap Authors | `assets/vendor/bootstrap-icons/LICENSE` |
| Chart.js | 4.4.4 | MIT | © 2014-2024 Chart.js Contributors | `assets/vendor/chartjs/LICENSE.md` |
| @kurkle/color (bundled inside Chart.js) | 0.3.2 | MIT | © 2018-2021 Jukka Kurkela | `assets/vendor/chartjs/LICENSE-kurkle-color.md` |
| Vazirmatn font | 33.003 | SIL Open Font License 1.1 | © 2015 The Vazirmatn Project Authors | `assets/vendor/vazirmatn/OFL.txt` |
| jalaali-js (Jalali calendar algorithm, inside `assets/js/datepicker.js`) | - | MIT | © 2020 Behrang Norouzinia | below |

Notes / توضیحات:
- **Preline UI attribution:** parts of this template (the behaviour of dropdowns, modals, drawers,
  collapses, accordions, tabs and tooltips) are built on Preline UI -
  https://github.com/htmlstreamofficial/preline - © Preline Labs Ltd. The template is a separate
  derivative work and is not an official Preline product. The Preline UI Fair Use License is
  included in full in `assets/vendor/preline/LICENSE`.
  بخش هایی از این قالب (رفتار منوها، مودال ها، پنل ها، تب ها، آکاردئون ها و تول تیپ ها) بر پایه ی
  Preline UI ساخته شده است؛ این قالب محصول جداگانه ای است و محصول رسمی Preline نیست.
- `preline.js` was built from the official Preline UI v4.2.0 source (tag v4.2.0) with only the
  plugins listed above; the code is not modified (window globals are set explicitly).
- `src/css/preline-variants.css` is copied from the same Preline release (Tailwind variants).
- `chart.umd.min.js` was built from the official Chart.js v4.4.4 source
  (github.com/chartjs/Chart.js, tag v4.4.4) with @kurkle/color v0.3.2 bundled, as in the official build.
- Only the static Vazirmatn weights 400-900 (woff2) are included; the font is not modified.
- The template's own code, styles, illustrations and photos are released under the MIT License -
  see `LICENSE`.

---

## jalaali-js

```
MIT License

Copyright (c) 2020 Behrang Norouzinia

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
