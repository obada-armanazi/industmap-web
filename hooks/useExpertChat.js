import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import axios from '../services/axios'
import { useAiSettings } from './useAiSettings'
import { buildChatContext, getAiCopy } from './aiCopy'
import { selectUser } from '../store/selectors/authSelector'

// ⚠️ مؤقت للتجربة فقط: بنتصل مباشرة على n8n webhook.
// لما يجهز endpoint الشات بـ Laravel (اللي بيتحقق من الحد اليومي قبل ما يبعت لـ n8n)،
// بدّل CHAT_ENDPOINT لمسار نسبي زي '/chat' وخليه يمشي عبر axios instance وVITE_API_URL.
export const CHAT_ENDPOINT = 'https://n8n.teknovex.io/webhook/expert-chat'
const TITLE_ENDPOINT = 'https://n8n.teknovex.io/webhook/expert-chat-title'
// مسار الجلسة الحية (كاميرا / مشاركة شاشة) — بيستقبل لقطة كل بضع ثواني
export const LIVE_ENDPOINT = 'https://n8n.teknovex.io/webhook/expert-live'

const CONVERSATION_KEY = 'industmap_expert_conversation_id'
const HISTORY_KEY = 'industmap_expert_conversation_history' // قائمة [{id, title, updatedAt}]
const MAX_HISTORY_ITEMS = 30
const MAX_PINNED_ITEMS = 3 // أقصى عدد محادثات مثبّتة بالشريط الجانبي
const messagesKeyFor = (id) => `industmap_expert_messages_${id}`

// المثبّتة دايماً فوق (بالترتيب الأحدث تثبيتاً)، بعدها الباقي حسب وقت الإنشاء
const sortHistory = (list) => {
  const pinned = list
    .filter((c) => c.pinned)
    .sort((a, b) => (b.pinnedAt ?? 0) - (a.pinnedAt ?? 0))
  const rest = list
    .filter((c) => !c.pinned)
    .sort((a, b) => (b.createdAt ?? b.updatedAt ?? 0) - (a.createdAt ?? a.updatedAt ?? 0))
  return [...pinned, ...rest]
}

const getOrCreateConversationId = () => {
  let id = localStorage.getItem(CONVERSATION_KEY)
  if (!id) {
    id = crypto.randomUUID?.() ?? `conv_${Date.now()}_${Math.random().toString(36).slice(2)}`
    localStorage.setItem(CONVERSATION_KEY, id)
  }
  return id
}

// ⚠️ سجل المحادثات بالشريط الجانبي بيتخزن محلياً بالمتصفح (localStorage) مشان يرجع فوراً
// بدون ما يحتاج طلب شبكة. محتوى كل رسالة أصلاً بينحفظ دائماً وبشكل دائم على Google Sheets
// من طرف n8n (Log User Message / Log Assistant Reply) بغض النظر عن هاد التخزين المحلي —
// هاد بس مسؤول عن "استرجاع المحادثة بنفس الجهاز/المتصفح" بسرعة.
// الترتيب ثابت حسب وقت إنشاء كل محادثة (الأحدث إنشاءً فوق) — مش حسب آخر رسالة،
// مشان المحادثة المفتوحة حالياً ما "تقفز" لفوق كل ما تتبادل رسالة وتلخبط المستخدم.
// المحادثات المثبّتة (pinned) بتضل فوق الكل، بحد أقصى MAX_PINNED_ITEMS.
const loadHistoryList = () => {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? sortHistory(list) : []
  } catch {
    return []
  }
}

// بترتّب القائمة (مثبّتة فوق) قبل ما تحفظها، وبترجّع نفس القائمة المرتّبة مشان الواجهة تنعرض صح فوراً
const saveHistoryList = (list) => {
  const sorted = sortHistory(list).slice(0, MAX_HISTORY_ITEMS)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(sorted))
  return sorted
}

const loadMessagesFor = (id) => {
  try {
    const raw = localStorage.getItem(messagesKeyFor(id))
    const list = raw ? JSON.parse(raw) : null
    return Array.isArray(list) && list.length ? list : null
  } catch {
    return null
  }
}

// رسالة الترحيب النصية — بتتبدّل مع الاسم واللغة من الإعدادات
const makeWelcome = (settings) => ({
  role: 'assistant',
  content: getAiCopy(settings?.language).welcome(settings?.callName?.trim() || ''),
})

// ميزتين صوت منفصلتين:
// 1) قراءة الردود صوتياً للرسائل المكتوبة (نصية) — عبر Web Speech API المدمجة بالمتصفح، مجاناً.
// 2) وضع "مكالمة صوتية" حقيقي (متل GPT): تسجيل صوتك -> يترسل لـ n8n -> Whisper يحوّله نص ->
//    الخبير يجاوب -> OpenAI TTS يحوّل الجواب لصوت -> يرجع الاثنين (نص + صوت) ويصيرو رسائل بالشات
//    ويشتغل صوت الرد تلقائياً. هاد يحتاج ميكروفون (MediaRecorder) وباك اند (n8n) يدعمه.
const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window
const micSupported =
  typeof window !== 'undefined' &&
  Boolean(navigator?.mediaDevices?.getUserMedia) &&
  typeof window.MediaRecorder !== 'undefined'

const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result.split(',')[1] ?? '')
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })

