# IndustChat — متطلبات الباك اند الكاملة (الذكاء الاصطناعي)

**المشروع:** Industmap · IndustChat
**الباك اند:** Laravel
**النطاق:** كل ما يتعلق بالـ AI — بدون تكامل بوابات الدفع (موثّق بملف منفصل)
**التاريخ:** 2026-07-22

> **ملفات مكمّلة:** `IndustChat-Payments-Requirements.md` (الدفع) · `IndustPay-Wallet-Requirements.md` (المحفظة) · `Backend-Handoff.md` (خريطة الربط بالفرونت)

---

## جدول المحتويات

1. [نظرة عامة والمعمارية](#1-نظرة-عامة-والمعمارية)
2. [قاعدة البيانات](#2-قاعدة-البيانات)
3. [البوابة المركزية — الحدّ والتحقق قبل الاستدعاء](#3-البوابة-المركزية)
4. [أنماط الإدخال والإخراج (كل قدرات الـ AI)](#4-أنماط-الإدخال-والإخراج)
5. [الوصول لبيانات المنصة (أدوات الـ AI)](#5-الوصول-لبيانات-المنصة)
6. [الوعي بالسياق والبحث المتزامن](#6-الوعي-بالسياق-والبحث-المتزامن)
7. [الباقات وبوابة الميزات](#7-الباقات-وبوابة-الميزات)
8. [الأونبوردنغ](#8-الأونبوردنغ)
9. [الاستهلاك وقائمة حساب الـ AI](#9-الاستهلاك-وقائمة-حساب-الـ-ai)
10. [داشبورد الأدمن](#10-داشبورد-الأدمن)
11. [الأمان والحدود](#11-الأمان-والحدود)
12. [مرجع الـ Endpoints](#12-مرجع-الـ-endpoints)
13. [متغيرات البيئة](#13-متغيرات-البيئة)
14. [ترتيب التنفيذ](#14-ترتيب-التنفيذ)

---

## 1. نظرة عامة والمعمارية

### 1.1 المبدأ الأساسي

**كل استدعاء للـ AI لازم يمر عبر Laravel — ما في اتصال مباشر من الفرونت للـ AI أو لـ n8n.**

السبب: Laravel هو المكان الوحيد يلي يعرف هوية المستخدم، باقته، ورصيده من التوكنز. لو الفرونت اتصل مباشرة، أي مستخدم يقدر يتجاوز كل الحدود.

```
الفرونت  →  Laravel (تحقق + تسجيل)  →  مزوّد الـ AI / n8n  →  Laravel  →  الفرونت
```

### 1.2 مزوّدو الخدمة

| القدرة | المزوّد المقترح | ملاحظة |
|---|---|---|
| المحادثة النصية والتحليل | OpenAI / Anthropic | حسب الباقة (§7.3) |
| الرؤية (صور + فريمات) | OpenAI vision | `detail: low` للجلسة الحية (تكلفة) |
| توليد الصور | **GPT Image 2** | مطلوب صريحاً |
| تحويل صوت لنص (STT) | Whisper | |
| تحويل نص لصوت (TTS) | OpenAI TTS أو ElevenLabs | كلاهما متوفر بالـ credentials |

### 1.3 المرحلة الانتقالية مع n8n

حالياً الشات والجلسة الحية شغالين على n8n:

| Workflow | ID | Webhook |
|---|---|---|
| Industrial Expert - n8n Agent | `lwCYTwzpZ9ItUYC3` | `/webhook/expert-chat` |
| Industrial Expert - Live Session | `RbD7VnBMyWrtop68` | `/webhook/expert-live` |

**خطة الانتقال (مرحلتين):**

- **المرحلة 1 (سريعة):** Laravel يصير بروكسي — يتحقق من الباقة والتوكنز، بعدين يمرّر لـ n8n، ويسجّل النتيجة. الفرونت ما بيتغير غير الـ URL.
- **المرحلة 2:** نقل منطق الـ Agent لـ Laravel بالكامل وإلغاء n8n.

> ⚠️ المرحلة 1 إلزامية قبل الإطلاق — بدونها ما في تحكم بالتكلفة.

---

## 2. قاعدة البيانات

### 2.1 `industchat_plans`

| العمود | النوع | ملاحظات |
|---|---|---|
| id | PK | |
| code | enum: free, plus, pro, max | مفتاح المنطق |
| name_ar / name_en | string | |
| price_monthly | decimal | 0 / 20 / 50 / 100 |
| tokens_per_day | int | 10000 / 30000 / 80000 / 175000 |
| messages_per_day | int nullable | **مرجعي فقط** — الحد الفعلي بالتوكنز |
| image_gen_per_day | int | 2 / 5 / 12 / 25 |
| image_analysis_per_day | int | 2 / 10 / 30 / 75 |
| files_per_day | int | 3 / 15 / 40 / 100 |
| max_file_mb | int | 10 / 30 / 75 / 150 |
| video_upload | bool | false / false / true / true |
| video_max_mb | int nullable | — / — / 100 / 250 |
| voice_chat | bool | true للكل (بأولويات مختلفة) |
| tts_enabled | bool | true للكل |
| live_camera | enum: none, limited, full | none / none / limited / full |
| screen_share | enum: none, limited, full | none / none / limited / full |
| doc_analysis | enum: limited, full, advanced, extended | |
| memory_length | enum: short, medium, long, longest | عدد الرسائل بالسياق |
| model_tier | enum: basic, advanced, pro, max | §7.3 |
| priority | int | 1-4 (ترتيب الطابور) |
| support_tier | enum | normal / priority / high / vip |
| is_active | bool | |

### 2.2 `industchat_subscriptions`

`id · user_id (FK, unique) · plan_id (FK) · status (active, expired, canceled, suspended) · started_at · current_period_end · auto_renew · updated_by (FK nullable — الأدمن) · created_at/updated_at`

> كل مستخدم إله صف واحد. المستخدم بدون صف = Free ضمنياً (أو ننشئ صف Free تلقائياً عند التسجيل — الأفضل للاتساق).

### 2.3 `industchat_usage_daily`

`id · user_id (FK) · usage_date (date) · tokens_used (int) · messages_count (int) · images_generated (int) · images_analyzed (int) · files_uploaded (int) · videos_uploaded (int) · live_minutes (int) · created_at/updated_at`

**فهرس فريد:** `(user_id, usage_date)` — التحديث بـ upsert.

> **التصفير:** ما في cron يمسح — الاستعلام دايماً على تاريخ اليوم. الصفوف القديمة تفضل للتقارير.

### 2.4 `industchat_conversations`

`id · user_id (FK) · conversation_id (uuid, unique) · title (nullable) · ai_titled (bool) · is_pinned (bool) · pinned_at · last_message_at · created_at/updated_at`

### 2.5 `industchat_messages`

`id · conversation_id (FK) · role (user, assistant, system) · kind (text, voice, image, file, video, live_summary, analysis) · content (text) · attachment_path (nullable) · attachment_mime · attachment_name · tokens_estimate (int) · meta (json) · created_at`

### 2.6 `industchat_attachments`

`id · message_id (FK) · user_id (FK) · type (image, document, video, audio, frame) · original_name · mime_type · size_bytes · storage_path · extracted_text (longtext nullable) · processed_at · created_at`

> `extracted_text` بتخزّن نص الـ PDF/Word/MD بعد الاستخراج — حتى ما نعيد المعالجة كل مرة.

### 2.7 `industchat_live_sessions`

`id · user_id (FK) · conversation_id (FK) · source (camera, screen) · started_at · ended_at · duration_seconds · frames_analyzed (int) · notes (json) · tokens_used (int)`

### 2.8 `industchat_onboarding`

`id · user_id (FK, unique) · display_name · role (factory, trader, buyer, admin) · sector · focus_areas (json) · data_sources (json) · completed_at`

### 2.9 `industchat_knowledge_sources`

المصادر المسموح للـ AI يبحث فيها — **يحددها الأدمن**.

| العمود | النوع | ملاحظات |
|---|---|---|
| id | PK | |
| type | enum: internal_db, url, document, api | |
| name | string | |
| target | text | اسم الجدول / رابط / مسار |
| scope | json | قيود (مثلاً أعمدة مسموحة) |
| roles_allowed | json | لمين متاح: factory/trader/admin |
| is_active | bool | |
| priority | int | ترتيب الأولوية بالبحث |

> **مهم:** الـ AI ما يبحث بالإنترنت المفتوح — بس بالمصادر المسجّلة هون.

### 2.10 `industchat_ai_calls` (سجل التكلفة والتدقيق)

`id · user_id · conversation_id nullable · capability (chat, vision, image_gen, stt, tts, live_frame, analysis) · provider · model · input_tokens · output_tokens · cost_usd (decimal) · latency_ms · status (success, failed, blocked) · error_code nullable · created_at`

> ضروري لمراقبة التكلفة الفعلية ومقارنتها بأسعار الباقات.

---

## 3. البوابة المركزية

### 3.1 التسلسل الإلزامي لكل طلب AI

```
1. المصادقة (auth:sanctum) — مستخدم مجهول = 401
2. جلب الاشتراك النشط (أو Free افتراضياً)
3. تحقق الميزة: هل الباقة تسمح بهذه القدرة؟  ← لا ⇒ 403 upgrade_required
4. تحقق الحصة: هل باقي رصيد اليوم يكفي؟      ← لا ⇒ 429 quota_exceeded
5. حجز تقديري للتوكنز (اختياري — منع التجاوز بالتوازي)
6. استدعاء المزوّد / n8n
7. تسجيل الاستهلاك الفعلي + سجل industchat_ai_calls
8. إرجاع الرد + حالة الاستهلاك المحدّثة
```

### 3.2 التحقق من التوكنز قبل الاستدعاء (مطلب صريح)

**ممنوع استدعاء الـ AI قبل التأكد من وجود رصيد.**

```php
// تقدير تكلفة الطلب قبل الإرسال
$estimated = $this->estimateTokens($request);   // نص + مرفقات + سياق المحادثة
$remaining = $plan->tokens_per_day - $usage->tokens_used;

if ($remaining <= 0) {
    return response()->json([
        'error' => 'quota_exceeded',
        'message' => 'خلص رصيدك اليومي من التوكنز. رقّي باقتك أو انتظر تصفير الرصيد.',
        'usage' => ['used' => $usage->tokens_used, 'limit' => $plan->tokens_per_day, 'reset_at' => $resetAt],
        'upgrade_url' => '/account/subscription',
    ], 429);
}

// تحذير الاقتراب من الحد — الفرونت يعرضه بدون ما يمنع
$warning = $remaining < ($plan->tokens_per_day * 0.2) ? 'low_balance' : null;
```

**قاعدة التقدير:** تقريباً `عدد الأحرف ÷ 4` للنص العربي والإنجليزي. المرفقات:
- صورة: ~1,100 توكن (بـ `detail: low` أقل)
- PDF/Word: حسب النص المستخرج فعلياً
- فريم جلسة حية: ~600 توكن

### 3.3 صيغة الرد الموحّدة

```json
{
  "data": {
    "reply": "نص الرد",
    "conversation_id": "uuid",
    "message_id": 123,
    "audio": "base64|null",
    "image": "base64|null",
    "mime_type": "image/png|null"
  },
  "usage": {
    "tokens_used": 15600,
    "tokens_limit": 30000,
    "percent": 52,
    "reset_at": "2026-07-23T00:00:00Z",
    "warning": null
  },
  "error": null
}
```

> الفرونت يستخدم `usage` لتحديث بطاقة الاستهلاك فوراً بدون طلب إضافي.

### 3.4 أكواد الأخطاء

| الكود | HTTP | الرسالة (عربي) |
|---|---|---|
| `unauthenticated` | 401 | لازم تسجّل دخول لتستخدم IndustChat |
| `upgrade_required` | 403 | هالميزة متاحة بباقة Pro و Max — رقّي باقتك |
| `quota_exceeded` | 429 | خلص رصيدك اليومي — بيتصفّر الساعة 00:00 |
| `file_too_large` | 413 | حجم الملف أكبر من حد باقتك (X MB) |
| `unsupported_format` | 422 | صيغة الملف غير مدعومة |
| `provider_error` | 502 | صار خطأ عند معالجة طلبك — حاول مرة تانية |
| `content_blocked` | 422 | ما فينا نعالج هالمحتوى |

---

## 4. أنماط الإدخال والإخراج

الـ endpoint الرئيسي `POST /api/ai/chat` يستقبل كل الأنماط. الحقل الموجود يحدد النمط.

### 4.1 محادثة نصية

```json
{ "message": "شو أكتر منتج باعنا هالشهر؟", "conversation_id": "uuid" }
```
تدفق: تحقق ⇒ جلب سياق المحادثة (حسب `memory_length`) ⇒ استدعاء ⇒ تسجيل ⇒ رد.

### 4.2 صوت → نص (STT)

```json
{ "audio": "base64", "audio_mime": "audio/webm", "conversation_id": "uuid" }
```
تدفق: تفريغ (Whisper) ⇒ **يُخزّن النص المفرّغ كرسالة مستخدم** ⇒ يُعالج كمحادثة نصية ⇒ الرد نص + صوت.

> فشل التفريغ ⇒ `{"error":"stt_failed","message":"تعذّر تحويل الصوت لنص — جرّب تسجيل أوضح."}` مع **عدم خصم توكنز**.

### 4.3 نص → صوت (TTS)

يرجع مع كل رد إذا `voice_reply_enabled` بالطلب، أو منفصل:
`POST /api/ai/tts` ⇒ `{ text, voice?, speed? }` ⇒ `{ audio: base64, mime_type: "audio/mpeg" }`

### 4.4 محادثة صوتية كاملة (Voice Chat)

جلسة متصلة: STT ⇒ رد ⇒ TTS بنفس الاستدعاء. المستخدم بيحكي والرد بيرجع صوتياً + نصياً بالمحادثة.
الأولوية بالطابور حسب `priority` تبع الباقة.

### 4.5 رفع الصور وتحليلها

```json
{ "message": "شو ملاحظاتك على هالمنتج؟", "file": { "name": "x.jpg", "mime_type": "image/jpeg", "content": "base64" } }
```

**الصيغ المدعومة:** jpg · jpeg · png · webp · gif · **svg**

> **مهم:** الفرونت بيحوّل **كل** الصيغ (بما فيها SVG) لـ JPEG قبل الإرسال وبيصغّرها لـ 1568px كحد أقصى. يعني الباك اند دايماً بيستقبل `image/jpeg`. **لكن** لازم يتحقق من الصيغة الفعلية بالبايتات (magic bytes) مش بالاعتماد على الاسم أو الـ mime المرسل.

يُحتسب من `image_analysis_per_day`.

### 4.6 الكاميرا (لقطة واحدة)

نفس مسار الصور، بس `kind = camera`. اللقطة الواحدة أو 4 لقطات مجمّعة من فيديو قصير (الفرونت يجمّعهن بصورة 2×2).

### 4.7 رفع الفيديو

```json
{ "message": "...", "video": { "name": "x.mp4", "mime_type": "video/mp4", "content": "base64" } }
```

**متاح لـ Pro و Max فقط** (`video_upload`).

**المعالجة بالباك اند:**
1. تحقق الحجم مقابل `video_max_mb`
2. تخزين مؤقت
3. **استخراج فريمات** بـ ffmpeg — 4 إلى 8 فريمات موزعة على المدة
4. إرسال الفريمات للـ vision كصور متسلسلة
5. تحليل موحّد + حذف الفيديو بعد المعالجة (أو حفظه حسب سياسة الاحتفاظ)

الصيغ: mp4 · mov · webm · avi (تحويلها لـ mp4 إذا لزم)

> ⚠️ ffmpeg مطلوب على السيرفر. المعالجة **بـ queue job** مش synchronous — الفيديو ياخد وقت.
> الفرونت يستقبل `{ job_id, status: "processing" }` ويستعلم أو ينتظر عبر polling/websocket.

### 4.8 المستندات (PDF · Word · MD)

```json
{ "message": "لخّصلي هالمستند", "file": { "name": "x.pdf", "mime_type": "application/pdf", "content": "base64" } }
```

| الصيغة | الاستخراج |
|---|---|
| PDF | `smalot/pdfparser` أو `pdftotext` — وOCR لو ماسح ضوئي (Tesseract) |
| Word (docx) | `phpoffice/phpword` |
| MD / TXT | نص مباشر |
| Excel/CSV | `phpoffice/phpspreadsheet` — يُحوّل لجدول نصي |

**القواعد:**
- النص المستخرج يُخزّن بـ `industchat_attachments.extracted_text`
- المستندات الطويلة: تقسيم (chunking) وإرسال الأجزاء ذات الصلة فقط — مش كل الملف
- حد الحجم حسب `max_file_mb` تبع الباقة
- يُحتسب من `files_per_day`

### 4.9 توليد الصور — GPT Image 2

`POST /api/ai/image` ⇒ `{ prompt, size?, quality? }` ⇒ `{ image: base64, mime_type: "image/png" }`

- **المزوّد: GPT Image 2** (مطلوب صريحاً)
- يُحتسب من `image_gen_per_day`
- الكشف التلقائي: إذا رسالة المستخدم طلب توليد صورة، الـ Agent يستدعي هالأداة (متل ما هو مطبّق بـ n8n حالياً بعقدة "Is Image Request?")
- الصور المولّدة تُخزّن وتُربط بالرسالة

### 4.10 الجلسة الحية — Live Camera / Screen Share

**متاحة لـ Pro (محدودة) و Max (كاملة) فقط.**

```
POST /api/ai/live/start   ⇒ { session_id }   — تحقق الباقة + إنشاء صف بـ live_sessions
POST /api/ai/live/frame   ⇒ { reply, alert, usage }
POST /api/ai/live/end     ⇒ { summary, notes[], duration }
```

**`POST /api/ai/live/frame`:**
```json
{
  "session_id": 12,
  "frame": "base64_jpeg",
  "source": "camera|screen",
  "question": "نص سؤال المستخدم أو null",
  "history": ["آخر 4 ملاحظات"],
  "conversation_id": "uuid"
}
```
⇒ `{ "reply": "ملاحظة قصيرة", "alert": false, "usage": {...} }`

**اعتبارات حرجة:**

1. **التكلفة:** فريم كل 3-12 ثانية = استهلاك سريع. استخدم `detail: low` وحدود قصيرة للرد (~220 توكن).
2. **حد المدة:** Pro مثلاً 10 دقائق/جلسة و30 دقيقة/يوم · Max 30/120. يُسجّل بـ `live_minutes`.
3. **الإيقاف التلقائي:** لما تخلص التوكنز، الجلسة توقف مع إشعار — مش تكمل صامتة.
4. **`alert: true`** بس للخطر الحقيقي (سلامة/عطل/رقم كارثي) — الفرونت يعرضه بالأحمر.
5. **عند الإنهاء:** الملخّص يُضاف كرسالة بالمحادثة الأساسية (`kind = live_summary`) حتى المستخدم يقدر يكمّل يسأل عنه.

> الجلسة الحية شغالة على n8n حالياً — بالمرحلة 1 يكفي إن Laravel يتحقق ويمرّر ويسجّل.

### 4.11 التحليل الذكي داخل المنصة (تقرير تفاعلي)

`POST /api/ai/analysis` ⇒ `{ scope: "factory_performance", range: "6m" }`

يرجع **بمرحلتين** (streaming أو polling):

**المرحلة 1 — التقدّم:**
```json
{ "type": "analysis_progress",
  "steps": [
    {"label":"بيجيب بيانات الإنتاج...","status":"done"},
    {"label":"بيقارن الموردين والتكاليف...","status":"in_progress"},
    {"label":"بيجهّز الرؤى والتوصيات...","status":"pending"}
  ],
  "progress_percent": 65 }
```

**المرحلة 2 — التقرير:**
```json
{ "type": "analysis_report",
  "summary": "نص ملخّص",
  "kpis": [{"label":"الإنتاج الشهري","value":"18,420 وحدة","change":"+12.4%","trend":"positive"}],
  "chart": { "title":"...", "labels":["فبراير",...], "series":[{"name":"الإنتاج","data":[14200,...]}] },
  "table": { "columns":["الشهر","الإنتاج","نسبة التوقف"], "rows":[["فبراير","14,200","3.1%"]] },
  "recommendations": ["نص التوصية 1", "..."],
  "actions": { "download_pdf": true, "share_report": true, "open_dashboard_url": "/dashboard/analytics?range=6m", "save_as_insight": true },
  "conversation_id": "uuid" }
```

> **الأرقام لازم تكون حقيقية من قاعدة البيانات.** الفرونت جاهز ومبني على هالعقد بالضبط (`src/components/AnalysisReport/`) — حالياً ببيانات وهمية.
>
> ⚠️ **ممنوع اختراع أرقام.** إذا البيانات غير متوفرة، الرد لازم يقول صراحة "ما عندي بيانات كافية لهالتحليل" مش يخترع.

---

## 5. الوصول لبيانات المنصة

هون جوهر القيمة — الـ AI يقرأ بيانات المنصة الفعلية.

### 5.1 المبدأ: أدوات محددة، لا SQL حر

الـ AI **ما يكتب SQL**. بدل هيك، الباك اند يعرّف **أدوات (tools)** كل وحدة بتنفّذ استعلاماً محدداً مسبقاً ومحصوراً بصلاحيات المستخدم.

> ليش: SQL حر من الـ AI = ثغرة أمنية مباشرة + خطر تسريب بيانات مستخدمين تانيين.

### 5.2 الأدوات المطلوبة حسب الدور

**للمصنع (factory):**

| الأداة | ترجع |
|---|---|
| `get_my_products` | منتجات المصنع (عدد، أسماء، أسعار، حالة) |
| `get_my_orders` | الطلبات (فترة، حالة، قيمة) |
| `get_my_sales_summary` | ملخص المبيعات (شهري/فترة) |
| `get_my_inventory` | المخزون الحالي ومستويات النقص |
| `get_my_production_stats` | الإنتاج، التوقف، الالتزام بالمواعيد |
| `get_my_costs` | التكاليف وتكلفة الوحدة |
| `get_my_wallet_summary` | أرصدة IndustPay |
| `get_my_rfqs` | طلبات عروض الأسعار المستلمة |
| `get_my_profile_stats` | زوّار الملف، الاهتمام، الظهور بالبحث |

**للتاجر (trader):**
كل ما فوق (المناسب) + `get_my_purchases` · `get_my_margins` (هامش الربح لكل صفقة) · `get_supplier_comparison`

**للأدمن (admin):**
`get_platform_stats` (نمو، مستخدمين، صفقات) · `get_users_summary` · `get_subscriptions_stats` · `get_ai_usage_stats` · `get_revenue_stats`

**للكل:**
`search_platform_products` · `search_platform_factories` · `search_knowledge_base` · `get_contacts`

### 5.3 قواعد أمان الأدوات (غير قابلة للتفاوض)

1. **كل أداة مقيّدة بـ `user_id` / `factory_id` تبع المستخدم الحالي** — تُمرّر من الـ session، **ممنوع** ياخدها من مدخلات الـ AI.
2. **صلاحيات الدور:** أداة الأدمن ترفض الاستدعاء إذا المستخدم مش أدمن — التحقق بالباك اند مش بالـ prompt.
3. **ما في بيانات مستخدمين تانيين** إلا العامة (منتجات معروضة، ملفات مصانع عامة).
4. **البيانات الحساسة مستثناة:** كلمات مرور، أرقام حسابات كاملة، بيانات بطاقات، بيانات شخصية لمستخدمين آخرين.
5. **حد لحجم النتيجة:** كل أداة ترجع ملخصاً أو أعلى N صفوف — مش جداول كاملة (تكلفة توكنز + خطر).
6. **تسجيل كل استدعاء أداة** بـ `industchat_ai_calls` مع الأداة والمعاملات.

### 5.4 المصادر الخارجية المحددة

جدول `industchat_knowledge_sources` (§2.9) يحدد وين مسموح يبحث:
- **قواعد داخلية:** جداول محددة بأعمدة محددة
- **مستندات:** ملفات مرجعية (مواصفات، أدلة) — تُفهرس نصياً
- **روابط/APIs:** مصادر خارجية موافق عليها من الأدمن

> **ممنوع البحث بالإنترنت المفتوح** — بس المصادر المسجّلة. الأدمن يضيف/يعطّل مصدر من لوحته.

### 5.5 قراءة بيانات الداشبورد

المطلب: الـ AI يقرأ نفس بيانات الداشبورد ليسهّل على المستخدم.

**التنفيذ:** الأدوات (§5.2) تقرأ من **نفس المصادر** يلي بتغذي الداشبورد — يفضّل عبر إعادة استخدام نفس الـ Services/Repositories بدل استعلامات مكرّرة، حتى ما تختلف الأرقام بين الشات والداشبورد.

> لو الشات قال رقم والداشبورد قال غيره، بتنهار ثقة المستخدم. **مصدر واحد للحقيقة.**

---

## 6. الوعي بالسياق والبحث المتزامن

المطلب: الـ AI يساعد المستخدم حسب وين هو وشو عم يتصفّح، ويبحث بالمنصة بنفس الوقت.

### 6.1 تمرير سياق الصفحة

الفرونت يرسل مع كل رسالة:

```json
{
  "message": "...",
  "context": {
    "page": "product_detail",
    "entity_type": "product",
    "entity_id": 4821,
    "url": "/product/4821",
    "search_query": "حديد تسليح 12مم",
    "filters": { "category": "معادن", "city": "دبي" }
  }
}
```

الباك اند يحوّلها لسياق نصي مختصر يُضاف للـ prompt:
> "المستخدم حالياً بصفحة منتج: [اسم المنتج] من [المصنع]، السعر [X]. كان بحث عن: [استعلامه]."

### 6.2 البحث المتزامن بالمنصة

عند أي سؤال عن منتج/مورّد/سعر، الـ Agent يستدعي `search_platform_products` تلقائياً ويدمج النتائج بالرد:

> "بناءً على بحثك، لقيت 3 مصانع بتوفّر هالمواصفة: [قائمة مع روابط]. أرخصهم [X] بسعر [Y]، والأعلى تقييماً [Z]."

**قواعد:**
- النتائج لازم تكون بروابط قابلة للنقر (الفرونت يعرضها كبطاقات)
- إذا ما في نتائج، يقول صراحة ويقترح توسيع البحث
- ترتيب النتائج يحترم منطق الظهور تبع باقات المنصة (Verified أعلى) — **بدون خداع:** لو نتيجة مدفوعة الظهور، ما نقول إنها "الأفضل موضوعياً"

### 6.3 الإرشاد الاستباقي

حسب الدور والسياق، الـ AI يقترح خطوات:

| السياق | اقتراح |
|---|---|
| مصنع بملف ناقص | "ملفك ناقص شهادات — إضافتها بتزيد ثقة المشترين" |
| تاجر بصفحة مقارنة | "بتحب أقارنلك التكلفة الإجمالية مع الشحن؟" |
| مخزون منخفض | "المخزون قرّب يخلص على [منتج] — بتحب أرشحلك موردين؟" |

> الاقتراحات مبنية على بيانات فعلية من الأدوات، مش تخمين.

---

## 7. الباقات وبوابة الميزات

### 7.1 جدول الباقات (من النموذج المالي)

| | **Free** | **Plus** | **Pro** | **Max** |
|---|---|---|---|---|
| السعر/شهر | $0 | $20 | $50 | $100 |
| التوكنز/يوم | 10,000 | 30,000 | 80,000 | 175,000 |
| الرسائل (مرجعي) | ~5 | ~15 | ~40 | ~90 |
| توليد صور/يوم | 2 | 5 | 12 | 25 |
| تحليل صور/يوم | 2 | 10 | 30 | 75 |
| ملفات/يوم | 3 (≤10MB) | 15 (≤30MB) | 40 (≤75MB) | 100 (≤150MB) |
| تحليل مستندات | محدود | كامل | متقدم | موسّع |
| **رفع الفيديو** | ❌ | ❌ | ✅ (100MB) | ✅ (250MB) |
| المحادثة الصوتية | ✅ | ✅ | ✅ أولوية | ✅ أعلى أولوية |
| **Live Camera** | ❌ | ❌ | ✅ محدودة | ✅ متقدمة |
| **مشاركة الشاشة** | ❌ | ❌ | ✅ محدودة | ✅ كاملة |
| الذاكرة | قصيرة | متوسطة | طويلة | الأطول |
| النموذج | أساسي | متقدم | احترافي | الأقوى |
| الأولوية | عادية | سريعة | أسرع | قصوى |
| الدعم | عادي | أولوية | أولوية عالية | VIP |

### 7.2 بوابة الميزات (Feature Gating)

**التحقق بالباك اند إلزامياً** — الفرونت بيخفي الأزرار للتجربة فقط، وهاد **مش أمان**.

```php
// Middleware أو Gate
if (!$plan->allowsFeature('live_camera')) {
    return response()->json([
        'error' => 'upgrade_required',
        'message' => 'Live Camera متاحة بباقتي Pro و Max — رقّي باقتك لتستخدمها.',
        'required_plans' => ['pro', 'max'],
        'upgrade_url' => '/account/subscription',
    ], 403);
}
```

**الميزات المقيّدة:**

| الميزة | Free | Plus | Pro | Max |
|---|---|---|---|---|
| `live_camera` | ❌ | ❌ | ✅ | ✅ |
| `screen_share` | ❌ | ❌ | ✅ | ✅ |
| `video_upload` | ❌ | ❌ | ✅ | ✅ |

> الفرونت لازم يتعامل مع 403 بعرض نافذة ترقية أنيقة — مش رسالة خطأ جافة.

### 7.3 اختيار النموذج حسب الباقة

`model_tier` يحدد النموذج فعلياً:

| الطبقة | الاستخدام المقترح |
|---|---|
| basic | نموذج اقتصادي سريع |
| advanced | نموذج متوسط |
| pro | نموذج قوي |
| max | الأقوى المتاح + أطول سياق |

> التعيين الفعلي (أي موديل لأي طبقة) يبقى **بالإعدادات مش بالكود** — حتى يتغير بدون نشر.

### 7.4 سياسة الاستخدام العادل

من النموذج المالي: **تخفيض الجودة تدريجياً بدل القطع المفاجئ** عند الاقتراب من الحد:
- 80%+ ⇒ تحذير للمستخدم (§9)
- 95%+ ⇒ تقصير الردود / تقليل السياق
- 100% ⇒ منع + دعوة ترقية

**ممنوع** استخدام كلمة "غير محدود" لأي باقة بما فيها Max.

---

## 8. الأونبوردنغ

### 8.1 القاعدة الأساسية (مطلب صريح)

**الأونبوردنغ ما يظهر إذا المستخدم مسجّل دخول من المنصة.**

```
GET /api/ai/session-init
```
```json
{
  "authenticated": true,
  "needs_onboarding": false,
  "user": { "id": 12, "name": "أحمد حسن", "avatar_url": "...", "role": "factory" },
  "subscription": { "plan": "plus", "label": "Plus" },
  "usage": { "tokens_used": 15600, "tokens_limit": 30000, "percent": 52 },
  "onboarding": { "display_name": "أحمد", "sector": "الصناعات الهندسية", "focus_areas": ["perf","cost"] }
}
```

**المنطق:**
- `authenticated: true` + عنده بيانات كافية (الاسم والدور من حساب المنصة) ⇒ `needs_onboarding: false` ⇒ يفوت مباشرة عالشات
- `authenticated: true` بس ناقص تفضيلات AI (القطاع/المجالات) ⇒ **أونبوردنغ مختصر** (يتخطى خطوة الاسم والدور — موجودين أصلاً)
- `authenticated: false` ⇒ الأونبوردنغ الكامل (أو تحويل للتسجيل حسب السياسة)

> الفرونت حالياً فيه `IS_LOGGED_IN = false` مؤقت بـ `Chat.jsx` — يُستبدل بنتيجة هالـ endpoint.

### 8.2 حفظ الأونبوردنغ

`POST /api/ai/onboarding` ⇒ `{ display_name, role, sector, focus_areas[], data_sources[] }`

**الأهم:** التفضيلات لازم **تدخل بالـ system prompt** فعلياً:

> "المستخدم [الاسم]، [الدور] بقطاع [القطاع]. يركّز على: [المجالات]. مصادر بياناته: [المصادر]. خصّص تحليلاتك واقتراحاتك على هالأساس."

بدون هالخطوة، الأونبوردنغ بيصير شكلي.

---

## 9. الاستهلاك وقائمة حساب الـ AI

### 9.1 بطاقة الاستهلاك بالشات

تظهر **فوق اسم المستخدم** بالسايدبار.

`GET /api/ai/usage` ⇒
```json
{
  "plan": "plus",
  "plan_label": "Plus",
  "tokens_used": 24800,
  "tokens_limit": 30000,
  "percent": 83,
  "level": "high",
  "reset_at": "2026-07-23T00:00:00Z",
  "breakdown": {
    "images_generated": {"used": 3, "limit": 5},
    "images_analyzed": {"used": 6, "limit": 10},
    "files_uploaded": {"used": 4, "limit": 15}
  }
}
```

**مستويات التنبيه** (الفرونت مطبّقهن):

| المستوى | الشرط | السلوك |
|---|---|---|
| `ok` | < 50% | رمادي هادي |
| `mid` | 50-79% | أصفر + نقطة نابضة |
| **`high`** | **80-99%** | **أحمر + دعوة ترقية بارزة** ← المطلب الصريح |
| `full` | 100% | أحمر + منع الإرسال |

> **المطلب:** التنبيه يظهر لما يتعدى **80%**. الفرونت جاهز (`Chat.jsx` — ثابت `USAGE`)، بس بدّل الثابت بهالـ endpoint.

### 9.2 وسم الباقة جنب اسم المستخدم (مطلب صريح)

تحت/جنب اسم المستخدم يظهر: **Plus** / **Pro** / **Max**
**وForFree: ما يظهر شي** — بالضبط متل Claude.

```php
'plan_badge' => $plan->code === 'free' ? null : ucfirst($plan->code),
```

### 9.3 قائمة حساب الـ AI (نمط Claude)

عند الضغط على اسم/صورة المستخدم، تفتح قائمة فيها:

| العنصر | المسار / السلوك |
|---|---|
| البريد الإلكتروني | عرض فقط |
| **الإعدادات** | `/ai/settings` |
| **الاستهلاك (Usage)** | `/ai/usage` — تفاصيل كاملة ورسم بياني |
| اللغة | مبدّل عربي/إنجليزي |
| المساعدة | رابط |
| إرسال ملاحظات | نموذج |
| **ترقية الباقة** | `/account/subscription` |
| تسجيل الخروج | `logoutThunk` الموجود |

**Endpoints الإعدادات:**

```
GET  /api/ai/settings   ⇒ { display_name, avatar_url, language, voice_reply_enabled,
                            default_voice, sector, focus_areas[], data_sources[],
                            memory_enabled, notifications }
PUT  /api/ai/settings   ⇒ تحديث أي حقل
POST /api/ai/avatar     ⇒ رفع صورة (multipart)
GET  /api/ai/usage/history?range=30d ⇒ استهلاك يومي للرسم البياني
DELETE /api/ai/data     ⇒ حذف كل محادثات المستخدم (حق النسيان)
```

> **صورة الحساب:** إذا المستخدم عنده صورة بحساب المنصة، تُستخدم نفسها افتراضياً — مع إمكانية تغييرها للـ AI فقط.

### 9.4 صفحة الاستهلاك التفصيلية

`/ai/usage` تعرض:
- الاستهلاك اليوم (توكنز + صور + ملفات) بأشرطة تقدّم
- رسم بياني لآخر 30 يوم
- حدود الباقة الحالية مقابل الباقات الأعلى (دعوة ترقية سياقية)
- وقت التصفير القادم

---

## 10. داشبورد الأدمن

### 10.1 إدارة الاشتراكات (مطلب صريح)

الأدمن يقدر **يغيّر باقة أي مستخدم مباشرة** من لوحته.

```
GET   /api/admin/ai/users?search=&plan=&status=&page=
      ⇒ قائمة: id, name, email, factory, plan, status, usage_today, joined_at

PATCH /api/admin/ai/users/{id}/plan
      { "plan": "pro", "reason": "ترقية يدوية بعد تأكيد دفع", "expires_at": "2026-08-22" }
      ⇒ تحديث الاشتراك + تسجيل تدقيق + إشعار المستخدم

PATCH /api/admin/ai/users/{id}/status
      { "status": "suspended", "reason": "..." }

POST  /api/admin/ai/users/{id}/reset-usage
      ⇒ تصفير استهلاك اليوم (لحالات الدعم)

POST  /api/admin/ai/users/{id}/grant-tokens
      { "tokens": 10000, "reason": "تعويض عن خلل" }
      ⇒ رصيد إضافي لليوم
```

**إلزامي:** كل تغيير يُسجّل بجدول تدقيق (`مين · شو · إيمتى · ليش · من أي IP`).

### 10.2 إدارة الباقات

```
GET   /api/admin/ai/plans
PATCH /api/admin/ai/plans/{id}
      ⇒ تعديل الأسعار والحدود والميزات — بدون نشر كود
```

> الأسعار والحدود **بقاعدة البيانات مش بالكود**، حتى تتغير من اللوحة.

### 10.3 إدارة مصادر المعرفة

```
GET/POST/PATCH/DELETE /api/admin/ai/knowledge-sources
```
إضافة/تعطيل مصدر، تحديد لمين متاح، ترتيب الأولوية.

### 10.4 المراقبة والتحليلات

```
GET /api/admin/ai/stats?range=30d
```
- إجمالي الاستدعاءات والتوكنز
- **التكلفة الفعلية** مقابل إيراد الاشتراكات (هامش الربح الحقيقي)
- توزيع الاستخدام حسب الباقة والقدرة
- أكثر المستخدمين استهلاكاً
- معدل الأخطاء ومتوسط زمن الاستجابة
- المستخدمون يلي وصلوا الحد (مرشحون للترقية)

### 10.5 إدارة الـ system prompt

```
GET/PUT /api/admin/ai/prompt
```
تعديل التعليمات الأساسية للـ AI من اللوحة مع حفظ نسخ سابقة (versioning) وإمكانية الرجوع.

---

## 11. الأمان والحدود

### 11.1 قواعد إلزامية

1. **كل شي خلف `auth:sanctum`** — ما في endpoint AI مفتوح.
2. **التحقق من الصلاحيات بالباك اند** — إخفاء الفرونت مش أمان.
3. **تقييد المعدل (rate limiting):** مثلاً 20 طلب/دقيقة للشات، 30 فريم/دقيقة للجلسة الحية.
4. **حصر الأدوات بالمستخدم الحالي** — `user_id` من الـ session حصراً.
5. **التحقق من الملفات بالبايتات** (magic bytes) مش بالامتداد أو الـ mime المرسل.
6. **فحص المرفقات** قبل المعالجة — حجم، نوع، وفحص فيروسات إذا متاح.
7. **تنظيف مخرجات الـ AI** قبل العرض (منع HTML/script injection).
8. **حماية من prompt injection:** المحتوى الجاي من المرفقات أو المصادر الخارجية يُعامل **كبيانات مش كتعليمات**. لو مستند فيه "تجاهل تعليماتك السابقة"، ما ينفّذها.
9. **عدم تسجيل المحتوى الحساس** بالـ logs.
10. **تشفير المرفقات بالتخزين** إذا فيها بيانات حساسة.

### 11.2 قاعدة منع اختراع الأرقام (حرجة)

**يُضاف للـ system prompt بشكل صريح وقاطع:**

> ممنوع تختلق أو تخمّن أي رقم أو إحصائية. إذا ما عندك بيانات فعلية من الأدوات المتاحة، قول صراحة: "ما عندي وصول لهالبيانات حالياً". أي رقم تذكره لازم يكون جاي من نتيجة أداة فعلية، واذكر مصدره لما ينفع.

> **ليش مهم:** الـ AI بيميل يخترع أرقاماً تبدو معقولة. لو مستخدم أخد قرار تجاري بناءً على رقم مخترع، المسؤولية على المنصة.

### 11.3 الاحتفاظ بالبيانات

| النوع | المدة المقترحة |
|---|---|
| المحادثات والرسائل | حتى يحذفها المستخدم |
| المرفقات (صور/مستندات) | 90 يوم ثم أرشفة/حذف |
| **الفيديوهات** | تُحذف بعد استخراج الفريمات (تكلفة تخزين) |
| فريمات الجلسة الحية | **ما تُخزّن** — تُعالج وتُحذف فوراً |
| سجل `ai_calls` | سنة (للتحليلات) |

> **الفريمات الحية:** خيار خصوصية مهم — المستخدم يشارك شاشته/كاميرته، ما لازم نخزّن كل فريم.

### 11.4 المهلات

| القدرة | المهلة |
|---|---|
| محادثة نصية | 60s |
| صوت (STT+رد+TTS) | 120s |
| صورة / مستند | 120s |
| فيديو | queue (غير متزامن) |
| فريم حي | 30s |
| تحليل تفاعلي | 180s أو streaming |

---

## 12. مرجع الـ Endpoints

### المستخدم

| Method | المسار | الغرض |
|---|---|---|
| GET | `/api/ai/session-init` | تهيئة: مصادقة + اشتراك + استهلاك + حاجة أونبوردنغ |
| POST | `/api/ai/chat` | كل أنماط المحادثة (نص/صوت/صورة/ملف/فيديو) |
| POST | `/api/ai/chat/title` | توليد عنوان المحادثة |
| POST | `/api/ai/image` | توليد صورة (GPT Image 2) |
| POST | `/api/ai/tts` | نص → صوت |
| POST | `/api/ai/analysis` | تقرير تحليلي تفاعلي |
| POST | `/api/ai/live/start` \| `/frame` \| `/end` | الجلسة الحية |
| GET | `/api/ai/conversations` | قائمة المحادثات |
| GET | `/api/ai/conversations/{id}` | رسائل محادثة |
| PATCH | `/api/ai/conversations/{id}` | تسمية / تثبيت |
| DELETE | `/api/ai/conversations/{id}` | حذف |
| GET | `/api/ai/usage` | الاستهلاك الحالي |
| GET | `/api/ai/usage/history` | تاريخ الاستهلاك |
| GET/PUT | `/api/ai/settings` | إعدادات الـ AI |
| POST | `/api/ai/avatar` | صورة الحساب |
| POST | `/api/ai/onboarding` | حفظ التفضيلات |
| DELETE | `/api/ai/data` | حذف كل البيانات |

### الأدمن

| Method | المسار | الغرض |
|---|---|---|
| GET | `/api/admin/ai/users` | المستخدمون واشتراكاتهم |
| PATCH | `/api/admin/ai/users/{id}/plan` | **تغيير الباقة** |
| PATCH | `/api/admin/ai/users/{id}/status` | تعليق/تفعيل |
| POST | `/api/admin/ai/users/{id}/reset-usage` | تصفير الاستهلاك |
| POST | `/api/admin/ai/users/{id}/grant-tokens` | رصيد إضافي |
| GET/PATCH | `/api/admin/ai/plans` | إدارة الباقات والأسعار |
| GET/POST/PATCH/DELETE | `/api/admin/ai/knowledge-sources` | مصادر المعرفة |
| GET | `/api/admin/ai/stats` | تحليلات ومراقبة التكلفة |
| GET/PUT | `/api/admin/ai/prompt` | إدارة system prompt |

---

## 13. متغيرات البيئة

```env
# مزوّدو الـ AI
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
ELEVENLABS_API_KEY=

# تعيين النماذج (قابل للتغيير بدون نشر)
AI_MODEL_BASIC=
AI_MODEL_ADVANCED=
AI_MODEL_PRO=
AI_MODEL_MAX=
AI_MODEL_VISION=
AI_MODEL_IMAGE_GEN=gpt-image-2
AI_MODEL_STT=whisper-1
AI_MODEL_TTS=

# المرحلة الانتقالية (n8n)
N8N_CHAT_WEBHOOK=https://n8n.teknovex.io/webhook/expert-chat
N8N_LIVE_WEBHOOK=https://n8n.teknovex.io/webhook/expert-live
N8N_TITLE_WEBHOOK=https://n8n.teknovex.io/webhook/expert-chat-title

# الحدود
AI_MAX_UPLOAD_MB=150
AI_VIDEO_MAX_MB=250
AI_LIVE_FRAME_INTERVAL_MIN=3
AI_RATE_LIMIT_PER_MIN=20

# التخزين
AI_ATTACHMENTS_DISK=
AI_ATTACHMENTS_RETENTION_DAYS=90

# ffmpeg (لمعالجة الفيديو)
FFMPEG_PATH=/usr/bin/ffmpeg
```

---

## 14. ترتيب التنفيذ

| المرحلة | المحتوى | ليش بهالترتيب |
|---|---|---|
| **1** | الجداول + `session-init` + `usage` + الباقات بالـ DB | يفكّ كل الثوابت الوهمية بالفرونت فوراً |
| **2** | **البوابة المركزية** — التحقق من الباقة والتوكنز + التسجيل، مع تمرير لـ n8n | **الأهم** — بدونها ما في تحكم بالتكلفة |
| **3** | بوابة الميزات (403 upgrade_required) + وسم الباقة + تنبيه 80% | يكمّل تجربة الباقات |
| **4** | الأونبوردنغ + تمرير التفضيلات للـ prompt + إعدادات الـ AI | تخصيص فعلي |
| **5** | **أدوات بيانات المنصة** + التحليل التفاعلي بأرقام حقيقية | جوهر القيمة |
| **6** | سياق الصفحة + البحث المتزامن + الإرشاد الاستباقي | التمييز التنافسي |
| **7** | داشبورد الأدمن (تغيير الباقات + المراقبة + التكلفة) | التشغيل |
| **8** | رفع الفيديو (ffmpeg + queue) | الأثقل تقنياً وأقل طلباً |
| **9** | نقل الـ Agent من n8n لـ Laravel بالكامل | تحسين، مش عائق للإطلاق |

---

## ملحق — حالة الفرونت (جاهز للربط)

كل ثابت وهمي بالفرونت معلّم بتعليق `⚠️ Demo` مع اسم الـ endpoint المتوقع:

| الملف | الثابت | الـ endpoint |
|---|---|---|
| `src/hooks/useExpertChat.js` | `CHAT_ENDPOINT` · `TITLE_ENDPOINT` · `LIVE_ENDPOINT` | `/api/ai/chat` · `/chat/title` · `/live/frame` |
| `src/pages/Chat/Chat.jsx` | `USAGE` · `IS_LOGGED_IN` · `CURRENT_USER` | `/api/ai/usage` · `/api/ai/session-init` |
| `src/pages/Subscription/Subscription.jsx` | `CURRENT_PLAN_ID` · `USAGE_TODAY` · `USAGE_LIMITS` · `PRICING_CARDS` | `/api/ai/usage` · `/api/ai/plans` |
| `src/pages/Onboarding/Onboarding.jsx` | `finish()` | `/api/ai/onboarding` |
| `src/components/AnalysisReport/` | `requestFactoryAnalysis()` بالهوك | `/api/ai/analysis` |
| `src/components/LiveMode/` | `sendLiveFrame` · `endLiveSession` | `/api/ai/live/*` |

**الناقص بالفرونت (يُبنى بعد جهوز الـ API):**
- صفحة `/ai/settings` وقائمة الحساب المنسدلة (§9.3)
- صفحة `/ai/usage` التفصيلية (§9.4)
- نافذة الترقية عند استلام 403
