import { useEffect, useRef, useState } from 'react'
import axios from '../services/axios'

// ⚠️ مؤقت للتجربة فقط: بنتصل مباشرة على n8n webhook.
// لما يجهز endpoint الشات بـ Laravel (اللي بيتحقق من الحد اليومي قبل ما يبعت لـ n8n)،
// بدّل CHAT_ENDPOINT لمسار نسبي زي '/chat' وخليه يمشي عبر axios instance وVITE_API_URL.
export const CHAT_ENDPOINT = 'https://n8n.teknovex.io/webhook/expert-chat'
const TITLE_ENDPOINT = 'https://n8n.teknovex.io/webhook/expert-chat-title'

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

// هاي الرسالة بتظهر بالشات النصي بس (مو بوضع الصوت — وضع الصوت بيبلش تسجيل على طول بدون رسالة ترحيب مكتوبة)،
// فمسموح فيها إيموجيز بما إنها ماراح تنلفظ صوتياً أبداً.
const WELCOME_MESSAGE = {
  role: 'assistant',
  content: 'أهلاً فيك! 👋 أنا الخبير الصناعي بمنصة INDUSTMAP 🏭 اسألني أي سؤال يخطرلك عن الصناعة والتصنيع، وأنا هون لمساعدتك بكل سرور ✨',
}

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
const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024 // 8MB — كافي لملف PDF متوسط
const MAX_IMAGE_UPLOAD_BYTES = 20 * 1024 * 1024 // حد أقصى منطقي للصورة الأصلية قبل الضغط
// Claude عندها حد أقصى صارم لحجم الصورة المشفّرة base64 (5MB) — وترميز base64 بيكبّر الحجم
// حوالي 33%، فلازم حجم البايتات الخام بعد الضغط يضل تحت ~3.5MB مشان النتيجة النهائية تضل
// بأمان تحت الـ 5MB. سكرين شوت PNG عادي بسهولة بيتخطى هاد الحد قبل الضغط.
const MAX_IMAGE_SIZE_BYTES = 3.5 * 1024 * 1024
const MAX_IMAGE_DIMENSION = 1568 // أقصى دقة موصى فيها من Anthropic أصلاً، أكبر منها ما في فايدة إضافية بالتحليل
const ALLOWED_DOC_EXTENSIONS = ['.pdf', '.md']
const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif']

const getFileExtension = (filename) => {
  const dot = filename.lastIndexOf('.')
  return dot === -1 ? '' : filename.slice(dot).toLowerCase()
}

// يصغّر أبعاد الصورة ويحوّلها JPEG بجودة معقولة قبل الإرسال — عشان تضل دايماً تحت حد
// Claude لحجم الصور (5MB بعد ترميز base64)، بغض النظر عن حجم/صيغة الصورة الأصلية.
const resizeImageForVision = (file, quality = 0.85) =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      let { width, height } = img
      if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
        const scale = MAX_IMAGE_DIMENSION / Math.max(width, height)
        width = Math.round(width * scale)
        height = Math.round(height * scale)
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('تعذّر ضغط الصورة'))),
        'image/jpeg',
        quality
      )
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('تعذّر تحميل الصورة'))
    }
    img.src = objectUrl
  })

// Hook مشترك لمنطق الشات — يستخدمه الـ widget الصغير وصفحة الشات الكاملة سوا
// عشان يضلوا يتشاركوا نفس المحادثة (conversation_id) ونفس المنطق (نص + صوت).
export const useExpertChat = () => {
  const conversationId = useRef(getOrCreateConversationId())
  // لما تفتح الصفحة من جديد، رجّع آخر محادثة كانت مفتوحة (إذا محفوظة محلياً) بدل ما تبلش فاضية
  const [messages, setMessages] = useState(() => loadMessagesFor(conversationId.current) ?? [WELCOME_MESSAGE])
  const [conversationHistory, setConversationHistory] = useState(loadHistoryList)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(false)
  const [attachedFile, setAttachedFile] = useState(null) // { name, mimeType, base64 }
  const [attachError, setAttachError] = useState(null)
  const [isSpeaking, setIsSpeaking] = useState(false) // الرد الصوتي (TTS) عم يشتغل هلق
  const [historyNotice, setHistoryNotice] = useState(null) // رسالة تنبيه مؤقتة (متل حد التثبيت)

  const bottomRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])

  // كل ما تتغير رسائل المحادثة الحالية: احفظها محلياً وحدّث عنوانها بالشريط الجانبي
  // (لحد ما يجي عنوان ذكي من الخبير — بعدها منوقف نلمس العنوان مشان ما نداس عليه)
  useEffect(() => {
    if (messages.length <= 1) return // لسا بس رسالة الترحيب، ما في داعي نسجلها بالسجل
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
          setMessages(loadMessagesFor(next.id) ?? [WELCOME_MESSAGE])
        } else {
          const newId = crypto.randomUUID?.() ?? `conv_${Date.now()}_${Math.random().toString(36).slice(2)}`
          localStorage.setItem(CONVERSATION_KEY, newId)
          conversationId.current = newId
          setMessages([WELCOME_MESSAGE])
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
    window.speechSynthesis.cancel() // يوقف أي كلام سابق قبل ما يبلش الجديد
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'ar-SA'
    window.speechSynthesis.speak(utterance)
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
      if (prev && ttsSupported) window.speechSynthesis.cancel() // لو عم يقرأ وقفناه، بلاش الصوت يفضل مكمل
      return !prev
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
      setAttachError('حجم الملف كبير زيادة (الحد الأقصى 8MB).')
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
      setAttachError('بس صور JPG أو PNG أو WEBP أو GIF مسموحة.')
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
    setMessages([WELCOME_MESSAGE])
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
    setMessages(loadMessagesFor(id) ?? [WELCOME_MESSAGE])
    setInput('')
    setError(null)
    setAttachedFile(null)
    setAttachError(null)
  }

  // إرسال رسالة نصية عادية (مكتوبة) — ممكن تترافق مع ملف مرفق (PDF/MD)
  const sendMessage = async (e) => {
    e?.preventDefault?.()
    const text = input.trim()
    if ((!text && !attachedFile) || loading) return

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

    try {
      const { data } = await axios.post(
        CHAT_ENDPOINT,
        {
          message: text,
          conversation_id: conversationId.current,
          // user_id: currentUser?.id ?? null, // فعّلها لما يصير عندك auth مربوط بالشات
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
        },
        // الوكيل أحياناً بيستخدم أدوات (بحث بقاعدة المعرفة، تسجيل بالـ Sheets) وهاد بياخد
        // أكتر من الـ 10 ثواني الافتراضية لباقي طلبات الموقع. توليد الصور بالذات بياخد وقت
        // أطول بكتير (٤٠-٦٠ ثانية أحياناً)، فمددنا المهلة لدقيقتين تحسباً.
        { timeout: 120000 }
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
      // لما يصير الحد اليومي مفعّل بـ Laravel، هون رح توصل رسالة 402
      setError('صار في خطأ بالاتصال بالخبير الصناعي. حاول مرة تانية.')
      console.error(err)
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
        {
          audio: base64Audio,
          conversation_id: conversationId.current,
          // user_id: currentUser?.id ?? null,
        },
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
      setError('صار في خطأ بمعالجة رسالتك الصوتية. حاول مرة تانية.')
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
      setError('ما قدرنا نوصل للميكروفون. تأكد من إعطاء صلاحية الوصول.')
      console.error(err)
    }
  }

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
    togglePinConversation,
    historyNotice,
    maxPinnedItems: MAX_PINNED_ITEMS,
    endVoiceSession,
    removeMessage,
  }
}
