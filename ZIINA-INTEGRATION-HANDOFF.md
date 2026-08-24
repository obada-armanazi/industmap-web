# Ziina integration handoff

هذا الملف يوثّق تعديلات Ziina المنفذة على النسخة القديمة كي يُعاد تطبيقها على النسخة الجديدة من المشروع.

## المطلوب النهائي

- استبدال خيار Stripe في صفحة اشتراكات `Checkout` بخيار Ziina فعّال.
- الدفع عبر Ziina بعملة AED حصراً.
- تحويل السعر من USD إلى AED بسعر ثابت `1 USD = 3.6725 AED`.
- إضافة رسوم Ziina بنسبة `2.75%` فوق سعر الاشتراك.
- عرض الإجمالي بالدرهم وتحته الإجمالي بالدولار.
- عرض ملاحظة: `بوابة الدفع متاحة حالياً بالدرهم الإماراتي فقط.`
- إرسال المبلغ إلى Ziina بالفلس: `Math.round(totalAed * 100)`.
- عدم وضع Ziina bearer token داخل React أو أي متغير `VITE_`.

## ملفات أضيفت

- `src/assets/logo/ziina-logo.png`: شعار Ziina الذي أرسله المستخدم.
- `src/services/ziina.js`: إنشاء Payment Intent عبر n8n مؤقتاً أو backend كـ fallback.
- `src/pages/Checkout/ZiinaResult.jsx`: صفحة موحدة لنتائج success/cancelled/failed.
- `src/pages/Checkout/ZiinaResult.css`: تصميم صفحات النتائج بخلفية فاتحة متحركة، من دون صورة خلفية.
- `.env.example`: أمثلة متغيرات Ziina.
- `n8n-ziina-curl.md`: إعداد HTTP Request الخاص بـ n8n.

## ملفات عُدلت

- `src/pages/Checkout/Checkout.jsx`
- `src/pages/Checkout/Checkout.css`
- `src/routes/index.jsx`
- `Backend-Handoff.md`
- `.env`

## إعداد البيئة الحالي

```env
VITE_ZIINA_N8N_WEBHOOK_URL=https://n8n.teknovex.io/webhook/e90c5706-b2ba-4714-adf0-9eedda2b40e1
VITE_ZIINA_TEST_MODE=true
```

يبقى `VITE_ZIINA_TEST_MODE=true` أثناء الاختبار كي لا تُخصم أموال حقيقية. عند الإطلاق الفعلي يصبح `false` بعد التحقق من حساب Ziina والـ webhook.

## خدمة Ziina

`src/services/ziina.js` تقرأ `VITE_ZIINA_N8N_WEBHOOK_URL`. عند وجوده ترسل body إلى n8n بواسطة Axios عادي. عند عدم وجوده تستخدم backend endpoint:

```text
POST /v1/payments/ziina/payment-intent
```

الـ backend الكامل المتوقع هو:

```text
https://api.industmap.com/api/v1/payments/ziina/payment-intent
```

## Payload المرسل

```json
{
  "amount": "الإجمالي بالدرهم مضروباً بـ 100",
  "currency_code": "AED",
  "message": "اسم الاشتراك",
  "success_url": ".../payment/ziina/success?...&payment_intent_id={PAYMENT_INTENT_ID}",
  "cancel_url": ".../payment/ziina/cancelled?...",
  "failure_url": ".../payment/ziina/failed?...",
  "test": true,
  "expiry": "Unix timestamp milliseconds بعد 30 دقيقة",
  "allow_tips": false
}
```

بعد استجابة n8n تقرأ الواجهة `redirect_url` وتحوّل العميل إلى Ziina.

## إعداد n8n

التدفق:

```text
Webhook POST -> HTTP Request Ziina -> Respond to Webhook
```

Production webhook:

```text
https://n8n.teknovex.io/webhook/e90c5706-b2ba-4714-adf0-9eedda2b40e1
```

HTTP Request:

```text
POST https://api-v2.ziina.com/api/payment_intent
Authorization: Bearer <ZIINA_TOKEN stored in n8n credentials>
Content-Type: application/json
Body Content Type: JSON
Body expression: ={{ $json.body }}
```

Webhook node يجب أن يكون `Respond: Using Respond to Webhook Node`. عقدة Respond تعيد `First Incoming Item`. CORS يسمح بدومين الموقع، وكان `*` مقبولاً للاختبار فقط.

## طرق الدفع والشعارات

- خيار `card/Stripe` في مصفوفة `METHODS` استُبدل بخيار `ziina` غير معطل.
- خيار Ziina يعرض الشعار المرسل.
- تحته تظهر شعارات Visa وMastercard وAMEX وApple Pay وGoogle Pay.

## صفحات نتيجة الدفع

أضيف route:

```text
/payment/ziina/:status
```

والحالات:

- `/payment/ziina/success`
- `/payment/ziina/cancelled`
- `/payment/ziina/failed`

كل الصفحات بدون صورة خلفية. الخلفية تدرّج فاتح مع glow متحرك وشبكة خفيفة، والكرت والشعار عليهما دخول بسيط. يوجد دعم `prefers-reduced-motion`.

## فاتورة PDF

قبل الانتقال إلى Ziina تُحفظ بيانات الفاتورة في:

```text
sessionStorage key: ziina_pending_invoice
```

زر `تنزيل الفاتورة PDF` يظهر في حالة `success` فقط، ولا يظهر في cancelled أو failed. الفاتورة تحتوي:

- رقم Payment Intent.
- التاريخ.
- بيانات العميل والعنوان.
- الاشتراك ودورة الفوترة.
- سعر الاشتراك بالدولار.
- رسوم Ziina 2.75%.
- الإجمالي بالدولار.
- الإجمالي المدفوع بالدرهم.

الزر يفتح نسخة طباعة A4 ويشغّل نافذة الطباعة ليختار العميل `Save as PDF`.

## ملاحظة أمان قبل الإطلاق

صفحة success وحدها ليست إثبات دفع. قبل الإنتاج يجب إضافة Ziina webhook والتحقق من أن Payment Intent أصبح `completed`، ثم تفعيل الاشتراك وإصدار الفاتورة الرسمية من backend. لا يُسمح بتفعيل الاشتراك اعتماداً على فتح success URL فقط.

## ملاحظات تحقق سابقة

- ملفات Ziina الجديدة اجتازت ESLint.
- البناء الكامل للنسخة القديمة كان متوقفاً بسبب conflict markers قديمة وغير مرتبطة بالتعديل في `ChatWidget.css` و`VoiceMode.css`، إضافة إلى lint errors قديمة في ملفات أخرى.
