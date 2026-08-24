# تسليم الباك اند — المستند الموحّد

**الغرض:** كل يلي بيحتاجه مبرمج الباك اند (Laravel) ليبني الـ API، مع خريطة ربط دقيقة بالفرونت.
**التاريخ:** 2026-07-22

---

## 1. المستندات المرجعية (اقرأها بالترتيب)

| # | الملف | يغطي |
|---|---|---|
| 1 | **`IndustChat-AI-Backend-Requirements.md`** | **المستند الرئيسي للـ AI:** كل القدرات (شات/صوت/رؤية/توليد صور/فيديو/مستندات/جلسة حية)، أدوات بيانات المنصة، الباقات وبوابة الميزات، الأونبوردنغ، الاستهلاك وقائمة الحساب، داشبورد الأدمن، الأمان |
| 2 | `IndustChat-Payments-Requirements.md` | دفع الاشتراكات: Stripe + تحويل يدوي (بنك/شام كاش) + Paymera، جداول payments، الكود المرجعي، الـ webhooks |
| 3 | `IndustPay-Wallet-Requirements.md` | المحفظة: دفتر القيود المزدوجة، طلبات السحب، النزاعات، شاشات الأدمن |

هاد المستند بيكمّلهن — **ما بيستبدلهن**.

---

## 2. خريطة الربط بالفرونت (أهم قسم للمبرمج)

كل endpoint متوقع، ووين بينربط بالضبط. الفرونت جاهز — بس بدّل الثوابت الوهمية.

### 2.1 IndustChat — الشات

| Endpoint | الفرونت — الملف والمكان |
|---|---|
| `POST /api/expert-chat` (نص/صوت/ملف/كاميرا) | `src/hooks/useExpertChat.js` — ثابت `CHAT_ENDPOINT` (حالياً n8n webhook). **التبديل = تغيير سطر واحد** |
| `POST /api/expert-chat-title` | نفس الملف — `TITLE_ENDPOINT` |
| `POST /api/expert-live` (الجلسة الحية) | نفس الملف — `LIVE_ENDPOINT`. المدخلات: `frame, source(camera\|screen), question, history[], conversation_id` ⇒ المخرجات: `{reply, alert}` |

> الجلسة الحية شغّالة حالياً على n8n (`Industrial Expert - Live Session`, ID: RbD7VnBMyWrtop68). بالمرحلة الأولى فيها تضل على n8n والباك اند بس يتحقق من حدود الباقة قبل التمرير.

### 2.2 الاشتراك والاستهلاك

| Endpoint | الفرونت |
|---|---|
| `GET /api/industchat/subscription` ⇒ `{plan, used, limit, reset_at}` | `src/pages/Chat/Chat.jsx` — ثابت `USAGE` (بطاقة الاستهلاك بالسايدبار) · `src/pages/Subscription/Subscription.jsx` — `CURRENT_PLAN_ID`, `USAGE_TODAY`, `USAGE_LIMITS` |
| `GET /api/industchat/plans` | `Subscription.jsx` — مصفوفة `PRICING_CARDS` و `TABLE_PLANS` |

### 2.3 الدفع (Checkout)

| Endpoint | الفرونت |
|---|---|
| `GET /api/industchat/checkout/config` ⇒ حسابات البنك/شام كاش + سعر صرف الليرة | `src/pages/Checkout/Checkout.jsx` — ثوابت `BANK_DETAILS`, `SHAM_ACCOUNT`, `SHAM_HOLDER` |
| `POST /api/industchat/checkout` ⇒ `{payment_id, reference_code}` للتحويلات اليدوية | نفس الملف — دالة `submit()` + `paymentRef` (حالياً عشوائي) |
| `POST /api/v1/payments/ziina/payment-intent` ⇒ proxy آمن إلى Ziina وإرجاع `redirect_url` | لا يوضع Ziina Bearer token بالفرونت. يستقبل body المتوافق مع `POST https://api-v2.ziina.com/api/payment_intent`، والمبلغ بالفلس وعملة `AED` |
| `POST /api/industchat/payments/{id}/receipt` (multipart) | نفس الملف — `receipt` state |
| `POST /api/payments/paymera/charge` | نفس الملف — نموذج `pmForm`. ⚠️ بيانات البطاقة تمرّر للبوابة فقط، ممنوع تخزينها أو تسجيلها بالـ logs |
| `POST /api/webhooks/stripe` | — (باك اند فقط، موثّق بمستند الدفع) |
| `GET /api/industchat/invoices/{id}/pdf` | نفس الملف — دالة `downloadInvoice()` (حالياً بتولّد HTML محلياً) |

### 2.4 الأونبوردنغ

| Endpoint | الفرونت |
|---|---|
| `POST /api/industchat/onboarding` ⇒ حفظ `{name, role, sector, focus[], source}` | `src/pages/Onboarding/Onboarding.jsx` — دالة `finish()` (حالياً بتمرّر بالـ state للشات) |

> **مهم:** تفضيلات الأونبوردنغ (القطاع/المجالات/المصادر) لازم توصل للـ system prompt تبع الـ AI حتى يتخصص فعلياً.

