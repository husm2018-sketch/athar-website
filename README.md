# موقع أثر

تجربة عربية وإنجليزية مبنية بـNext.js App Router وTypeScript. تُصدَّر الصفحات إلى HTML ثابت، وتربط شجرة أثر التفاعلية بين التغذية والتمارين وأثر شات والتقدّم وروتين اليوم.

## التشغيل المحلي

```sh
npm ci
npm run build
python3 -m http.server 61543 --bind 127.0.0.1 --directory out
```

افتح `http://127.0.0.1:61543/ar/` أو `http://127.0.0.1:61543/en/`. شغّل `npm run dev` للتعديل المباشر على المشاهد والصفحات الجديدة. استخدم معاينة `out/` عند مراجعة الصفحات القديمة ومسار الموافقات.

## أين تعدّل

- `src/data/featureStories.ts` يجمع تفاصيل المزايا التي أكّدها صاحب المنتج. `src/data/treeNodes.ts` يربط عناوين الفروع وخطوات الميزات ومساراتها وإحداثياتها. النصوص العامة للغتين في `src/i18n/site.ts`.
- `src/engine/geometry/tree.ts` يحسب مسارات Bézier مرة واحدة ببذرة ثابتة. `src/engine/motion/` يضبط حالة المشهد والكاميرا. `src/engine/rendering/treeCanvas.ts` يدير Canvas ودورة رسم واحدة تتوقف عند السكون أو اختفاء المشهد.
- `src/components/scene/` يربط المشهد بعناوين وروابط HTML. يرسم SVG الشجرة الأساسية عند تعذّر Canvas، وتعمل روابطه العادية مع تعطيل JavaScript.
- `src/components/features/` يجمع رسوم المفاهيم التفاعلية وصور الوجبات المرسومة بـCSS وأمثلة التمارين. يحتفظ `content/{ar,en}/feature-guide.json` بدليل الاستخدام. تُوسم الرسوم باعتبارها توضيحات للمفهوم. تظهر الشروح بحركة كتابة تدعم العربية المتصلة وتخفيف الحركة.
- `src/app/` يحتوي الصفحات والبيانات الوصفية وخريطة الموقع. `src/styles/growth.css` يحتوي الهوية والتخطيط واستجابة الجوال وتقليل الحركة. صور المشاركة في `assets/social/growth-*.jpg`، ويمكن إعادة إنشائها بتشغيل `node scripts/render_growth_social.mjs` أثناء المعاينة.

## التحقق والنشر

```sh
npx playwright install chromium webkit
npm run lint
npm run typecheck
npm run test:browser
npm run check
npm run build:pages
```

يُشغّل اختبار المتصفح على معاينة `out/`. يحدد متغير `ATHAR_PREVIEW_URL` عنوان المعاينة إذا تغيّر المنفذ أو كان الموقع تحت مسار فرعي. ينتج `npm run build:pages` ملفات مضبوطة لمسار `/athar-website/` الحالي. استخدم محتويات `out/` كحزمة GitHub Pages بما فيها `.nojekyll`. يتولى `scripts/export_next.mjs` جمع الصفحات الجديدة والصفحات القديمة في الحزمة. لتعديل نصوص الدعم والصفحات القانونية والأسعار الموروثة، حدّث `content/` ثم شغّل `npm run build:legacy` قبل التصدير.

انظر [ملاحظات الشجرة](docs/growth-tree.md) للمسارات ونتائج التحقق المحلي. توثق [ملاحظات النسخة السابقة](docs/rebuild-notes.md) حماية نقاط الدخول القديمة.
