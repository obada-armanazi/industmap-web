# دليل التصميم — INDUSTMAP

المرجع الموحّد للهوية البصرية عبر كل منتجات Industmap:
**المنصة · الداشبورد · IndustChat · IndustPay · Cargo (لاحقاً)**

> **آخر تحديث:** 2026-07-21
> **القاعدة الأولى:** أي ميزة جديدة تتبع هالملف. لو احتجت لون أو نمط مش موجود هون — ضيفه هون أولاً.

---

## 1. الهوية

**الاسم:** INDUSTMAP (بالإنجليزي: `Industmap`)
**الوصف:** منصة التجارة الصناعية — بتربط المصانع بالتجار والمشترين.
**اللغة:** عربي RTL أساسي (`i18next` بـ `lng: 'ar'`)، ودعم إنجليزي لاحقاً.

**الشعار:** `src/components/Logo/Logo.jsx` — "INDUST**I**MAP" حيث الـ I الوسطى **صفراء ذهبية** والباقي تيل داكن. فيه نسخة mark-only للمساحات الصغيرة (مستطيلان: أصفر + تيل).

**لونا العلامة:** تيل `#174b59` + أصفر ذهبي `#d6c748` — **الاثنان أساسيان**.

**عائلة المنتجات:**

| المنتج | الوصف |
|---|---|
| Industmap | السوق نفسه (منتجات، مصانع، عروض أسعار) |
| Industmap Dashboard | 3 لوحات: مصنع · تاجر · أدمن |
| IndustChat | المساعد الذكي (باقات Free/Plus/Pro/Max) |
| IndustPay | محفظة المصنع والمدفوعات |
| Industmap Cargo | الشحن واللوجستيات (مستقبلاً) |

---

## 2. الألوان

كل الألوان معرّفة بـ `src/index.css` تحت `:root`. **استخدم المتغيرات، مو قيم hex مباشرة.**

> **لون العلامة:** Industmap إلها **لونان أساسيان** — التيل والأصفر الذهبي.
> الاثنين بنفس المرتبة، ولا واحد فيهن ثانوي. التيل بيحمل البنية (خلفيات، هيدر، نص)،
> والأصفر بيحمل الفعل والتمييز (CTA، الشعار، الأرقام، التوهّج). أي شاشة ناقصها
> الأصفر بتحسّها ناقصة هوية.

### 2.1 التيل — اللون الأساسي الأول

| التوكن | القيمة | الاستخدام |
|---|---|---|
| `--color-teal-deep` | `#123f4c` | بداية التدرّجات الداكنة |
| `--color-teal-10` | `#103844` | أغمق درجة، hover |
| `--color-teal-9` | `#174b59` | **الأساسي** — الشعار، الأزرار، الهيدر |
| `--color-teal-8` | `#1c5d70` | تدرّج أفتح |
| `--color-teal-3` | `#2a7f96` | نهاية التدرّجات، بطاقات ثانوية |
| `--color-teal-2` | `#e4f2f5` | خلفيات بطاقات مميزة |
| `--color-teal-1` | `#f0f9fb` | خلفيات فاتحة جداً |

**التدرّج المعياري للأسطح الداكنة:**
```css
background: linear-gradient(135deg, #123f4c 0%, #1c5d70 55%, #2a7f96 100%);
```

### 2.2 الأصفر الذهبي — اللون الأساسي الثاني

| التوكن | القيمة | الاستخدام |
|---|---|---|
| `--color-yellow` | `#d6c748` | **لون العلامة الثاني** — الشعار، أزرار CTA، أرقام البطاقات، التوهّج |
| `--color-gold-2` | `#b8a938` | بداية التدرّج الذهبي |
| `--color-gold` | `#977547` | ذهبي داكن — **للنصوص على خلفية فاتحة** |
| `--color-gold-1` | `#fffdf4` | خلفية ذهبية فاتحة جداً |

```css
background: linear-gradient(90deg, #b8a938, #d6c748); /* زر ذهبي */
```

**وين يظهر الأصفر إلزامياً:**

| المكان | الشكل |
|---|---|
| الشعار | حرف الـ I |
| الفعل الأساسي بأي شاشة | زر CTA متدرّج ذهبي |
| بطاقات الدفع والمحفظة | الشريحة · التاريخ · اسم المُصدر · الوهج الدائري |
| الأسطح الداكنة | وهج ذهبي `rgba(214,199,72,.13)` بالزاوية |
| الحالات المميزة | الشارات (الأكثر طلباً، Pro) · النجوم · التنبيهات |

