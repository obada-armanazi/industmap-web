# متطلبات نظام الدفع — اشتراكات IndustChat

**المشروع:** Industmap — نظام دفع اشتراكات IndustChat (Plus / Pro / Max)
**الكيان:** شركة مسجلة بالإمارات — الحسابات إماراتية بالكامل
**التاريخ:** 2026-07-21
**الحالة:** جاهز للتنفيذ — يُسلَّم لمبرمج الباك اند (Laravel)

---

## 1. القرار المعتمد

| الطريقة | الدور | التجديد |
|---|---|---|
| **Stripe (الإمارات)** | الطريقة الأساسية — بطاقات Visa/Mastercard + Apple Pay/Google Pay | تلقائي عبر Stripe Billing |
| **تحويل بنكي** | للسوق المحلي / من ما معه بطاقة | يدوي — رفع إيصال + موافقة أدمن |
| **شام كاش** | للسوق السوري | يدوي — رفع إيصال + موافقة أدمن |
| **Paymera** | بوابة سورية للبطاقات البنكية المحلية (مو Visa/Mastercard) — API من الشركة | تلقائي عبر رد الـ API |
| Ziina | مؤجلة — خيار محلي إماراتي لاحقاً (API تبعها للدفعات لمرة وحدة، ما بتدعم التجديد التلقائي) | — |

**مبدأ أمان غير قابل للنقاش:** ما منستقبل ولا منخزّن أي بيانات بطاقة على سيرفراتنا إطلاقاً. Stripe Checkout بيستضيف صفحة إدخال البطاقة عندهم — منحنا بس منوجّه المستخدم ومنستقبل النتيجة عبر Webhooks.

---

## 2. جداول قاعدة البيانات

> إضافة على الجداول الموجودة بمستند المتطلبات الرئيسي (`industchat_plans`, `industchat_subscriptions`, `industchat_usage_daily`).

### 2.1 `industchat_payments`

| العمود | النوع | ملاحظات |
|---|---|---|
| id | bigint PK | |
| user_id | FK → users | |
| plan_id | FK → industchat_plans | الباقة المطلوبة |
| billing_cycle | enum: monthly, annual | السنوي = 10 أشهر (شهرين مجاناً) |
| amount | decimal | بالدولار (أو AED حسب قرار التسعير النهائي) |
| currency | string(3) | USD / AED |
| method | enum: stripe, bank_transfer, sham_cash | |
| status | enum: pending, awaiting_review, paid, rejected, refunded, canceled | انظر دورة الحياة §3 |
| stripe_session_id | string, nullable | لدفعات Stripe |
| stripe_subscription_id | string, nullable | اشتراك Stripe المتكرر |
| receipt_path | string, nullable | مسار ملف الإيصال (تحويل يدوي) |
| receipt_uploaded_at | timestamp, nullable | |
| reviewed_by | FK → users, nullable | الأدمن يلي راجع |
| reviewed_at | timestamp, nullable | |
| rejection_reason | text, nullable | بيظهر للمستخدم |
| created_at / updated_at | | |

### 2.2 تعديلات على `industchat_subscriptions`

إضافة أعمدة: `stripe_customer_id` (nullable)، `stripe_subscription_id` (nullable)، `billing_cycle`، `current_period_end` (تاريخ نهاية الفترة المدفوعة — للتحويل اليدوي بينحسب يدوياً: شهر أو 10 أشهر من تاريخ الموافقة).

---

## 3. دورة حياة الدفعة

### 3.1 تحويل يدوي (بنكي / شام كاش)

```
pending ──(رفع الإيصال)──▶ awaiting_review ──(موافقة أدمن)──▶ paid ⇒ تفعيل الاشتراك فوراً
                                   │
                                   └──(رفض أدمن + سبب)──▶ rejected ⇒ إشعار للمستخدم + إمكانية إعادة الرفع
```

