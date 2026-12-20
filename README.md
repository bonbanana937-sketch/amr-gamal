# موقع عمرو جمال — Amr Gamal Portfolio

موقع شخصي ثابت (HTML + CSS + JS) من غير أي أدوات بناء: تفتح `index.html` ويشتغل.
عربي/إنجليزي بزرار تبديل لغة، متجاوب على الموبايل، وجاهز للنشر على GitHub Pages.

## الملفات

```
index.html                     كل النصوص والأقسام
assets/css/style.css           التصميم (الألوان والخطوط في أول الملف)
assets/js/main.js              تبديل اللغة، الأنيميشن، العدّادات
assets/img/                    حط هنا صورتك الشخصية باسم profile.jpg
.github/workflows/deploy.yml   نشر تلقائي على GitHub Pages
.nojekyll                      عشان GitHub Pages ميعالجش الملفات
CONTENT.md                     قايمة اللي محتاج تكتبه في كل قسم
```

## ١) تعديل المحتوى

كل نص في الموقع مكتوب مرتين: عربي في `<span class="ar">` وإنجليزي في `<span class="en">`.
عدّل الاتنين. الحاجات المعلّمة `[اكتب هنا: ...]` هي اللي محتاجة نصوصك.

### صورتك
الصورة مركّبة بالفعل في الهيرو وقسم "نبذة":
`assets/img/profile.jpg` + `profile.webp` (١٠٠٠×١٢٥٠) و `assets/img/about.jpg` + `about.webp` (٩٠٠×٩٠٠).
لو عايز تغيّرها: بدّل الأربع ملفات بنفس الأسماء ونفس المقاسات، ومش محتاج تلمس الكود.

### رقم الواتساب والإيميل واللينكات
في قسم `id="contact"`:

- `data-placeholder="whatsapp"` → `href="https://wa.me/201234567890"` (دولي بدون +)
- `data-placeholder="email"` → `href="mailto:you@example.com"`
- `data-placeholder="github"` / `linkedin` / `facebook` → حط لينكاتك وامسح `data-placeholder`

ونفس الحاجة في كروت الأعمال: `href="#contact"` بدّله بلينك المشروع.

### الألوان
أول `style.css`:

```css
--gold:#e8b45f;   /* اللون الأساسي */
--bg:#08080b;     /* خلفية الموقع */
--ink:#f3f0ea;    /* لون النص */
```

## ٢) النشر على GitHub Pages

### أ) من الموقع نفسه (أسهل طريقة)

1. github.com → **New repository** → الاسم `amr-gamal` → **Public** → Create.
2. في صفحة الريبو: **Add file → Upload files** → اسحب كل محتويات الفولدر (متنساش فولدر `.github`) → **Commit changes**.
3. **Settings → Pages** → تحت *Build and deployment* → **Source: GitHub Actions**.
4. أول مرة بس: تبويب **Actions** → اختار *Deploy site to GitHub Pages* → **Run workflow**.
5. بعد دقيقة: `https://<username>.github.io/amr-gamal/`

> لو GitHub Actions مش شغال عندك: غيّر **Source** لـ **Deploy from a branch** → `main` → `/ (root)`. الموقع هيشتغل برضه.

### ب) من جهازك

1. نزّل **GitHub Desktop** وسجّل دخول.
2. **File → Add local repository** → اختار فولدر الموقع → **Publish repository** (Public).
3. بعدها أي تعديل: **Commit** ثم **Push**، والنشر بيحصل لوحده.

## ٣) دومين خاص (اختياري)

1. اشتري الدومين (Namecheap أو Cloudflare).
2. **Settings → Pages → Custom domain** → اكتب `amrgamal.com` → Save.
3. عند مزوّد الدومين: `CNAME` للـ `www` يشاور على `<username>.github.io`،
   و 4 سجلات `A` للـ root: `185.199.108.153` · `185.199.109.153` · `185.199.110.153` · `185.199.111.153`
4. فعّل **Enforce HTTPS** بعد ما يظهر الشيك.

## ملاحظات

- مفيش تتبّع ولا كوكيز ولا سيرفر — الموقع كله ملفات ثابتة.
- الفونتس من Google Fonts (تحتاج إنترنت أول مرة بس، وبعدها المتصفح بيكاش).
- تشوفه على جهازك: افتح `index.html` دبل كليك، أو `python3 -m http.server` في الفولدر.