> ⚠️ **تباين:** الأصفر `#d6c748` على أبيض **ما بيحقق WCAG AA** للنصوص الصغيرة.
> استخدمه كخلفية مع نص داكن، أو `#977547` للنصوص على الفاتح.
> هاد قيد تقني على القراءة فقط — **مو تقليل من مرتبته كلون أساسي**.

### 2.3 ألوان الحالة

| الحالة | النص | الخلفية | الاستخدام |
|---|---|---|---|
| نجاح | `#1b8a5a` | `#e6f5ee` | مبالغ واردة، تأكيد، ارتفاع |
| تحذير | `#8a6a1f` / `#b8860b` | `#fdf6e3` | قيد المعالجة، تنبيه استهلاك |
| خطأ | `#c94b4b` / `#d93636` | `#fbeaea` | فشل، مبالغ صادرة، انخفاض |
| معلومة | `#1c5d70` | `#eef4f6` | حالات محايدة |

### 2.4 الرمادي والأسطح

| التوكن | القيمة | الاستخدام |
|---|---|---|
| `--color-surface-base` | `#ffffff` | خلفية البطاقات |
| `--bg-app` | `#f4f8fa` / `#eef3f8` | خلفية الصفحة |
| `--line` | `#e4ebee` | **الحد المعياري** |
| `--color-gray-3` | `#f5f5f5` | خلفيات ثانوية |
| `--color-gray-4` | `#e8e8e8` | حدود ثانوية |
| `--color-text-primary` | `#17303a` / `#262626` | العناوين والنص الأساسي |
| `--color-text-secondary` | `#5c6f76` / `#595959` | نص ثانوي |
| `--color-text-muted` | `#97a5aa` / `#8c8c8c` | تسميات، نص خافت |
| `--color-text-inverse` | `#ffffff` | نص على داكن |

### 2.5 ألوان باقات IndustChat

كل باقة إلها لونها، وبيسري على **كل عناصر صفحتها** (الحدود، الأزرار، التوهّج، الأيقونات) عبر متغيّرين:

| الباقة | `--ac1` | `--ac2` |
|---|---|---|
| PLUS | `#0f7f9c` | `#28a8c4` |
| PRO | `#b3841c` | `#dbab3e` |
| MAX | `#c25f2e` | `#e08a4a` |

```jsx
<div className="checkout-page" style={{ '--ac1': plan.ac1, '--ac2': plan.ac2 }}>
```

```css
.btn { background: linear-gradient(90deg, var(--ac1), var(--ac2)); }
.card:hover { box-shadow: 0 0 40px color-mix(in srgb, var(--ac1) 24%, transparent); }
```

### 2.6 ألوان الشركاء

| الجهة | الألوان | ملاحظة |
|---|---|---|
| Paymera | `#4ec27a` أخضر · `#16143a` كحلي · `#2f7d4f` زيتي | بطاقة Paymera فقط |
| شام كاش | من الشعار (أزرق/تركوازي) | خلفية بيضاء ثابتة |
| Visa / Mastercard / Amex / UnionPay | ألوانها الرسمية | شرائح بيضاء |

> **قاعدة:** شعارات الجهات الخارجية تبقى بألوانها الرسمية على خلفية بيضاء —
> **ممنوع** تصبغها بألوان الواجهة حتى لو كان الخيار مُحدد.

---

## 3. الخطوط

| المتغير | الخط | الاستخدام |
|---|---|---|
| `--sans` | `'Cairo', system-ui, sans-serif` | **كل النصوص** عربي وإنجليزي |
| `--heading` | `'Cairo'` | العناوين |
| — | `'Poppins', Arial` | **الأرقام فقط** — المبالغ، بطاقات الدفع، الإحصاءات، المؤقتات |
| `--mono` | `ui-monospace, Consolas` | أكواد مرجعية، IBAN، أرقام حسابات |

```html
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
```

### أحجام الخط

| العنصر | الحجم | الوزن |
|---|---|---|
| عنوان صفحة (h1) | 27-34px | 800 |
| عنوان قسم (h2) | 21-25px | 800 |
| عنوان بطاقة (h3) | 15-17px | 800 |
| نص أساسي | 14-15px | 400-600 |
| نص ثانوي | 12.5-13.5px | 600 |
| تسمية / شارة | 11-12px | 700-800 |
| أرقام كبيرة (Poppins) | 26-44px | 600-700 |