**الكود المرجعي (إلزامي):** كل دفعة بتاخد كود فريد بصيغة `IND-XXXXX` (أحرف/أرقام بدون التباس 0/O و1/I) بينولد بالباك اند مع إنشاء الدفعة، وبيظهر للمستخدم بصفحة الدفع مع تعليمات يحطه بملاحظة/بيان التحويل. شاشة الأدمن بتعرض الكود جنب كل إيصال ⇒ المطابقة بثواني بدل التخمين. عمود إضافي بجدول `industchat_payments`: `reference_code` (string, unique, indexed).

**حساب شام كاش الرسمي:** `f8c39808f92441c556ae4bf96408024d` — باسم **زياد عبدالحميد أرمنازي**. يُعرض بصفحة الدفع مع رمز QR (`src/assets/logo/sham-cash-qr.png`) وزر نسخ للرقم. مفضّل يرجع من `GET /checkout/config` بدل ما يكون ثابت بالكود، حتى يتغيّر من لوحة الأدمن.

**Paymera (بطاقات بنكية سورية):**
- بوابة سورية — بتقبل البطاقات البنكية المحلية فقط (مو Visa/Mastercard).
- التكامل عبر API من الشركة: `POST /api/payments/paymera/charge` بالباك اند بيتواصل مع Paymera.
- ⚠️ **إلزامي:** بيانات البطاقة ما بتنخزّن ولا بتنسجّل بالـ logs عنا إطلاقاً — بس بتنمرّر للبوابة. الأفضل (إذا Paymera بتدعمها) نستخدم صفحة الدفع المستضافة تبعهم بدل ما نجمع البيانات بنموذج عنا.
- المطلوب من الشركة قبل التنفيذ: مفاتيح API (اختبار وإنتاج)، توثيق الـ endpoints، آلية الـ webhook لتأكيد الدفع، وسياسة الاسترجاع.

**عملة شام كاش:** الأسعار بالدولار. إذا المستخدم رح يحوّل بالليرة السورية، سعر الصرف المعتمد بيتحدد من الأدمن بإعدادات النظام (`sham_cash_usd_rate` — بيرجع ضمن `GET /checkout/config` مع المبلغ المحسوب بالليرة). ممنوع يكون سعر الصرف hardcoded — بيتغير باستمرار.

- عند `paid`: تحديث `industchat_subscriptions` (الباقة الجديدة + `current_period_end`) بنفس الـ transaction.
- قبل انتهاء `current_period_end` بـ 3 أيام: إشعار للمستخدم ليجدد يدوياً. بعد الانتهاء بدون تجديد: رجوع تلقائي لباقة Free (مع فترة سماح يوم واحد).

### 3.2 Stripe (تلقائي)

```
المستخدم بصفحة الدفع ──▶ POST /checkout ──▶ إنشاء Stripe Checkout Session ──▶ redirect لصفحة Stripe
Stripe Webhook: checkout.session.completed ──▶ status=paid + تفعيل الاشتراك
Stripe Webhook: invoice.paid (كل تجديد) ──▶ تمديد current_period_end
Stripe Webhook: invoice.payment_failed ──▶ إشعار المستخدم (Stripe بيعيد المحاولة لحاله)
Stripe Webhook: customer.subscription.deleted ──▶ رجوع لباقة Free بنهاية الفترة المدفوعة
```

---

## 4. الـ Endpoints المطلوبة

كل الـ endpoints خلف `auth:sanctum` إلا الـ webhook.

### 4.1 للمستخدم

| Method | المسار | الوظيفة |
|---|---|---|
| GET | `/api/industchat/checkout/config` | تفاصيل الحسابات (بنك/شام كاش) + الباقات والأسعار — حتى ما تكون hardcoded بالفرونت |
| POST | `/api/industchat/checkout` | body: `plan_id, billing_cycle, method`. لو stripe: بيرجع `checkout_url` للتحويل. لو تحويل يدوي: بينشئ payment بحالة pending وبيرجع `payment_id` |
| POST | `/api/industchat/payments/{id}/receipt` | multipart: ملف الإيصال (jpg/png/pdf ≤ 10MB) ⇒ status=awaiting_review |
| GET | `/api/industchat/payments/mine` | سجل دفعات المستخدم وحالاتها |

