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

- `src/data/featureStories.ts` يجمع تفاصيل المزايا التي أكّدها صاحب المنتج. `src/data/treeNodes.ts` يربط عناوين الفروع وخطوات الميزات ومساراتها. النصوص العامة للغتين في `src/i18n/site.ts`.
- `scripts/render_botanical_art.mjs` يرسم الشجرة الكاملة والأوراق والعشب بخامة واحدة في `assets/space/`. إحداثيات اتصال الأغصان مشتركة مع الواجهة في `src/data/botanicalGeometry.json`.
- `scripts/render_branch_stories.mjs` يصدر صور الرسوم الموجودة في الموقع باللغتين إلى `assets/space/stories/`. شغّله بعد فتح خادم التطوير، أو حدّد `ATHAR_PREVIEW_URL`. ثم شغّل البناء لنقل الصور إلى المعاينة.
- `src/components/scene/` يربط الشجرة والأغصان بروابط HTML. يحتوي `src/styles/orbital-scene.css` على حركة الكاميرا والسماء وظهور الصور. تتحرك الشهب الذهبية تلقائيًا وفق إعداد تقليل الحركة، ويظل دليل النصوص متاحًا عند تعطيل JavaScript.
- `src/components/features/` يجمع رسوم المفاهيم التفاعلية وصور الوجبات المرسومة بـCSS وأمثلة التمارين. يحتفظ `content/{ar,en}/feature-guide.json` بدليل الاستخدام. تُوسم الرسوم باعتبارها توضيحات للمفهوم. تظهر الشروح بحركة كتابة تدعم العربية المتصلة وتخفيف الحركة.
- `src/app/` يحتوي الصفحات والبيانات الوصفية وخريطة الموقع. `src/styles/growth.css` يحتوي الهوية والتخطيط واستجابة الجوال وتقليل الحركة. صور المشاركة في `assets/social/growth-*.jpg` تُلتقط من الصفحة الرئيسية نفسها: شغّل `npm run build` واعرض `out/`، ثم `ATHAR_PREVIEW_URL=<العنوان> node scripts/render_growth_social.mjs` (يحتاج `sips` في macOS)، ثم أعد البناء. بعد كل إعادة التقاط ارفع رقم `?v=` في `src/app/[lang]/[[...route]]/page.tsx` و`scripts/site_components.py` حتى تجلب ديسكورد وواتساب الصورة الجديدة.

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