**الجذر:** 18px · 16px تحت 1024px · `line-height: 145%` · `letter-spacing: 0.18px`

---

## 4. المسافات والزوايا والظلال

### الزوايا

| التوكن | القيمة | الاستخدام |
|---|---|---|
| `--radius-sm` | `4px` | عناصر صغيرة |
| `--radius-md` | `8px` | أزرار، حقول |
| `--radius-lg` | `10-12px` | حقول الإدخال |
| `--radius-xl` | `14-16px` | البطاقات |
| — | `20-26px` | بطاقات كبيرة، نوافذ، bottom sheets |
| `--radius-full` | `999px` | أزرار دائرية، شارات، حبوب |

### الظلال

```css
/* بطاقة عادية */          box-shadow: 0 4px 14px rgba(23, 48, 58, 0.05);
/* بطاقة مرفوعة (hover) */  box-shadow: 0 16px 34px rgba(23, 48, 58, 0.09);
/* نافذة منبثقة */          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.3);
/* بطاقة داكنة */           box-shadow: 0 20px 40px rgba(28, 93, 112, 0.35);
/* توهّج بلون الباقة */      box-shadow: 0 0 40px color-mix(in srgb, var(--ac1) 30%, transparent);
```

---

## 5. المكوّنات

### 5.1 الأزرار

```css
/* أساسي */
background: linear-gradient(135deg, #123f4c, #1c5d70);
color: #fff; padding: 14px 32px; border-radius: 12px;
font-size: 14.5px; font-weight: 700;

/* ذهبي (CTA) */
background: linear-gradient(90deg, #b8a938, #d6c748); color: #1a1a1a;

/* ثانوي (outline) — بيمتلئ عند hover */
background: #fff; border: 1.5px solid #1c5d70; color: #1c5d70;

/* خافت */
background: #f1f5f7; color: #5c6f76;
```

**قواعد:** ارتفاع 44-50px (46px+ للمس) · `transition: .18s` · `translateY(-2px)` عند hover · `opacity: .5` عند التعطيل.

### 5.2 البطاقات

```css
background: #fff;
border: 1px solid #e4ebee;
border-radius: 16px;
padding: 20px 22px;
```

**بطاقة بإطار متدرّج** (للعناصر المميزة — الباقة المختارة، ملخص الطلب):
```css
border: 1.5px solid transparent;
background:
  linear-gradient(165deg, #fff, rgba(255,255,255,.92)) padding-box,
  linear-gradient(150deg, var(--ac1), var(--ac2)) border-box;
```

### 5.3 الحقول

```css
height: 44-52px;
border: 1.5px solid #e4ebee;
border-radius: 10-14px;
padding: 0 14px;
font-size: 14-15px;

/* focus */
border-color: var(--ac1, #1c5d70);
box-shadow: 0 0 0 3px color-mix(in srgb, var(--ac1) 12%, transparent);

/* خطأ */
border-color: #c94b4b;
```

### 5.4 الشارات

```css
font-size: 11-12px; font-weight: 700-800;
padding: 3px 11px; border-radius: 999px;
/* نجاح #e6f5ee/#1b8a5a · تحذير #fdf6e3/#8a6a1f · خطأ #fbeaea/#c94b4b */
```

### 5.5 الزجاج (Glassmorphism)

```css
/* فاتح — فوق خلفية فاتحة */
background: rgba(255, 255, 255, 0.78);
backdrop-filter: blur(16px);
border: 1px solid rgba(255, 255, 255, 0.9);

/* داكن — فوق فيديو أو صورة داكنة */
background: rgba(11, 26, 33, 0.62);
backdrop-filter: blur(14px);
border: 1px solid rgba(255, 255, 255, 0.12);
```

### 5.6 بطاقة الدفع (`PaymentCard`)

نسبة 380×240 (`aspect-ratio: 380/240`)، كل القياسات **نِسَب مئوية** حتى تتجاوب.

- **الوجه:** اسم المُصدر فوق يسار · شعار الشبكة فوق يمين · شريحة ذهبية · الرقم · الاسم تحت يسار · VALID THRU تحت يمين
- **الظهر:** شريط أسود · شريط توقيع مخطط · خانة CVV بيضا · شعار
- **القلب 3D:** `perspective: 1400px` + `transform-style: preserve-3d` + `backface-visibility: hidden` · 620ms
- **نسختان:** `brand="industmap"` (تيل/ذهبي) · `brand="paymera"` (أخضر/زيتي)

### 5.7 محفظة IndustPay