### 2.5 محفظة IndustPay وماليات المصنع

| Endpoint | الفرونت |
|---|---|
| `GET /api/factory/wallet` ⇒ `{available, pending, in_withdrawal, paid_out, status}` | نموذجا `src/assets/industmap_factory_finance*.html` — كائن `S` بأعلى السكربت |
| `GET /api/factory/wallet/ledger` | نفسه — `S.ledger` |
| `GET /api/factory/revenue?range=6m\|12m` | نفسه — `S.months`, `S.months12`, `S.sources` |
| `GET /api/factory/profits?range=` | نفسه (بينحسب من revenue) |
| `POST /api/factory/withdrawals` · `GET` · `DELETE /{id}` | نفسه — معالج السحب |
| `GET /api/factory/statement?from&to&scope` ⇒ PDF | نفسه — `stDownload` (حالياً HTML محلي) |

### 2.6 باقات المنصة (العضوية)

| Endpoint | الفرونت |
|---|---|
| `GET /api/platform/plans` | `src/pages/Pricing/Pricing.jsx` — مصفوفة `PLANS` (Free $0 / Pro $1,200 / Verified $3,500 / Enterprise من $6,000 — سنوية) |
| `POST /api/platform/subscribe` | نفس الملف — `choose()` (حالياً بيحوّل لـ checkout بـ `?type=platform`) |
| طلبات Enterprise | بدون endpoint — إيميل مباشر لـ `info@teknovex.io` |

### 2.7 المصادقة (موجودة جزئياً)

الفرونت فيه Redux auth جاهز: `src/store/slices/authSlice.js` + `authThunk.js` + `src/services/axios.js` (`VITE_API_URL`). المطلوب توحيد كل الـ endpoints الجديدة خلف نفس الـ instance بعد التسليم.

- `Chat.jsx` فيه `IS_LOGGED_IN = false` مؤقت ⇒ يستبدل بـ `useSelector(selectUser)`.

---

## 3. قواعد عامة (تنطبق على كل شي)

1. **صيغة الرد الموحّدة:** `{ data, error }` — و`error` نصي عربي قابل للعرض مباشرة.
2. **الأخطاء بالعربي** برسائل مفهومة (الفرونت بيعرضها كما هي).
3. **CORS** مفتوح لدومين الفرونت + `localhost:5173`.
4. **مهلات:** الشات 120s، الجلسة الحية 45s، الباقي 10s.
5. **رفع الملفات:** حد 10MB (14MB body بعد base64) — موثّق بمستند 1.
6. **الأرصدة تُحسب من دفتر القيود** — ممنوع عمود balance (مستند 3، غير قابل للتفاوض).
7. **بيانات البطاقات لا تلمس السيرفر** إلا مروراً لبوابة الدفع، ولا تُسجّل بالـ logs أبداً.
8. **كل عملية مالية idempotent** (مفتاح تكرار) وكل فعل أدمن بسجل تدقيق.

---

## 4. الأسرار والإعدادات المطلوبة من عبادة (مش من المبرمج)

- [ ] مفاتيح Stripe (Test الآن، Live بعد الرخصة) — الحساب قيد الإنشاء
- [ ] مفاتيح Paymera API (اختبار + إنتاج) + توثيق endpoints + آلية webhook — **تُطلب من شركة Paymera**
- [ ] حساب شام كاش الرسمي: `f8c39808f92441c556ae4bf96408024d` (زياد عبدالحميد أرمنازي) — يدخل بإعدادات الأدمن
- [ ] الحساب البنكي الرسمي (لسا placeholder)
- [ ] مفتاح OpenAI (نفسه المستخدم بـ n8n)

---

## 5. ترتيب التسليم المقترح

| مرحلة | المحتوى | ليش أول |
|---|---|---|
| 1 | Auth + `GET subscription` + `GET plans` + `checkout/config` | بيفكّ كل الثوابت الوهمية بالفرونت فوراً |
| 2 | التحويل اليدوي كامل (checkout + receipt + موافقة أدمن + تفعيل) | **أول دخل حقيقي** — ما بيعتمد على أي طرف خارجي |
| 3 | نقل الشات من n8n (أو التحقق من الحدود قبل التمرير له) | حسب مستند 1 |
| 4 | Stripe + Paymera | بعد توفر المفاتيح |
| 5 | محفظة IndustPay | حسب مستند 3 — الأثقل، وفيه القيد القانوني |
| 6 | كشوف الحساب والفواتير PDF | تحسينات |

---

## 6. طريقة الاستلام بالفرونت (لعبادة)

لكل endpoint بيسلّمه المبرمج:
1. دوّر بالكود على التعليق `⚠️ Demo` — كل ثابت وهمي معلّم فيه مع اسم الـ endpoint المتوقع.
2. بدّل الثابت باستدعاء `axios` (الـ instance الجاهز بـ `src/services/axios.js`).
3. جرّب الحالة الفاشلة كمان (سيرفر واقف) — الفرونت مصمم يعرض خطأ واضح مش يفضى.