// رفع ملفات: مستندات (PDF/MD) بيتقروا فعلياً من طرف الخبير عبر n8n، وصور بتنعرض كمعاينة
// وبتنبعت لـ Claude يحللها (vision).
// 10MB حد أقصى للمستندات (PDF/MD) — بعد ترميز base64 بيصير ~13.3MB، وهاد بيضل
// تحت حد n8n الافتراضي (16MB) وحد nginx (25m) فبيمر بدون أي إعدادات سيرفر إضافية.
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024
const MAX_IMAGE_UPLOAD_BYTES = 20 * 1024 * 1024 // حد أقصى منطقي للصورة الأصلية قبل الضغط
// Claude عندها حد أقصى صارم لحجم الصورة المشفّرة base64 (5MB) — وترميز base64 بيكبّر الحجم
// حوالي 33%، فلازم حجم البايتات الخام بعد الضغط يضل تحت ~3.5MB مشان النتيجة النهائية تضل
// بأمان تحت الـ 5MB. سكرين شوت PNG عادي بسهولة بيتخطى هاد الحد قبل الضغط.
const MAX_IMAGE_SIZE_BYTES = 3.5 * 1024 * 1024
const MAX_IMAGE_DIMENSION = 1568 // أقصى دقة موصى فيها من Anthropic أصلاً، أكبر منها ما في فايدة إضافية بالتحليل
const ALLOWED_DOC_EXTENSIONS = ['.pdf', '.md']
const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']
// SVG بيتحوّل لصورة نقطية (raster) قبل التحليل — نماذج الـ vision بتقرا PNG/JPEG مش SVG.
// إذا الـ SVG ما عنده أبعاد جوهرية (viewBox بدون width/height) منستخدم هالمقاس.
const SVG_RASTER_SIZE = 1024

const getFileExtension = (filename) => {
  const dot = filename.lastIndexOf('.')
  return dot === -1 ? '' : filename.slice(dot).toLowerCase()
}

// يصغّر أبعاد الصورة ويحوّلها JPEG بجودة معقولة قبل الإرسال — عشان تضل دايماً تحت حد
// Claude لحجم الصور (5MB بعد ترميز base64)، بغض النظر عن حجم/صيغة الصورة الأصلية.
const resizeImageForVision = (file, quality = 0.85) =>
  new Promise((resolve, reject) => {
    const isSvg = file.type === 'image/svg+xml' || getFileExtension(file.name) === '.svg'
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      // SVG ممكن يرجع أبعاد 0 إذا ما عنده width/height صريحة — منستخدم مقاس افتراضي
      let width = img.naturalWidth || img.width || (isSvg ? SVG_RASTER_SIZE : 0)
      let height = img.naturalHeight || img.height || (isSvg ? SVG_RASTER_SIZE : 0)
      if (!width || !height) {
        reject(new Error('تعذّر تحديد أبعاد الصورة'))
        return
      }
      if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
        const scale = MAX_IMAGE_DIMENSION / Math.max(width, height)
        width = Math.round(width * scale)
        height = Math.round(height * scale)
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      // SVG غالباً شفاف — منحطله خلفية بيضا حتى ما يطلع أسود بعد التحويل لـ JPEG
      if (isSvg) {
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, width, height)
      }
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('تعذّر ضغط الصورة'))),
        'image/jpeg',
        quality
      )
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(
        new Error(
          isSvg
            ? 'تعذّر قراءة ملف SVG — تأكد إنه ملف صحيح وما بيحتوي روابط خارجية.'
            : 'تعذّر تحميل الصورة'
        )
      )
    }
    img.src = objectUrl
  })