جيب جلدي مع بطاقتين طالعتين منه:
```css
/* الجيب */
background: linear-gradient(180deg, #1f6b80, #1c5d70 45%, #123f4c);
box-shadow: inset 0 2px 0 rgba(255,255,255,.22), inset 0 -14px 26px rgba(0,0,0,.16);
/* الخياطة */
inset: 7px; border: 1.6px dashed rgba(255,255,255,.28); border-radius: 14px;
```

---

## 6. الحركة

| الغرض | المدة | المنحنى |
|---|---|---|
| تفاعل (hover، focus) | 150-200ms | `ease` |
| ظهور عنصر | 400-500ms | `cubic-bezier(.2,.9,.3,1)` |
| قلب بطاقة 3D | 620ms | `cubic-bezier(.4,.15,.2,1)` |
| اهتزاز الخطأ | 430ms | `cubic-bezier(.36,.07,.19,.97)` |
| تعبئة شريط | 600-700ms | `cubic-bezier(.2,.9,.3,1)` |
| رسم علامة صح | 520ms | `ease-out` + `stroke-dashoffset` |

```css
@keyframes rise {
  from { opacity: 0; transform: translateY(16px); }
}
```

**قواعد:**
- حرّك `transform` و`opacity` فقط — لا `width`/`height`/`top`/`left`
- تدرّج التأخير 0.12-0.14s بين عناصر القائمة (`--d`)
- استخدم `IntersectionObserver` مع كلاس `.reveal` للظهور مع السكرول

### احترام تقليل الحركة — إلزامي بكل ملف فيه حركة

```css
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
  .reveal { opacity: 1; }
}
```

---

## 7. الأيقونات

- **المصدر:** `src/components/Icons/Icons.jsx` — SVG خطية موحّدة
- **النمط:** `fill: none` · `stroke: currentColor` · `stroke-width: 1.7-1.9` · أطراف وزوايا دائرية
- **المقاسات:** 14px (داخل نص) · 16-18px (أزرار) · 20-22px (بطاقات) · 40px+ (حالات فارغة)
- **اللون:** يرث من الحاوي عبر `currentColor`
- **بملفات HTML المستقلة:** SVG sprite بأعلى الملف مع `<use href="#i-name" />`

> ❌ **ممنوع الإيموجي كأيقونات** بالواجهات النهائية.

---

## 8. الاتجاه (RTL)

كل الواجهات `dir="rtl"` افتراضياً.

```css
/* استخدم الخصائص المنطقية */
margin-inline-start · padding-inline-end · border-inline-start
inset-inline-start · text-align: start
```

**استثناءات تبقى LTR:** أرقام البطاقات · IBAN · البريد · الهواتف · الأكواد المرجعية · شعارات الشبكات

```jsx
<code dir="ltr">f8c39808f92441c556ae4bf9</code>
```

---

## 9. نقاط الكسر

| النقطة | الهدف |
|---|---|
| `1024px` | تابلت — تقليل الأعمدة، الخط الجذري 16px |
| `900px` | تابلت صغير — إخفاء السايدبار، شبكات لعمودين |
| `640px` | جوال — عمود واحد، أزرار كامل العرض |
| `560px` | جوال صغير — تكديس كامل |

**قواعد الجوال:**
- لمس ≥44px بكل عنصر تفاعلي
- الأقسام البارزة full-bleed (بدون هوامش ولا زوايا)
- الجداول → قوائم بطاقات
- `overflow-x: hidden; max-width: 100vw` بالجذر
- شريط تنقل سفلي ثابت + FAB للإجراء الأساسي

---

## 10. اللهجة والكتابة

- **اللهجة:** شامية واضحة ومباشرة — "منجهّزلك" مش "سيتم التجهيز"
- **الأزرار:** فعل واضح — "ابدأ الآن" · "تأكيد الاشتراك" · "تحميل الفاتورة"
- **الأخطاء:** السبب + الحل — "المبلغ أكبر من رصيدك المتاح" مش "خطأ"
- **الأرقام:** إنجليزية دايماً (`1,240` مش `١٬٢٤٠`) · العملة قبل الرقم (`$50`)
- **التواريخ:** `toLocaleDateString('ar-EG')`

---

## 11. الصفحات