### 4.2 للأدمن (خلف صلاحية admin)

| Method | المسار | الوظيفة |
|---|---|---|
| GET | `/api/admin/payments?status=awaiting_review` | قائمة الدفعات المنتظرة مع رابط الإيصال |
| POST | `/api/admin/payments/{id}/approve` | ⇒ paid + تفعيل الاشتراك + إشعار المستخدم |
| POST | `/api/admin/payments/{id}/reject` | body: `reason` ⇒ rejected + إشعار المستخدم |

### 4.3 Webhook

| Method | المسار | ملاحظات |
|---|---|---|
| POST | `/api/webhooks/stripe` | **إلزامي:** التحقق من توقيع `Stripe-Signature` بالـ webhook secret. معالجة idempotent (تخزين event id ورفض المكرر) |

---

## 5. إعداد Stripe (خطوات لمرة وحدة)

1. حساب Stripe على الكيان الإماراتي، تفعيل Billing.
2. إنشاء 3 Products (Plus/Pro/Max) ولكل واحد Price شهري ($20/$50/$100) وPrice سنوي (×10).
3. Checkout Session بوضع `mode=subscription` مع `success_url` و`cancel_url` على صفحتنا `/account/checkout`.
4. تفعيل Customer Portal (المستخدم بيدير بطاقته وإلغاءه بنفسه) — رابط "إدارة الدفع" بصفحة الاشتراك.
5. تسجيل الـ webhook endpoint وتخزين الـ secret بالـ env.

**env المطلوبة:** `STRIPE_KEY`, `STRIPE_SECRET`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PLUS_MONTHLY`, `STRIPE_PRICE_PLUS_ANNUAL`, ... (6 price IDs)

---

## 6. ربط الفرونت اند (جاهز — بينتظر الباك)

صفحة `/account/checkout` مبنية بالكامل (اختيار طريقة، تفاصيل حسابات مع نسخ، رفع إيصال، ملخص). التعديلات المطلوبة لما يجهز الباك:

- جلب تفاصيل الحسابات والأسعار من `GET /checkout/config` بدل الثوابت.
- زر "تأكيد الاشتراك": stripe ⇒ redirect لـ `checkout_url`؛ يدوي ⇒ `POST /checkout` ثم رفع الإيصال ثم شاشة النجاح الموجودة.
- صفحة `/account/subscription`: جلب الباقة الحالية والاستهلاك من الـ API بدل الـ mock (موثّق أصلاً بتعليقات بالكود).

---

## 7. الأمان والالتزامات

- لا بيانات بطاقات على سيرفراتنا (Stripe Checkout المستضاف) ⇒ نطاق PCI بالحد الأدنى (SAQ A).
- التحقق من توقيع كل webhook + idempotency.
- ملفات الإيصالات بتخزين خاص (مو public) — الوصول عبر رابط موقّع للأدمن فقط.
- rate limit على رفع الإيصالات (منع سبام).
- سجل تدقيق (audit log) لكل موافقة/رفض: مين، إيمتى، شو.

---

## 8. ترتيب التنفيذ المقترح للمبرمج

| # | الشغلة | تقدير |
|---|---|---|
| 1 | جدول payments + التحويل اليدوي كامل (checkout, receipt, admin approve/reject, تفعيل) | 2-3 أيام |
| 2 | ربط الفرونت بالتحويل اليدوي وتجربة الرحلة كاملة | يوم |
| 3 | إعداد Stripe + Checkout Session + Webhooks | 2-3 أيام |
| 4 | Customer Portal + إشعارات انتهاء/فشل التجديد | يوم-يومين |

> التحويل اليدوي أولاً عمداً — بيفتح الدخل فوراً حتى لو تأخر إعداد حساب Stripe (توثيق الشركة عند Stripe ممكن ياخد أيام).