// Hook مشترك لمنطق الشات — يستخدمه الـ widget الصغير وصفحة الشات الكاملة سوا
// عشان يضلوا يتشاركوا نفس المحادثة (conversation_id) ونفس المنطق (نص + صوت).
export const useExpertChat = () => {
  // بيانات المستخدم الحقيقية (لو مسجّل دخول) — جايين من GET /v1/auth/me أو رد التحقق
  // (verifyOtpThunk)، مش قيمة موضوعة يدوياً. axios instance (services/axios.js) عم يرفق
  // Authorization: Bearer <token> تلقائياً بكل الطلبات (حتى لـ n8n) بفضل interceptors.js،
  // فالسيرفر (n8n لاحقاً) بيقدر يتحقق من هوية المستخدم فعلياً عبر GET /v1/auth/me
  // بدل ما يوثق بس بالـ user_id المُرسل هون (اللي ممكن أي حد يزوّره).
  const currentUser = useSelector(selectUser)
  const { settings, set: setSetting } = useAiSettings()
  const settingsRef = useRef(settings)
  settingsRef.current = settings

  const conversationId = useRef(getOrCreateConversationId())
  // لما تفتح الصفحة من جديد، رجّع آخر محادثة كانت مفتوحة (إذا محفوظة محلياً) — إلا إذا حفظ السجل مطفي
  const [messages, setMessages] = useState(() => {
    if (!settings.saveHistory) return [makeWelcome(settings)]
    return loadMessagesFor(conversationId.current) ?? [makeWelcome(settings)]
  })
  const [conversationHistory, setConversationHistory] = useState(() =>
    settings.saveHistory ? loadHistoryList() : []
  )
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  // الرد الصوتي مربوط بإعدادات الـ AI (مصدر حقيقة واحد)
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(() => Boolean(settings.voiceReply))
  const [attachedFile, setAttachedFile] = useState(null) // { name, mimeType, base64 }
  const [attachError, setAttachError] = useState(null)
  const [isSpeaking, setIsSpeaking] = useState(false) // الرد الصوتي (TTS) عم يشتغل هلق
  const [historyNotice, setHistoryNotice] = useState(null) // رسالة تنبيه مؤقتة (متل حد التثبيت)
  // نافذة خطأ مخصصة (popup) لأي مشكلة تصير أثناء الكلام مع الخبير بوضع الصوت الكامل —
  // { message, retry } — retry بيعيد نفس المحاولة يلي فشلت (إعادة إرسال التسجيل أو إعادة فتح المايك)
  const [voiceErrorDialog, setVoiceErrorDialog] = useState(null)

  const bottomRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  // يسمح نوقف طلب الشبكة الحالي (وقت "عم يفكر") أو نستبدله فوراً برسالة جديدة —
  // abortReasonRef بيميّز بين وقفة يدوية من المستخدم (بتظهر رسالة "تم إيقاف الرد")
  // ووقفة تلقائية لأنو صار في رسالة جديدة (بلا أي رسالة إضافية — الرد الجديد عم يجهّز).
  const abortControllerRef = useRef(null)
  const abortReasonRef = useRef(null) // 'user' | 'superseded'

  const stopGenerating = () => {
    if (!abortControllerRef.current) return
    abortReasonRef.current = 'user'
    abortControllerRef.current.abort()
  }

  // يوقف أي طلب شغال بهدوء (بدون رسالة) — تُستدعى دائماً أول ما يبعث المستخدم رسالة
  // جديدة، حتى لو كان في رد قديم لسا عم "يفكر" أو عم "يتحرك" (typewriter)
  const supersedeGenerating = () => {
    if (!abortControllerRef.current) return
    abortReasonRef.current = 'superseded'
    abortControllerRef.current.abort()
  }

  // مزامنة تبديل الرد الصوتي من الإعدادات
  useEffect(() => {
    setVoiceReplyEnabled(Boolean(settings.voiceReply))
    if (!settings.voiceReply && ttsSupported) window.speechSynthesis.cancel()
  }, [settings.voiceReply])

  // حدّث رسالة الترحيب لما يتغيّر الاسم أو اللغة — بس إذا المحادثة لسا فاضية
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length !== 1 || prev[0]?.role !== 'assistant') return prev
      return [makeWelcome(settings)]
    })
  }, [settings.callName, settings.language])

  // إطفاء حفظ السجل → امسح التخزين المحلي فوراً
  useEffect(() => {
    if (settings.saveHistory) return
    Object.keys(localStorage)
      .filter((k) => k.startsWith('industmap_expert_'))
      .forEach((k) => localStorage.removeItem(k))
    setConversationHistory([])
  }, [settings.saveHistory])

  // عند مغادرة الصفحة بدون حفظ السجل — امسح أي بقايا
  useEffect(() => {
    const wipe = () => {
      if (settingsRef.current.saveHistory) return
      Object.keys(localStorage)
        .filter((k) => k.startsWith('industmap_expert_'))
        .forEach((k) => localStorage.removeItem(k))
    }
    window.addEventListener('beforeunload', wipe)
    return () => {
      window.removeEventListener('beforeunload', wipe)
      wipe()
    }
  }, [])

  // كل ما تتغير رسائل المحادثة الحالية: احفظها محلياً (إذا مسموح) وحدّث عنوانها بالشريط الجانبي
  useEffect(() => {
    if (messages.length <= 1) return // لسا بس رسالة الترحيب، ما في داعي نسجلها بالسجل
    if (!settingsRef.current.saveHistory) return

    localStorage.setItem(messagesKeyFor(conversationId.current), JSON.stringify(messages))

    setConversationHistory((prev) => {
      const existing = prev.find((c) => c.id === conversationId.current)
      if (existing) {
        // المحادثة موجودة بالسجل قبل — بنحدّث بس وقت آخر رسالة، وبدون ما نحرّك مكانها
        // بالترتيب (الترتيب ثابت حسب وقت الإنشاء، مش آخر نشاط) مشان ما تقفز فوق وتلخبط المستخدم.
        if (existing.aiTitled) {
          const updated = prev.map((c) =>
            c.id === conversationId.current ? { ...c, updatedAt: Date.now() } : c
          )
          return saveHistoryList(updated)
        }
        const firstUserMessage = messages.find((m) => m.role === 'user')
        const title = firstUserMessage?.content?.slice(0, 48) || 'محادثة بدون عنوان'
        const updated = prev.map((c) =>
          c.id === conversationId.current ? { ...c, title, updatedAt: Date.now() } : c
        )
        return saveHistoryList(updated)
      }

      // محادثة جديدة كلياً بالسجل — بتتضاف بوقت إنشاء ثابت (createdAt) بيحدد مكانها الدائم بالترتيب
      const firstUserMessage = messages.find((m) => m.role === 'user')
      const title = firstUserMessage?.content?.slice(0, 48) || 'محادثة بدون عنوان'
      const now = Date.now()
      const updated = [
        { id: conversationId.current, title, createdAt: now, updatedAt: now, aiTitled: false },
        ...prev,
      ]
      return saveHistoryList(updated)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages])

  // يطلب من الخبير عنوان قصير وذكي للمحادثة (بعد أول رد) بدل الاعتماد على أول جملة كتبها المستخدم
  const requestConversationTitle = async (userText, replyText, forId) => {
    try {
      const { data } = await axios.post(
        TITLE_ENDPOINT,
        { message: userText, reply: replyText },
        { timeout: 15000 }
      )
      const title = data?.title?.toString().trim()
      if (!title) return

      setConversationHistory((prev) => {
        const updated = prev.map((c) => (c.id === forId ? { ...c, title, aiTitled: true } : c))
        return saveHistoryList(updated)
      })
    } catch (err) {
      // مش خطأ حرج — العنوان البديل (أول جملة) بيضل موجود، فبس نسجله باللوغ
      console.error('تعذّر توليد عنوان المحادثة:', err)
    }
  }

  // يثبّت/يلغي تثبيت محادثة بأعلى السجل — بحد أقصى MAX_PINNED_ITEMS مثبّتة بنفس الوقت
  const togglePinConversation = (id) => {
    setConversationHistory((prev) => {
      const target = prev.find((c) => c.id === id)
      if (!target) return prev

      if (!target.pinned) {
        const pinnedCount = prev.filter((c) => c.pinned).length
        if (pinnedCount >= MAX_PINNED_ITEMS) {
          setHistoryNotice(`ما بتقدر تثبّت أكتر من ${MAX_PINNED_ITEMS} محادثات. لازم تلغي تثبيت وحدة أول.`)
          return prev
        }
      }

      const updated = prev.map((c) =>
        c.id === id
          ? c.pinned
            ? { ...c, pinned: false, pinnedAt: undefined }
            : { ...c, pinned: true, pinnedAt: Date.now() }
          : c
      )
      return saveHistoryList(updated)
    })
  }

  // يعيد تسمية محادثة يدوياً — وبيعتبرها "معنونة" (aiTitled) مشان ما يصير override
  // للعنوان الجديد لاحقاً من منطق العنوان التلقائي (أول جملة / عنوان الخبير الذكي)
  const renameConversation = (id, newTitle) => {
    const title = newTitle?.trim()
    if (!title) return
    setConversationHistory((prev) => {
      const updated = prev.map((c) => (c.id === id ? { ...c, title, aiTitled: true } : c))
      return saveHistoryList(updated)
    })
  }

  // يحذف محادثة نهائياً من السجل المحلي (رسائلها + مكانها بالشريط الجانبي)
  const deleteConversation = (id) => {
    localStorage.removeItem(messagesKeyFor(id))

    setConversationHistory((prev) => {
      const updated = saveHistoryList(prev.filter((c) => c.id !== id))

      // إذا حذفنا المحادثة المفتوحة حالياً، لازم ننقل لمحادثة تانية أو نبلش وحدة جديدة
      if (id === conversationId.current) {
        const next = updated[0]
        if (next) {
          localStorage.setItem(CONVERSATION_KEY, next.id)
          conversationId.current = next.id
          setMessages(loadMessagesFor(next.id) ?? [makeWelcome(settingsRef.current)])
        } else {
          const newId = crypto.randomUUID?.() ?? `conv_${Date.now()}_${Math.random().toString(36).slice(2)}`
          localStorage.setItem(CONVERSATION_KEY, newId)
          conversationId.current = newId
          setMessages([makeWelcome(settingsRef.current)])
        }
        setInput('')
        setError(null)
        setAttachedFile(null)
        setAttachError(null)
      }

      return updated
    })
  }

  // بيضيف كرت "انتهت المحادثة الصوتية" بالمحادثة (متل ChatGPT) لما المستخدم يسكر وضع الصوت
  // بعد ما تبادل رسالة وحدة أو أكتر — بيحمل مدة المكالمة وقابل للإخفاء.
  const endVoiceSession = (durationSeconds) => {
    setMessages((prev) => [
      ...prev,
      {
        role: 'system',
        kind: 'voice-ended',
        id: crypto.randomUUID?.() ?? `voice_${Date.now()}`,
        duration: durationSeconds,
      },
    ])
  }

  // بيشيل رسالة محددة من المحادثة (مستخدم حالياً لإخفاء كرت "انتهت المحادثة الصوتية")
  const removeMessage = (id) => {
    setMessages((prev) => prev.filter((m) => m.id !== id))
  }

  // بيحدّث محتوى رسالة موجودة بحالها (مستخدم لتحديث بطاقة تقرير التحليل تدريجياً)
  const updateMessage = (id, updater) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? updater(m) : m)))
  }

  // ⚠️ محاكاة مؤقتة (Demo) لتقرير "تحليل أداء المصنع" بالكامل من طرف الفرونت إند —
  // لحد ما يجهز endpoint حقيقي بالباك اند (Laravel) يرجع نفس شكل الـ JSON هاد
  // (type: analysis_progress ثم type: analysis_report) بناءً على بيانات المصنع الفعلية.
  // لما يجهز الـ endpoint، بدّل جسم هاي الدالة باستدعاء axios عادي بدل setTimeout/بيانات وهمية،
  // مع الحفاظ على نفس شكل الرسائل يلي بتتضاف لـ messages (kind: 'analysis', analysisData: {...}).
  const requestFactoryAnalysis = (rangeLabel = 'آخر 6 شهور') => {
    if (loading) return
    const messageId = crypto.randomUUID?.() ?? `analysis_${Date.now()}`

    setMessages((prev) => [
      ...prev,
      {
        role: 'user',
        content: `حلّل أداء المصنع خلال ${rangeLabel}`,
      },
      {
        role: 'assistant',
        kind: 'analysis',
        id: messageId,
        analysisData: {
          type: 'analysis_progress',
          steps: [
            { label: 'بيجيب بيانات الإنتاج...', status: 'in_progress' },
            { label: 'بيقارن الموردين والتكاليف...', status: 'pending' },
            { label: 'بيجهّز الرؤى والتوصيات...', status: 'pending' },
          ],
          progress_percent: 15,
        },
      },
    ])

    const step2 = setTimeout(() => {
      updateMessage(messageId, (m) => ({
        ...m,
        analysisData: {
          type: 'analysis_progress',
          steps: [
            { label: 'بيجيب بيانات الإنتاج...', status: 'done' },
            { label: 'بيقارن الموردين والتكاليف...', status: 'in_progress' },
            { label: 'بيجهّز الرؤى والتوصيات...', status: 'pending' },
          ],
          progress_percent: 65,
        },
      }))
    }, 1100)

    const step3 = setTimeout(() => {
      updateMessage(messageId, (m) => ({
        ...m,
        analysisData: {
          type: 'analysis_report',
          summary:
            'أداء مصنعك خلال 6 شهور آخر بشكل عام إيجابي — الإنتاج ارتفع وتكلفة الوحدة انخفضت، لكن نسبة التوقف زادت قليلاً بالشهرين الأخيرين.',
          kpis: [
            { label: 'الإنتاج الشهري', value: '18,420 وحدة', change: '+12.4%', trend: 'positive' },
            { label: 'تكلفة الوحدة', value: '42.6 ج.م', change: '-6.1%', trend: 'positive' },
            { label: 'نسبة التوقف', value: '4.8%', change: '+1.2%', trend: 'negative' },
            { label: 'الالتزام بالمواعيد', value: '91%', change: '+3.4%', trend: 'positive' },
          ],
          chart: {
            title: 'الإنتاج الشهري مقابل تكلفة الوحدة',
            labels: ['فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو'],
            series: [
              { name: 'الإنتاج (وحدة)', data: [14200, 15050, 15890, 16700, 17510, 18420] },
              { name: 'تكلفة الوحدة (ج.م)', data: [48.1, 47.0, 46.2, 45.0, 43.8, 42.6] },
            ],
          },
          table: {
            columns: ['الشهر', 'الإنتاج (وحدة)', 'نسبة التوقف', 'التغيير'],
            rows: [
              ['فبراير', '14,200', '3.1%', '+4%'],
              ['مارس', '15,050', '3.4%', '+6%'],
              ['أبريل', '15,890', '3.9%', '+5.6%'],
              ['مايو', '16,700', '4.2%', '+5.1%'],
              ['يونيو', '17,510', '4.5%', '+4.8%'],
              ['يوليو', '18,420', '4.8%', '+5.2%'],
            ],
          },
          recommendations: [
            'نسبة التوقف زادت تدريجياً خلال آخر 3 شهور — ينصح بمراجعة صيانة خطوط الإنتاج الأكثر استخداماً.',
            'انخفاض تكلفة الوحدة إيجابي ومستمر — فرصة لتسعير أكثر تنافسية للعملاء الجدد.',
            'الالتزام بالمواعيد تحسّن تدريجياً — فرصة جيدة للتفاوض على شروط أفضل مع كبار العملاء.',
          ],
          actions: {
            download_pdf: true,
            share_report: true,
            open_dashboard_url: '/dashboard/analytics?range=6m',
            save_as_insight: true,
          },
          conversation_id: conversationId.current,
        },
      }))
    }, 2500)

    // مو ضروري cleanup صارم هون (Demo بس) — بس منمنع memory leak لو الكومبوننت اتشال بينص التوقيت
    return () => {
      clearTimeout(step2)
      clearTimeout(step3)
    }
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // تنبيه حد التثبيت بيختفي لحاله بعد شوي
  useEffect(() => {
    if (!historyNotice) return
    const timer = setTimeout(() => setHistoryNotice(null), 3500)
    return () => clearTimeout(timer)
  }, [historyNotice])

  const speak = (text) => {
    if (!ttsSupported || !text) return
    const s = settingsRef.current
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = s.language === 'en' ? 'en-US' : 'ar-SA'
    utterance.rate = s.voice?.includes('lively') ? 1.08 : 0.95
    utterance.pitch = s.voice?.startsWith('male') ? 0.85 : 1.05

    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices()
      if (!voices.length) return
      const langPrefix = s.language === 'en' ? 'en' : 'ar'
      const pool = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix))
      const wantMale = s.voice?.startsWith('male')
      const scored = (pool.length ? pool : voices).map((v) => {
        const name = `${v.name} ${v.voiceURI}`.toLowerCase()
        let score = 0
        if (wantMale && /(male|david|mark|thomas|george|james)/.test(name)) score += 2
        if (!wantMale && /(female|zira|samantha|susan|karen|moira|tessa)/.test(name)) score += 2
        if (v.lang.toLowerCase().startsWith(langPrefix)) score += 1
        return { v, score }
      })
      scored.sort((a, b) => b.score - a.score)
      if (scored[0]?.score > 0) utterance.voice = scored[0].v
    }
    pickVoice()
    // بعض المتصفحات بتحمّل الأصوات بشكل متأخر
    if (!window.speechSynthesis.getVoices().length) {
      window.speechSynthesis.onvoiceschanged = () => {
        pickVoice()
        window.speechSynthesis.onvoiceschanged = null
      }
    }

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    window.speechSynthesis.speak(utterance)
  }

  const withChatContext = (body) => {
    const s = settingsRef.current
    const ctx = buildChatContext(s)
    // لو الـ webhook ما بيقرأ settings بعد، منحقن التعليمات والسياق بنص الرسالة
    let message = body.message
    if (typeof message === 'string' && message.length) {
      const hints = []
      if (ctx.instructions) hints.push(`User instructions: ${ctx.instructions}`)
      hints.push(`Reply language: ${ctx.language === 'en' ? 'English' : 'Arabic'}`)
      if (ctx.call_name) hints.push(`Address the user as: ${ctx.call_name}`)
      if (ctx.role) hints.push(`User role: ${ctx.role}`)
      if (ctx.sector) hints.push(`Industry sector: ${ctx.sector}`)
      if (ctx.focus?.length) hints.push(`Focus areas: ${ctx.focus.join(', ')}`)
      if (!ctx.capabilities.platform_search) hints.push('Do not search the platform catalog.')
      if (!ctx.capabilities.memory) hints.push('Do not rely on long-term memory from past chats.')
      if (!ctx.capabilities.context_aware) hints.push('Ignore current-page context.')
      message = `[IndustChat context — follow strictly]\n${hints.join('\n')}\n\n[User message]\n${message}`
    }
    return {
      ...body,
      ...(message !== undefined ? { message } : {}),
      settings: ctx,
    }
  }

  const playBase64Audio = (base64Audio) => {
    if (!base64Audio) return
    const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`)
    audio.onplay = () => setIsSpeaking(true)
    audio.onended = () => setIsSpeaking(false)
    audio.onerror = () => setIsSpeaking(false)
    audio.play().catch((err) => {
      setIsSpeaking(false)
      console.error('تعذّر تشغيل الصوت:', err)
    })
  }

  const toggleVoiceReply = () => {
    setVoiceReplyEnabled((prev) => {
      const next = !prev
      if (!next && ttsSupported) window.speechSynthesis.cancel()
      setSetting('voiceReply', next)
      return next
    })
  }

  // اختيار ملف مستند مرفق (PDF أو MD بس) — بيتحول base64 ويضل بالحالة لحد ما يترسل مع الرسالة الجاية
  const attachFile = async (file) => {
    setAttachError(null)
    if (!file) return

    const ext = getFileExtension(file.name)
    if (!ALLOWED_DOC_EXTENSIONS.includes(ext)) {
      setAttachError('بس ملفات PDF أو Markdown (.md) مسموحة حالياً.')
      return
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setAttachError('حجم الملف كبير زيادة (الحد الأقصى 10MB).')
      return
    }

    try {
      const base64 = await blobToBase64(file)
      const mimeType = ext === '.pdf' ? 'application/pdf' : 'text/markdown'
      setAttachedFile({ name: file.name, mimeType, base64, type: 'document' })
    } catch (err) {
      setAttachError('تعذّر قراءة الملف. حاول مرة تانية.')
      console.error(err)
    }
  }

  // اختيار صورة مرفقة — بتنعرض كمعاينة صغيرة (thumbnail)، وبتنضغط/تصغّر تلقائياً قبل
  // الإرسال (JPEG + أقصى 1568px) عشان تضل دايماً تحت حد حجم الصور المسموح عند Claude.
  const attachImage = async (file) => {
    setAttachError(null)
    if (!file) return

    const ext = getFileExtension(file.name)
    if (!ALLOWED_IMAGE_EXTENSIONS.includes(ext)) {
      setAttachError('بس صور JPG أو PNG أو WEBP أو GIF أو SVG مسموحة.')
      return
    }
    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
      setAttachError('حجم الصورة كبير زيادة (الحد الأقصى 20MB).')
      return
    }

    try {
      let compressed = await resizeImageForVision(file, 0.85)
      if (compressed.size > MAX_IMAGE_SIZE_BYTES) {
        compressed = await resizeImageForVision(file, 0.6) // محاولة تانية بجودة أقل لو لسا كبيرة
      }
      const base64 = await blobToBase64(compressed)
      setAttachedFile({ name: file.name, mimeType: 'image/jpeg', base64, type: 'image' })
    } catch (err) {
      setAttachError('تعذّر معالجة الصورة. حاول مرة تانية.')
      console.error(err)
    }
  }

  const removeAttachedFile = () => {
    setAttachedFile(null)
    setAttachError(null)
  }

  // يبلش محادثة جديدة (زر "محادثة جديدة") — بيولّد conversation_id جديد وينظف الشات الحالي
  const resetConversation = () => {
    const newId = crypto.randomUUID?.() ?? `conv_${Date.now()}_${Math.random().toString(36).slice(2)}`
    localStorage.setItem(CONVERSATION_KEY, newId)
    conversationId.current = newId
    setMessages([makeWelcome(settingsRef.current)])
    setInput('')
    setError(null)
    setAttachedFile(null)
    setAttachError(null)
  }

  // يرجع لمحادثة سابقة من الشريط الجانبي — بيسترجع رسائلها المحفوظة محلياً
  const loadConversation = (id) => {
    if (id === conversationId.current) return
    localStorage.setItem(CONVERSATION_KEY, id)
    conversationId.current = id
    setMessages(loadMessagesFor(id) ?? [makeWelcome(settingsRef.current)])
    setInput('')
    setError(null)
    setAttachedFile(null)
    setAttachError(null)
  }

  // إرسال رسالة نصية عادية (مكتوبة) — ممكن تترافق مع ملف مرفق (PDF/MD)
  const sendMessage = async (e) => {
    e?.preventDefault?.()
    const text = input.trim()
    if (!text && !attachedFile) return

    // في رد قديم لسا شغال (تفكير أو تحريك)؟ وقفه بهدوء فوراً — هاي الرسالة الجديدة
    // عم تاخد مكانه مباشرة، بلا أي رسالة "تم الإيقاف" مزعجة
    supersedeGenerating()

    const isFirstExchange = messages.length <= 1 // لسا بس رسالة الترحيب = أول سؤال فعلي بهاي المحادثة
    const forId = conversationId.current
    const fileToSend = attachedFile
    const isImage = fileToSend?.type === 'image'

    setMessages((prev) => [
      ...prev,
      {
        role: 'user',
        content: text,
        attachmentName: fileToSend?.name,
        attachmentType: fileToSend?.type,
        // معاينة الصورة بالفقاعة نفسها (data URL) — بس للصور، المستندات بتظل بأيقونة
        attachmentPreview: isImage ? `data:${fileToSend.mimeType};base64,${fileToSend.base64}` : undefined,
      },
    ])
    setInput('')
    setAttachedFile(null)
    setLoading(true)
    setError(null)

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const { data } = await axios.post(
        CHAT_ENDPOINT,
        withChatContext({
          message: text,
          conversation_id: conversationId.current,
          user_id: currentUser?.id ?? null,
          // مستندات (PDF/MD) وصور سوا بينترسلو للباك اند — الخبير هلق بيحلل الصور كمان (vision)
          ...(fileToSend
            ? {
                file: {
                  name: fileToSend.name,
                  mime_type: fileToSend.mimeType,
                  content: fileToSend.base64,
                },
              }
            : {}),
        }),
        // الوكيل أحياناً بيستخدم أدوات (بحث بقاعدة المعرفة، تسجيل بالـ Sheets) وهاد بياخد
        // أكتر من الـ 10 ثواني الافتراضية لباقي طلبات الموقع. توليد الصور بالذات بياخد وقت
        // أطول بكتير (٤٠-٦٠ ثانية أحياناً)، فمددنا المهلة لدقيقتين تحسباً.
        { timeout: 120000, signal: controller.signal }
      )

      const reply = data?.reply ?? 'ما وصل رد من الخبير.'
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: reply,
          // إذا كان الرد فيه صورة متولّدة (من أداة توليد الصور بال n8n)
          imageBase64: data?.image || undefined,
          imageMimeType: data?.mime_type || 'image/png',
        },
      ])

      if (voiceReplyEnabled) speak(reply)
      // أول تبادل بهاي المحادثة؟ خلي الخبير يولّد عنوان قصير وذكي إلها
      if (isFirstExchange) requestConversationTitle(text, reply, forId)
    } catch (err) {
      if (axios.isCancel(err) || err.code === 'ERR_CANCELED') {
        // بس لو المستخدم نفسه ضغط "إيقاف" منعرض رسالة — لو انقطع لأنو رسالة جديدة
        // استبدلته (superseded) منسكت، لأنو الرد الجديد عم يتجهّز أصلاً
        if (abortReasonRef.current === 'user') {
          setMessages((prev) => [...prev, { role: 'assistant', content: 'تم إيقاف الرد.' }])
        }
      } else {
        // لما يصير الحد اليومي مفعّل بـ Laravel، هون رح توصل رسالة 402
        setError('صار في خطأ بالاتصال بالخبير الصناعي. حاول مرة تانية.')
        console.error(err)
      }
    } finally {
      // لا تلمس loading/abortControllerRef إلا إذا هاد الطلب لسا هو "الحالي" —
      // لو انسحب (superseded) فالطلب الجديد ماسك abortControllerRef هلق وهو المسؤول عنها
      if (abortControllerRef.current === controller) {
        setLoading(false)
        abortControllerRef.current = null
      }
    }
  }

  // إرسال لقطة كاميرا (صورة ملتقطة أو لقطات مجمّعة من فيديو) للخبير ليحللها —
  // بيمشي على نفس مسار تحليل الصور (vision) الموجود بالـ n8n بدون أي تعديل باك اند.
  const sendCameraCapture = async (base64Jpeg, promptText, captureLabel = 'camera-capture.jpg') => {
    if (!base64Jpeg) return

    supersedeGenerating()

    const isFirstExchange = messages.length <= 1
    const forId = conversationId.current
    const text = promptText?.trim() || 'حلّل هي اللقطة من الكاميرا وقلي شو شايف فيها وأي ملاحظات مهمة صناعياً.'

    setMessages((prev) => [
      ...prev,
      {
        role: 'user',
        content: text,
        attachmentName: captureLabel,
        attachmentType: 'image',
        attachmentPreview: `data:image/jpeg;base64,${base64Jpeg}`,
      },
    ])
    setLoading(true)
    setError(null)

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const { data } = await axios.post(
        CHAT_ENDPOINT,
        withChatContext({
          message: text,
          conversation_id: conversationId.current,
          user_id: currentUser?.id ?? null,
          file: { name: captureLabel, mime_type: 'image/jpeg', content: base64Jpeg },
        }),
        { timeout: 120000, signal: controller.signal }
      )

      const reply = data?.reply ?? 'ما وصل رد من الخبير.'
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: reply,
          imageBase64: data?.image || undefined,
          imageMimeType: data?.mime_type || 'image/png',
        },
      ])

      if (voiceReplyEnabled) speak(reply)
      if (isFirstExchange) requestConversationTitle(text, reply, forId)
    } catch (err) {
      if (axios.isCancel(err) || err.code === 'ERR_CANCELED') {
        if (abortReasonRef.current === 'user') {
          setMessages((prev) => [...prev, { role: 'assistant', content: 'تم إيقاف الرد.' }])
        }
      } else {
        setError('صار في خطأ بتحليل اللقطة. حاول مرة تانية.')
        console.error(err)
      }
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false)
        abortControllerRef.current = null
      }
    }
  }

  /**
   * ===== الجلسة الحية (Live Camera / Screen Share) =====
   *
   * بترسل لقطة واحدة للتحليل الفوري وبترجع تعليق قصير — بدون ما تضيف رسالة للشات.
   * الجلسة كاملة بتنضاف للشات كملخّص عند الإنهاء (عبر endLiveSession).
   *
   * @param {string} base64Jpeg  اللقطة
   * @param {object} opts        { source: 'camera'|'screen', question?, history? }
   * @returns {Promise<{reply:string, alert?:boolean}|null>}
   */
  const sendLiveFrame = async (base64Jpeg, opts = {}) => {
    if (!base64Jpeg) return null
    const { source = 'camera', question = null, history = [], signal } = opts

    try {
      const { data } = await axios.post(
        LIVE_ENDPOINT,
        withChatContext({
          frame: base64Jpeg,
          mime_type: 'image/jpeg',
          source, // camera | screen — الباك اند بيغيّر الـ prompt حسبها
          question, // سؤال المستخدم إن وجد (صوتي أو مكتوب)
          conversation_id: conversationId.current,
          history, // آخر تعليقات حتى ما يكرر نفسه
        }),
        { timeout: 45000, signal }
      )
      return {
        reply: data?.reply?.trim() || '',
        alert: Boolean(data?.alert), // ملاحظة حرجة (خطر/عطل) — بتتعلّم بالأحمر
      }
    } catch (err) {
      if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return null
      console.error(err)
      throw err
    }
  }

  /**
   * إنهاء الجلسة الحية.
   *
   * مهم: منبعت ملخّص الجلسة للـ Agent الأساسي (CHAT_ENDPOINT) مش بس منعرضه محلياً —
   * هيك بيدخل بذاكرة المحادثة وبسجل Google Sheets، وبيقدر المستخدم يكمّل يسأل عنه
   * ("شو كانت أخطر ملاحظة؟" / "اعملي تقرير عن الجلسة") والـ Agent بيعرف السياق.
   */
  const endLiveSession = async ({ source, durationSeconds, notes = [], lastFrame = null }) => {
    const label = source === 'screen' ? 'مشاركة الشاشة' : 'Live Camera'
    const mins = Math.floor(durationSeconds / 60)
    const secs = durationSeconds % 60
    const duration = mins > 0 ? `${mins} دقيقة و${secs} ثانية` : `${secs} ثانية`
    const forId = conversationId.current
    const isFirstExchange = messages.length <= 1

    // بطاقة الجلسة بالشات
    setMessages((prev) => [
      ...prev,
      {
        role: 'user',
        kind: 'live-ended',
        content: `جلسة ${label} — ${duration}`,
        liveSource: source,
        liveNotes: notes,
        attachmentPreview: lastFrame ? `data:image/jpeg;base64,${lastFrame}` : undefined,
        attachmentType: lastFrame ? 'image' : undefined,
      },
    ])

    if (!notes.length) return

    // نص الملخّص يلي بينبعت للـ Agent
    const transcript = notes
      .map((n) => {
        const t = `${String(Math.floor(n.at / 60)).padStart(2, '0')}:${String(n.at % 60).padStart(2, '0')}`
        const q = n.question ? ` (سؤال المستخدم: ${n.question})` : ''
        const a = n.alert ? ' ⚠️' : ''
        return `[${t}]${a} ${n.text}${q}`
      })
      .join('\n')

    const summaryMessage =
      `انتهت جلسة ${label} مدتها ${duration}. هي الملاحظات يلي رصدتها لحظة بلحظة:\n\n${transcript}\n\n` +
      `لخّصلي أهم النقاط بشكل مرتب، وحدد إذا في شي يحتاج إجراء عاجل.`

    setLoading(true)
    setError(null)

    try {
      const { data } = await axios.post(
        CHAT_ENDPOINT,
        withChatContext({
          message: summaryMessage,
          conversation_id: conversationId.current,
          user_id: currentUser?.id ?? null,
          // معلومات إضافية للسياق — الباك اند بيقدر يستخدمها أو يتجاهلها
          live_session: { source, duration_seconds: durationSeconds, notes_count: notes.length },
          // آخر لقطة كمرفق حتى يقدر يعلّق عليها
          ...(lastFrame
            ? { file: { name: 'live-last-frame.jpg', mime_type: 'image/jpeg', content: lastFrame } }
            : {}),
        }),
        { timeout: 120000 }
      )

      const reply = data?.reply ?? `خلصت جلسة ${label} — سجّلت ${notes.length} ملاحظة.`
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
      if (voiceReplyEnabled) speak(reply)
      if (isFirstExchange) requestConversationTitle(summaryMessage, reply, forId)
    } catch (err) {
      console.error(err)
      // حتى لو فشل الاتصال، منعرض الملاحظات محلياً حتى ما تضيع
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `خلصت جلسة ${label}. أهم الملاحظات:\n\n${notes
            .map((n, i) => `${i + 1}. ${n.text}`)
            .join('\n')}`,
        },
      ])
      setError('ما قدرنا نبعت ملخّص الجلسة للخبير — الملاحظات محفوظة بالمحادثة.')
    } finally {
      setLoading(false)
    }
  }

  // إرسال رسالة صوتية (تسجيل) — الباك اند بيحوّلها نص، يرد نص + صوت، والاثنين بيصيرو بالشات
  const sendVoiceMessage = async (audioBlob) => {
    const isFirstExchange = messages.length <= 1
    const forId = conversationId.current
    setLoading(true)
    setError(null)

    try {
      const base64Audio = await blobToBase64(audioBlob)

      const { data } = await axios.post(
        CHAT_ENDPOINT,
        withChatContext({
          audio: base64Audio,
          conversation_id: conversationId.current,
          user_id: currentUser?.id ?? null,
        }),
        { timeout: 120000 } // تفريغ صوت + رد (وربما توليد صورة) بياخد وقت أطول من المهلة الافتراضية
      )

      const transcript = data?.transcript ?? '(تعذّر تحويل الصوت لنص)'
      const reply = data?.reply ?? 'ما وصل رد من الخبير.'

      setMessages((prev) => [
        ...prev,
        { role: 'user', content: transcript },
        {
          role: 'assistant',
          content: reply,
          imageBase64: data?.image || undefined,
          imageMimeType: data?.mime_type || 'image/png',
        },
      ])

      // الرد الصوتي جاي جاهز من OpenAI TTS عبر الـ workflow — نشغّله تلقائياً متل GPT (ما بيصير لو طلب صورة)
      playBase64Audio(data?.audio)

      if (isFirstExchange) requestConversationTitle(transcript, reply, forId)
    } catch (err) {
      // بوضع الصوت الكامل: بدل الشريط الأحمر الصغير، نافذة popup فيها "إعادة المحاولة"
      // بتعيد إرسال نفس التسجيل الصوتي يلي فشل بدون ما يحتاج يحكي من جديد
      setVoiceErrorDialog({
        message: 'حدث خطأ أثناء معالجة طلبك أو تحميل البيانات. يرجى إعادة المحاولة بعد قليل.',
        retry: () => sendVoiceMessage(audioBlob),
      })
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const startRecording = async () => {
    if (!micSupported || isRecording) return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      audioChunksRef.current = []

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        sendVoiceMessage(audioBlob)
      }

      mediaRecorderRef.current = recorder
      recorder.start()
      setIsRecording(true)
    } catch (err) {
      setVoiceErrorDialog({
        message: 'ما قدرنا نوصل للميكروفون. تأكد من إعطاء صلاحية الوصول ثم حاول مرة تانية.',
        retry: () => startRecording(),
      })
      console.error(err)
    }
  }

  const dismissVoiceErrorDialog = () => setVoiceErrorDialog(null)

  const stopRecording = () => {
    if (!mediaRecorderRef.current || !isRecording) return
    mediaRecorderRef.current.stop()
    setIsRecording(false)
  }

  const toggleRecording = () => {
    if (isRecording) stopRecording()
    else startRecording()
  }

  return {
    messages,
    input,
    setInput,
    loading,
    error,
    sendMessage,
    sendCameraCapture,
    sendLiveFrame,
    stopGenerating,
    supersedeGenerating,
    endLiveSession,
    bottomRef,
    conversationId: conversationId.current,
    // صوت
    micSupported,
    ttsSupported,
    isRecording,
    toggleRecording,
    isSpeaking,
    voiceReplyEnabled,
    toggleVoiceReply,
    // مرفقات
    attachedFile,
    attachFile,
    attachImage,
    removeAttachedFile,
    attachError,
    resetConversation,
    // سجل المحادثات (الشريط الجانبي)
    conversationHistory,
    loadConversation,
    deleteConversation,
    renameConversation,
    togglePinConversation,
    historyNotice,
    maxPinnedItems: MAX_PINNED_ITEMS,
    endVoiceSession,
    removeMessage,
    voiceErrorDialog,
    dismissVoiceErrorDialog,
    requestFactoryAnalysis,
  }
}