| المسار | الصفحة | الوصف |
|---|---|---|
| `/` | Splash | شاشة البداية |
| `/auth` | Auth | تسجيل / إنشاء حساب (بطاقة عائمة + صورة) |
| `/home` | Home | الرئيسية (هيرو 1320×750 + تبويبات وبحث) |
| `/search` | Search | نتائج البحث |
| `/onboarding` | Onboarding | 4 خطوات: ترحيب → الاسم → الدور → التخصيص |
| `/features` | Features | مزايا IndustChat |
| `/chat` | Chat | IndustChat كامل الشاشة |
| `/account/subscription` | Subscription | الباقات والاستهلاك (light mode + خلفية 3D) |
| `/account/checkout` | Checkout | الدفع بخطوتين + بطاقة تفاعلية |
| `*` | NotFound | 404 |

**ملفات HTML مستقلة** (نماذج للداشبورد):
- `src/assets/industmap_factory_finance.html` — ماليات المصنع (ويب)
- `src/assets/industmap_factory_finance_mobile.html` — نفسها (جوال)
- `src/assets/industmap_card_mockup.html` — مرجع بطاقة الدفع

---

## 12. الأصول

```
src/assets/
├── logo/
│   ├── icon.png                 # أيقونة العلامة (مربعة)
│   ├── logo-light.png           # للخلفيات الداكنة
│   ├── logo-dark.png            # للخلفيات الفاتحة
│   ├── industchat-dark-logo.png
│   ├── sham-cash.jpg            # شعار شام كاش
│   └── paymera-logo.jpg         # شعار Paymera
├── payment-photos/
│   └── sham-cash.jpeg           # QR حساب شام كاش
└── web-photos/
    ├── hero.png                 # هيرو الرئيسية
    ├── signUp.png               # صورة التسجيل
    ├── ai-sub.png               # خلفية داكنة
    ├── full-subPage.png         # خلفية داكنة كاملة
    └── sub-light.png            # خلفية فاتحة (المستخدمة حالياً)
```

---

## 13. قواعد غير قابلة للتفاوض

1. **Cairo لكل النصوص** — Poppins للأرقام فقط
2. **أيقونات SVG خطية** — لا إيموجي بالواجهات النهائية
3. **RTL بالخصائص المنطقية** — لا `left`/`right` مباشرة
4. **`prefers-reduced-motion`** بكل ملف فيه حركة
5. **شعارات الجهات الخارجية** بألوانها الرسمية على خلفية بيضاء
6. **لا نعرض رقم بطاقة كامل أبداً** — آخر 4 أرقام فقط، بأي مكان (شاشة، فاتورة، سجل)
7. **حرّك `transform`/`opacity`** فقط
8. **لمس ≥44px** عالجوال
9. **البيانات التجريبية تُعلّم بوضوح** — شارة "تجريبي" على أي رقم غير حقيقي
10. **الألوان من التوكنات** — لا hex مباشر بالمكوّنات الجديدة

---

## 14. مرجع سريع

```css
:root {
  /* أساسي 1 — التيل */
  --teal-deep: #123f4c;
  --teal-9:    #174b59;
  --teal-8:    #1c5d70;
  --teal-3:    #2a7f96;

  /* أساسي 2 — الأصفر الذهبي */
  --gold:      #d6c748;
  --gold-2:    #b8a938;
  --gold-text: #977547;

  /* نص */
  --ink:   #17303a;
  --muted: #5c6f76;
  --soft:  #97a5aa;

  /* أسطح */
  --bg:   #f4f8fa;
  --card: #ffffff;
  --line: #e4ebee;

  /* حالات */
  --ok:   #1b8a5a;  --ok-bg:   #e6f5ee;
  --warn: #8a6a1f;  --warn-bg: #fdf6e3;
  --err:  #c94b4b;  --err-bg:  #fbeaea;

  /* خطوط */
  --sans: 'Cairo', system-ui, sans-serif;
  --nums: 'Poppins', Arial, sans-serif;
}
```

---

## 15. متروك للمستقبل

- **الوضع الغامق:** التهيئة موجودة بـ `index.css` عبر `prefers-color-scheme` بس معظمها من قالب Vite الافتراضي ومش مطبقة على توكنات Industmap. لو بدك dark mode حقيقي، لازم متغيّر داكن مقابل لكل توكن براند.
- **توحيد المسارات:** `src/utils/constants.js` (`ROUTES`) بيعرّف `/login`, `/register`, `/products` — مختلفة عن المستخدمة فعلياً بـ `routes/index.jsx`. يفضّل توحيدهم.
- **مكتبة رسوم بيانية:** حالياً كل الرسوم SVG مكتوبة يدوياً (ما في `recharts`/`chart.js` بالمشروع). لو زادت الحاجة، القرار يتوثّق هون.
