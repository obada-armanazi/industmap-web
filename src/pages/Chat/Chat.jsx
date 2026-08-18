import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { selectUser } from '../../store/selectors/authSelector'
import { useExpertChat } from '../../hooks/useExpertChat'
import { useAiSettings } from '../../hooks/useAiSettings'
import { getAiCopy, PLAN_LIMITS, ONBOARDING_KEY } from '../../hooks/aiCopy'
import VoiceMode from '../../components/VoiceMode/VoiceMode'
import CameraMode from '../../components/CameraMode/CameraMode'
import LiveMode from '../../components/LiveMode/LiveMode'
import AiAccountMenu from '../../components/AiAccountMenu/AiAccountMenu'
import AiSettings from '../../components/AiSettings/AiSettings'
import Logo from '../../components/Logo/Logo'
import AnalysisReport from '../../components/AnalysisReport/AnalysisReport'
import {
  AudioWaveIcon,
  MicIcon,
  SendIcon,
  FileIcon,
  ImageIcon,
  CloseIcon,
  PlusIcon,
  LinkIcon,
  ReportIcon,
  ClipboardCheckIcon,
  BarChartIcon,
  SparkleIcon,
  ChatBubbleIcon,
  PinIcon,
  TrashIcon,
  DownloadIcon,
  ArrowLeftIcon,
  ThumbsUpIcon,
  ThumbsDownIcon,
  MenuIcon,
  StopIcon,
  CameraIcon,
  VideoIcon,
  ScreenShareIcon,
  WarningIcon,
  PencilIcon,
  MoreVerticalIcon,
} from '../../components/Icons/Icons'
import './Chat.css'

const SpeechRecognitionAPI =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
const dictationSupported = Boolean(SpeechRecognitionAPI)

const ATTACH_ACCEPT = '.pdf,.md,application/pdf,text/markdown'
const IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp,.gif,.svg,image/*'

// كشف نية "حلّل أداء المصنع" حتى لو المستخدم كتبها بصياغته الخاصة (مش بس زر الاقتراح
// الجاهز) — بيربطها بنفس تقرير التحليل التفاعلي (Demo) بدل ما ترسل كرسالة نصية عادية
// للباك اند ويرجع رد نصي عام لا يشبه الصور المتوقعة.
const ANALYSIS_KEYWORDS = /(تحلي?ل|حلل|analy[sz]e)/i
const ANALYSIS_CONTEXT = /(أداء|المصنع|مصنع|شهر|أشهر|شهور|إنتاج|انتاج|تكلف|تكاليف|مخزون)/i
const isAnalysisIntent = (text = '') =>
  ANALYSIS_KEYWORDS.test(text) && ANALYSIS_CONTEXT.test(text)

// نفس نمط كشف طلب توليد الصورة الموجود بالباك اند (n8n) — بيستخدم هون بس عشان
// نعرف نعرض بطاقة "جاري إنشاء الصورة" المميزة بدل نقاط الكتابة العادية أثناء الانتظار.
const IMAGE_REQUEST_REGEX =
  /(ارسم|صمم لي|صمم لنا|اعمل صورة|اعملي صورة|انشئ صورة|أنشئ صورة|ولد صورة|ولّد صورة|توليد صورة|صمم لوغو|صمم شعار|اطلع لي صورة|طلعلي صورة|صورة (لـ|ل|عن)|generate\s+.*\bimage\b|create\s+.*\bimage\b|draw\s+(a|an|me)|make\s+(a|an).*\bimage\b|design\s+(a|an).*\blogo\b|image\s+of|picture\s+of)/i

// مراحل نصية بتترقّى تلقائياً أثناء انتظار توليد الصورة — نفس فكرة ChatGPT
// (النص بيتغيّر كل كم ثانية بدل ما يضل جامد على نفس الجملة طول وقت الانتظار)
const IMAGE_GEN_STAGES = [
  'جاري إنشاء الصورة',
  'نرسم ملامحها الأولى',
  'نضيف التفاصيل الدقيقة',
  'نلمّس الألوان والإضاءة',
]

// نفس فكرة IMAGE_GEN_STAGES بس للرد النصي العادي — بدل ما نقاط الكتابة تضل وحيدة
// طول وقت الانتظار، بيظهر فوقها تسمية بتترقّى وبتوحي إنه في تفكير فعلي عم يصير
const THINKING_STAGES = [
  'جاري التفكير',
  'جاري المقارنة',
  'جاري ترتيب الأولوية',
  'جاري تجهيز الرد',
]

// كشف طلبات "معلومات حسابي / طلباتي / تقرير" — نفس نمط IMAGE_REQUEST_REGEX فوق،
// بيخلينا نعرض بطاقة "جاري إحضار المعلومات" المميزة (شريط تحميل بلون العلامة الذهبي)
// بدل نقاط الكتابة العادية أثناء انتظار رد فيه بيانات حساب/تقرير حقيقية.
const REPORT_REQUEST_REGEX =
  /(معلومات\s*حسابي|بيانات\s*حسابي|معلوماتي|حسابي\b|طلباتي|طلبي\b|عروضي|طلبات\s*الشراء|تقرير|my\s+orders?|my\s+rfqs?|my\s+account|account\s*info|generate\s+.*\breport\b|create\s+.*\breport\b)/i

// مرحلتين بس بتترقّى تلقائياً أثناء انتظار رد فيه معلومات حساب/تقرير حقيقية
// (جلب من قاعدة البيانات الحقيقية عبر My Orders / My RFQs / My Account Info)
const REPORT_GEN_STAGES = ['جاري إحضار المعلومات', 'جاري ترتيب المعلومات']

// يحاول يستخرج المدة المذكورة بالرسالة ("آخر 6 شهور"، "3 أشهر"...) وإلا بيرجع افتراضي
const extractRangeLabel = (text = '') => {
  const m = text.match(/(\d+)\s*(شهر|شهور|أشهر)/)
  return m ? `آخر ${m[1]} شهور` : 'آخر 6 شهور'
}

const SUGGESTIONS = [
  { icon: ReportIcon, text: 'أنشئ تقريراً تنفيذياً لهذا الشهر' },
  { icon: ClipboardCheckIcon, text: 'هل يوجد نقص متوقع في المخزون؟' },
  // هاي مربوطة بتقرير التحليل الذكي التفاعلي (بطاقات + رسم بياني + جدول) بدل رسالة نصية عادية
  { icon: BarChartIcon, text: 'حلّل أداء المصنع خلال آخر 6 شهور', action: 'analysis-demo' },
]

const LTR_CHAR = /[A-Za-z]/
const RTL_CHAR = new RegExp('[\\u0591-\\u07FF\\uFB1D-\\uFDFD\\uFE70-\\uFEFC]')
const detectDir = (text = '') => {
  for (const ch of text) {
    if (RTL_CHAR.test(ch)) return 'rtl'
    if (LTR_CHAR.test(ch)) return 'ltr'
  }
  return 'rtl'
}

const renderInline = (text, keyPrefix) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={`${keyPrefix}-${i}`}>{part}</span>
    )
  )
}

// جدول Markdown بسيط: | خلية | خلية | ... | متبوع بسطر فاصل | --- | --- | ...
// (نفس الصيغة القياسية اللي عادة الـ LLM بيرجعها لما نطلب منه جدول — متل ChatGPT/Claude)
const isTableRow = (line) => /^\|.*\|$/.test(line)
const isTableSeparatorRow = (line) => /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line)
const splitTableRow = (line) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim())

// خلية فيها رقم مع إشارة تغيير +/- (متل "4%+" أو "6.1%-") — نفس منطق تلوين
// أخضر/أحمر بجدول بطاقة تحليل الأداء (analysis-report__table td.is-positive/negative)
// حتى تكون كل جداول الشات موحّدة الشكل بدون ما نطلب من الـ AI يحدد لون يدوياً.
const tableCellDeltaClass = (cell = '') => {
  const t = cell.trim()
  if (!t || !/\d/.test(t)) return ''
  if (t.startsWith('+') || t.endsWith('+')) return 'is-positive'
  if (t.startsWith('-') || t.endsWith('-')) return 'is-negative'
  return ''
}

const renderAssistantContent = (text) => {
  if (!text) return null
  const lines = text.split('\n')
  const blocks = []
  let listBuffer = []
  let listType = null

  const flushList = () => {
    if (!listBuffer.length) return
    const Tag = listType === 'ol' ? 'ol' : 'ul'
    const listDir = detectDir(listBuffer.join(' '))
    blocks.push(
      <Tag key={`list-${blocks.length}`} className="chat-page__md-list" dir={listDir}>
        {listBuffer.map((item, i) => (
          <li key={i} dir={detectDir(item)}>
            {renderInline(item, `li-${blocks.length}-${i}`)}
          </li>
        ))}
      </Tag>
    )
    listBuffer = []
    listType = null
  }

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx].trim()
    if (!line) {
      flushList()
      continue
    }
    if (line.startsWith('## ')) {
      flushList()
      const content = line.slice(3)
      blocks.push(
        <h3 key={idx} className="chat-page__md-h3" dir={detectDir(content)}>
          {renderInline(content, `h3-${idx}`)}
        </h3>
      )
    } else if (line.startsWith('# ')) {
      flushList()
      const content = line.slice(2)
      blocks.push(
        <h2 key={idx} className="chat-page__md-h2" dir={detectDir(content)}>
          {renderInline(content, `h2-${idx}`)}
        </h2>
      )
    } else if (isTableRow(line) && isTableSeparatorRow((lines[idx + 1] || '').trim())) {
      // جدول: سطر الرؤوس + سطر الفاصل (نتجاهله) + كل الأسطر التالية اللي شكلها جدول
      flushList()
      const headerCells = splitTableRow(line)
      const bodyRows = []
      let j = idx + 2
      while (j < lines.length && isTableRow(lines[j].trim())) {
        bodyRows.push(splitTableRow(lines[j].trim()))
        j++
      }
      blocks.push(
        <div key={`table-${idx}`} className="chat-page__md-table-wrap" dir={detectDir(headerCells.join(' '))}>
          <table className="chat-page__md-table">
            <thead>
              <tr>
                {headerCells.map((cell, ci) => (
                  <th key={ci}>{renderInline(cell, `th-${idx}-${ci}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} className={tableCellDeltaClass(cell)}>
                      {renderInline(cell, `td-${idx}-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
      idx = j - 1 // نتخطى كل الأسطر اللي صرفناها بالجدول (الحلقة رح تزيد 1 بعدها تلقائياً)
    } else if (/^```(product-cards|order-tracking)\s*$/.test(line)) {
      // بلوك خاص بصيغة JSON بين ```product-cards ... ``` أو ```order-tracking ... ```
      // (الوكيل بـ n8n بيرجعه بهاد الشكل بالضبط لما عنده نتائج منتجات حقيقية أو
      // حالة طلب حقيقية) — منحوله لكرت منتج/شريط تتبع بدل نص خام فيه JSON.
      flushList()
      const kind = line.match(/^```(product-cards|order-tracking)/)[1]
      let j = idx + 1
      const jsonLines = []
      while (j < lines.length && lines[j].trim() !== '```') {
        jsonLines.push(lines[j])
        j++
      }
      let parsed = null
      try {
        parsed = JSON.parse(jsonLines.join('\n'))
      } catch {
        parsed = null
      }
      if (parsed && kind === 'product-cards' && Array.isArray(parsed)) {
        blocks.push(<ChatProductCards key={`pc-${idx}`} products={parsed} />)
      } else if (parsed && kind === 'order-tracking') {
        blocks.push(<OrderTrackingWidget key={`ot-${idx}`} data={parsed} />)
      } else if (jsonLines.length) {
        // فشل تحليل الـ JSON (احتمال نادر) — منورّي النص الخام بدل ما نخفيه بصمت
        blocks.push(
          <pre key={`raw-${idx}`} className="chat-page__md-p" dir="ltr">
            {jsonLines.join('\n')}
          </pre>
        )
      }
      idx = j // نتخطى حتى سطر الإغلاق ``` (الحلقة رح تزيد 1 بعدها تلقائياً)
    } else if (/^[-*]\s+/.test(line)) {
      if (listType !== 'ul') flushList()
      listType = 'ul'
      listBuffer.push(line.replace(/^[-*]\s+/, ''))
    } else if (/^\d+\.\s+/.test(line)) {
      if (listType !== 'ol') flushList()
      listType = 'ol'
      listBuffer.push(line.replace(/^\d+\.\s+/, ''))
    } else {
      flushList()
      blocks.push(
        <p key={idx} className="chat-page__md-p" dir={detectDir(line)}>
          {renderInline(line, `p-${idx}`)}
        </p>
      )
    }
  }
  flushList()

  return blocks
}

const CURRENT_USER = { name: 'أحمد حسن', initials: 'أح', role: 'Factory' }

// ⚠️ Demo — الاستهلاك الحقيقي بيرجع من GET /api/industchat/subscription.
// تبقى القيم متوافقة مع الباقة المختارة حتى لا تظهر نسبة أعلى من 100%.
const USAGE_BY_PLAN = {
  free: { tokens: 2400, imagesGenerated: 1, imagesAnalyzed: 1, filesUploaded: 1 },
  plus: { tokens: 24600, imagesGenerated: 3, imagesAnalyzed: 6, filesUploaded: 4 },
  pro: { tokens: 24600, imagesGenerated: 3, imagesAnalyzed: 6, filesUploaded: 4 },
  max: { tokens: 24600, imagesGenerated: 3, imagesAnalyzed: 6, filesUploaded: 4 },
}

// تسميات الأدوار — من aiCopy حسب اللغة
// ⚠️ Demo — بريد المستخدم. الحقيقي من GET /api/ai/session-init
const USER_EMAIL = 'ebaaarmanazi@gmail.com'

// بيحول مدة المكالمة الصوتية (بالثواني) لنص مقروء بالعربي، متل "٢٨ ثانية" أو "1:04"
const formatVoiceDuration = (seconds = 0) => {
  if (seconds < 60) return `${seconds} ثانية`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

// بطاقة "جاري إنشاء الصورة" — بتظهر بدل نقاط الكتابة العادية وقت ما الرسالة
// المرسلة كانت طلب توليد صورة، حتى المستخدم يميّز إنه في صورة عم تتولّد مش رد نصي عادي
const ImageGeneratingPlaceholder = () => {
  const [stage, setStage] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => {
      setStage((prev) => Math.min(prev + 1, IMAGE_GEN_STAGES.length - 1))
    }, 4200)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="chat-page__image-gen-card" dir="rtl">
      <div className="chat-page__image-gen-label">{IMAGE_GEN_STAGES[stage]}</div>
      <div className="chat-page__image-gen-dots" />
    </div>
  )
}

// بطاقة "جاري إحضار المعلومات / جاري ترتيب المعلومات" — بتظهر بدل نقاط الكتابة
// العادية وقت ما الرسالة المرسلة طلب معلومات حساب حقيقية أو تقرير (My Orders/My
// RFQs/My Account Info)، بشريط تحميل متحرك بلون العلامة الذهبي (--ai-gold).
const ReportGeneratingPlaceholder = () => {
  const [stage, setStage] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => {
      setStage((prev) => Math.min(prev + 1, REPORT_GEN_STAGES.length - 1))
    }, 1800)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="chat-page__report-gen-card" dir="rtl">
      <div key={stage} className="chat-page__report-gen-label">{REPORT_GEN_STAGES[stage]}</div>
      <div className="chat-page__report-gen-bar">
        <span className="chat-page__report-gen-bar-fill" />
      </div>
    </div>
  )
}

// بطاقة منتج جوا الشات — نفس لغة تصميم ProductCardWeb (المستخدمة بالرئيسية/البحث)
// بس بحقول حقيقية بس (اللي فعلياً بترجعها أداة "Search Products & Categories" من
// قاعدة البيانات: id/name/description/price/origin_country/min_order_qty/unit/
// supplier_name/supplier_country/category_name) — بدون أي تقييم أو شهادات أو صورة
// وهمية متل ProductCardWeb الأصلية، حتى ما نعرض شي الأداة ما رجعته فعلياً.
// كل كرت رابط حقيقي لصفحة تفاصيل المنتج (/product/:id).
const ChatProductCard = ({ product }) => {
  if (!product?.id || !product?.name) return null
  const hasDiscount =
    product.old_price && Number(product.old_price) > Number(product.price)
  return (
    <Link to={`/product/${product.id}`} className="chat-page__product-card" dir="rtl">
      <div className="chat-page__product-card-body">
        {product.category_name && (
          <span className="chat-page__product-card-category">{product.category_name}</span>
        )}
        <h4 className="chat-page__product-card-name">{product.name}</h4>
        {product.description && (
          <p className="chat-page__product-card-desc">{product.description}</p>
        )}
        <div className="chat-page__product-card-price-row">
          {product.price != null && (
            <span className="chat-page__product-card-price">
              {product.price} {product.unit || ''}
            </span>
          )}
          {hasDiscount && (
            <span className="chat-page__product-card-old-price">{product.old_price}</span>
          )}
        </div>
        <div className="chat-page__product-card-meta">
          {product.min_order_qty != null && (
            <span>الحد الأدنى: {product.min_order_qty} {product.unit || ''}</span>
          )}
          {product.is_negotiable ? <span>قابل للتفاوض</span> : null}
        </div>
        {(product.supplier_name || product.origin_country) && (
          <div className="chat-page__product-card-supplier">
            {product.supplier_name && <span>{product.supplier_name}</span>}
            {product.origin_country && <span>· {product.origin_country}</span>}
          </div>
        )}
      </div>
    </Link>
  )
}

const ChatProductCards = ({ products }) => {
  if (!Array.isArray(products) || !products.length) return null
  return (
    <div className="chat-page__product-cards-grid" dir="rtl">
      {products.map((p, i) => (
        <ChatProductCard key={p?.id ?? i} product={p} />
      ))}
    </div>
  )
}

// شريط تتبع حالة الطلب جوا الشات — نفس فكرة صفحة "تفاصيل الطلب" (مراحل متسلسلة:
// تأكيد الطلب/تم الدفع/قيد التجهيز/الشحن/التسليم)، بحالة كل مرحلة "done" (مكتملة
// ✓) أو "current" (المرحلة الحالية، دائرة مميزة) أو "upcoming" (لسا ما وصلت، رمادي).
const OrderTrackingWidget = ({ data }) => {
  if (!data?.stages?.length) return null
  return (
    <div className="chat-page__order-track-card" dir="rtl">
      <div className="chat-page__order-track-head">
        {data.order_ref && (
          <span className="chat-page__order-track-ref">طلب #{data.order_ref}</span>
        )}
        {data.status_label && (
          <span className="chat-page__order-track-badge">{data.status_label}</span>
        )}
      </div>
      <div className="chat-page__order-track-stages">
        {data.stages.map((stage, i) => (
          <div key={i} className={`chat-page__order-track-stage is-${stage.state || 'upcoming'}`}>
            <div className="chat-page__order-track-stage-line-row">
              {i > 0 && <span className="chat-page__order-track-line" />}
              <span className="chat-page__order-track-dot">
                {stage.state === 'done' ? '✓' : i + 1}
              </span>
              {i < data.stages.length - 1 && <span className="chat-page__order-track-line" />}
            </div>
            <span className="chat-page__order-track-label">{stage.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// تسمية "جاري التفكير / المقارنة / ..." بتترقّى فوق نقاط الكتابة العادية أثناء
// انتظار الرد النصي (مش صورة) — بتخلي الانتظار يحس إنه في شغل فعلي عم يصير
const ThinkingLabel = () => {
  const [stage, setStage] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => {
      setStage((prev) => Math.min(prev + 1, THINKING_STAGES.length - 1))
    }, 2600)
    return () => clearInterval(timer)
  }, [])
  return (
    <span key={stage} className="chat-page__thinking-label">
      {THINKING_STAGES[stage]}
    </span>
  )
}

const Chat = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { settings: aiSettings, update: updateAiSettings } = useAiSettings()
  const t = getAiCopy(aiSettings.language)

  // نفس حساب المنصة بالضبط — الاسم والصورة بالشات لازم يكونوا مطابقين لحساب
  // المستخدم المسجّل دخوله، بدون أي هوية منفصلة قابلة للتعديل خاصة بالـ AI.
  const platformUser = useSelector(selectUser)

  /**
   * ⚠️ Demo — بالإطلاق: التحقق `if (!user)`.
   * لو المستخدم مش مسجّل وما مرق على الأونبوردنغ، منحوّله عليه أول شي.
   */
  const IS_LOGGED_IN = false
  const onboardingData = location.state?.onboarding ?? null
  const hasOnboarded =
    Boolean(onboardingData) ||
    (typeof localStorage !== 'undefined' && localStorage.getItem(ONBOARDING_KEY) === '1')

  useEffect(() => {
    if (!IS_LOGGED_IN && !hasOnboarded) navigate('/onboarding', { replace: true })
  }, [IS_LOGGED_IN, hasOnboarded, navigate])

  // مزامنة بيانات الأونبوردنغ → إعدادات الـ AI مرة واحدة (الدور/القطاع/التركيز بس —
  // الاسم والصورة ما عادوا يُحفظوا هون، لأنهم لازم ياخدوا من حساب المنصة مباشرة)
  useEffect(() => {
    if (!onboardingData) return
    updateAiSettings({
      role: onboardingData.role || aiSettings.role,
      sector: onboardingData.sector || aiSettings.sector,
      focus: Array.isArray(onboardingData.focus) ? onboardingData.focus : aiSettings.focus,
    })
    try {
      localStorage.setItem(ONBOARDING_KEY, '1')
    } catch {
      /* ignore */
    }
    // نمسح الـ state حتى ما نعيد الكتابة بكل ريفرش
    navigate(location.pathname, { replace: true, state: {} })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onboardingData])

  // الاسم والصورة المعروضين بالشات = نفس حساب المنصة بالضبط، بلا أي هوية بديلة
  const displayName = platformUser?.name?.trim() || CURRENT_USER.name
  const displayAvatar =
    platformUser?.avatarUrl || platformUser?.avatar_url || platformUser?.avatar || platformUser?.profileImage || null
  const displayEmail = platformUser?.email || USER_EMAIL
  const displayRole = t.roles[aiSettings.role] ?? CURRENT_USER.role

  // نسبة الاستهلاك ومستوى التنبيه (ok < 50% ≤ mid < 80% ≤ high < 100% ≤ full)
  const planKey = PLAN_LIMITS[aiSettings.plan] ? aiSettings.plan : 'free'
  const planLimits = PLAN_LIMITS[planKey]
  const usage = USAGE_BY_PLAN[planKey]
  const usageLimit = planLimits.tokens
  const usagePct = Math.round((usage.tokens / usageLimit) * 100)
  const usageLevel = usagePct >= 100 ? 'full' : usagePct >= 80 ? 'high' : usagePct >= 50 ? 'mid' : 'ok'
  const [usageToast, setUsageToast] = useState(null)
  useEffect(() => {
    if (!aiSettings.notifyUsage || usagePct < 80) {
      setUsageToast(null)
      return
    }
    setUsageToast(getAiCopy(aiSettings.language).usageToast(usagePct))
    const timer = setTimeout(() => setUsageToast(null), 6000)
    return () => clearTimeout(timer)
  }, [aiSettings.notifyUsage, aiSettings.language, usagePct])

  const {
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
    micSupported,
    isRecording,
    toggleRecording,
    isSpeaking,
    attachedFile,
    attachFile,
    attachImage,
    removeAttachedFile,
    attachError,
    resetConversation,
    conversationHistory,
    loadConversation,
    deleteConversation,
    renameConversation,
    togglePinConversation,
    historyNotice,
    conversationId,
    endVoiceSession,
    removeMessage,
    voiceErrorDialog,
    dismissVoiceErrorDialog,
    requestFactoryAnalysis,
  } = useExpertChat()

  const searchPrompt = new URLSearchParams(location.search).get('prompt')
  useEffect(() => {
    if (searchPrompt?.trim()) setInput(searchPrompt.trim())
  }, [searchPrompt, setInput])

  // الحالة "الفارغة": ما في غير رسالة الترحيب، لسا المستخدم ما حكى.
  const isEmpty = messages.length <= 1

  // أول ما يبعت المستخدم أول رسالة من شاشة الترحيب: بار الكتابة بينزل لتحت بانيميشن،
  // والوميض + عنوان الترحيب بيتلاشوا فوقهن — مدة الانتقال كلها ثانية ونص (1500ms).
  const HERO_TRANSITION_MS = 1500
  const [heroTransitioning, setHeroTransitioning] = useState(false)
  const heroTransitionTimerRef = useRef(null)
  useEffect(() => () => clearTimeout(heroTransitionTimerRef.current), [])

  const applySuggestion = (suggestion) => {
    if (suggestion.action === 'analysis-demo') {
      requestFactoryAnalysis('آخر 6 شهور')
      return
    }
    setInput(suggestion.text)
  }

  // نافذة تأكيد مخصصة (بدل window.confirm الافتراضي بالمتصفح) — تستخدم لأي إجراء
  // بده تأكيد قبل ما يصير (رجوع للرئيسية، حذف محادثة، ...)
  // variant 'plain': رسالة بسيطة + زرين جنب بعض (إلغاء / تأكيد) — رجوع للرئيسية
  // variant 'danger': أيقونة تحذير + عنوان + وصف + زر أحمر كامل العرض + إلغاء نصي تحت — حذف محادثة
  const [confirmDialog, setConfirmDialog] = useState(null)
  const closeConfirmDialog = () => setConfirmDialog(null)
  const askConfirm = ({
    variant = 'plain',
    title,
    message,
    confirmLabel = 'تأكيد',
    cancelLabel = 'إلغاء',
    onConfirm,
  }) => {
    setConfirmDialog({ variant, title, message, confirmLabel, cancelLabel, onConfirm })
  }

  // زر الرجوع للصفحة الرئيسية — بيسأل تأكيد قبل ما يطلع من الشات
  const handleBackToHome = () => {
    askConfirm({
      variant: 'plain',
      message: 'هل تريد أن تعود للصفحة الرئيسية؟',
      confirmLabel: 'رجوع للرئيسية',
      onConfirm: () => navigate('/'),
    })
  }

  const [voiceModeOpen, setVoiceModeOpen] = useState(false)
  const voiceSessionRef = useRef(null)
  const openVoiceMode = () => {
    voiceSessionRef.current = { startedAt: Date.now(), initialMessageCount: messages.length }
    setVoiceModeOpen(true)
  }
  const closeVoiceMode = () => {
    if (isRecording) toggleRecording()
    setVoiceModeOpen(false)

    const session = voiceSessionRef.current
    voiceSessionRef.current = null
    if (session && messages.length > session.initialMessageCount) {
      const durationSeconds = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000))
      endVoiceSession(durationSeconds)
    }
  }

  const [lightboxImage, setLightboxImage] = useState(null)
  const openLightbox = (src, name = 'industmap-expert-image.png') => setLightboxImage({ src, name })
  const closeLightbox = () => setLightboxImage(null)
  const downloadLightboxImage = () => {
    if (!lightboxImage) return
    const link = document.createElement('a')
    link.href = lightboxImage.src
    link.download = lightboxImage.name || 'industmap-expert-image.png'
    document.body.appendChild(link)
    link.click()
    link.remove()
  }
  useEffect(() => {
    if (!lightboxImage) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [lightboxImage])

  // إرسال موحّد للرسالة: لو النص عبارة عن طلب تحليل أداء (بأي صياغة) بيفتح نفس تقرير
  // التحليل التفاعلي (Demo) بدل ما يروح كرسالة عادية للباك اند ويرجع رد نصي عام.
  const handleSend = (e) => {
    e?.preventDefault?.()
    const text = input.trim()
    if (!text && !attachedFile) return

    // لو لسا عم نبعت أول رسالة من شاشة الترحيب: فعّل انيميشن الانتقال (وميض بيتلاشى،
    // بار الكتابة بينزل لتحت) — بيوقف حاله لحاله بعد 1.5 ثانية.
    if (isEmpty) {
      setHeroTransitioning(true)
      clearTimeout(heroTransitionTimerRef.current)
      heroTransitionTimerRef.current = setTimeout(() => {
        setHeroTransitioning(false)
      }, HERO_TRANSITION_MS)
    }

    // في رد قديم لسا شغال (تفكير أو تحريك)؟ وقفه بهدوء وابدأ فوراً بالجديد —
    // بلا رسالة "تم الإيقاف" لأنو الرد الجديد عم يتجهّز مباشرة
    supersedeGenerating()
    if (typing) setTyping(null)

    if (!attachedFile && isAnalysisIntent(text)) {
      setInput('')
      requestFactoryAnalysis(extractRangeLabel(text))
      return
    }
    sendMessage(e)
  }

  // ===== أنيميشن "عم يكتب" (typewriter) لرد الخبير + إمكانية إيقافه =====
  // typing = { index, chars } — index رسالة الخبير الحالية جوا messages، chars عدد
  // الحروف الظاهرة لحد هلق. بيبلش تلقائياً لما ينتهي تحميل رد جديد (loading: true -> false)
  // — مش عند تبديل/تحميل محادثة قديمة، حتى ما يعيد "يكتب" رسائل قديمة من جديد.
  const [typing, setTyping] = useState(null)
  const prevLoadingRef = useRef(loading)
  useEffect(() => {
    const wasLoading = prevLoadingRef.current
    prevLoadingRef.current = loading
    if (!wasLoading || loading) return
    const lastIndex = messages.length - 1
    const last = messages[lastIndex]
    if (!last || last.role !== 'assistant' || last.kind) return
    if (!last.content?.length) return
    setTyping({ index: lastIndex, chars: 0 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading])

  useEffect(() => {
    if (!typing) return
    const total = messages[typing.index]?.content?.length || 0
    if (typing.chars >= total) {
      setTyping(null)
      return
    }
    // سريع: كذا حرف كل تكة قصيرة، متل ما طلب
    const timer = window.setTimeout(() => {
      setTyping((prev) => {
        if (!prev) return prev
        const t = messages[prev.index]?.content?.length || 0
        return { ...prev, chars: Math.min(prev.chars + 3, t) }
      })
    }, 10)
    return () => window.clearTimeout(timer)
  }, [typing, messages])

  // زر الإيقاف: لو الخبير لسا عم "يفكر" (طلب الشبكة لسا ماشي) بيقطع الطلب نفسه،
  // ولو عم "يكتب" (التحريك النصي) بينهي التحريك فوراً ويعرض الرد كامل مرة وحدة.
  const handleStop = () => {
    if (loading) stopGenerating()
    if (typing) setTyping(null)
  }

  const fileInputRef = useRef(null)
  const imageInputRef = useRef(null)
  const [attachMenuOpen, setAttachMenuOpen] = useState(false)

  // حقل الكتابة صار textarea قابل للتمدد بدل input سطر وحيد — Enter لوحده يرسل،
  // و Shift+Enter بيرجع للسلوك الافتراضي (سطر جديد) بدل الإرسال
  const composerRef = useRef(null)
  useEffect(() => {
    const el = composerRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [input])

  const handleComposerKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSend()
    }
  }

  // الشريط الجانبي بيصير درج منسدل بالشاشات الصغيرة (موبايل/تابلت) — مقفول افتراضياً
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const closeSidebar = () => setSidebarOpen(false)

  // قائمة خيارات كل محادثة بالشريط الجانبي (تثبيت / إعادة تسمية / حذف) — تفتح بزر "⋮"
  const [openConvMenuId, setOpenConvMenuId] = useState(null)
  const convMenuRef = useRef(null)
  useEffect(() => {
    if (!openConvMenuId) return
    const handleClickOutside = (e) => {
      if (convMenuRef.current && !convMenuRef.current.contains(e.target)) {
        setOpenConvMenuId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [openConvMenuId])

  // إعادة تسمية محادثة — تعديل مباشر (inline) بمكان العنوان بدل نافذة/prompt المتصفح
  const [renamingId, setRenamingId] = useState(null)
  const [renameValue, setRenameValue] = useState('')
  const startRenaming = (c) => {
    setOpenConvMenuId(null)
    setRenamingId(c.id)
    setRenameValue(c.title)
  }
  const commitRename = () => {
    if (renamingId) renameConversation(renamingId, renameValue)
    setRenamingId(null)
  }
  const cancelRename = () => setRenamingId(null)

  // وضع الكاميرا: التقاط صورة/فيديو وإرساله للخبير ليحلله بعد الضغط على ✓
  const [cameraModeOpen, setCameraModeOpen] = useState(false)
  const openCameraMode = () => {
    setAttachMenuOpen(false)
    // إذا وضع الصوت مفتوح منسكره — الكاميرا بتاخد الشاشة كاملة
    if (voiceModeOpen) closeVoiceMode()
    setCameraModeOpen(true)
  }

  // نافذة إعدادات الـ AI (نمط Claude) — القسم المفتوح يتحدد عند الفتح
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsSection, setSettingsSection] = useState('general')
  const openSettings = (section = 'general') => {
    setSettingsSection(section)
    setSettingsOpen(true)
  }

  // اختصار Ctrl+, لفتح الإعدادات (متل Claude)
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault()
        openSettings('general')
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // الجلسة الحية: 'camera' | 'screen' | null — بث متواصل مع تحليل دوري
  const [liveSource, setLiveSource] = useState(null)
  const openLive = (source) => {
    if (!planLimits.live) {
      setUsageToast(t.proRequired)
      openSettings('plan')
      return
    }
    setAttachMenuOpen(false)
    if (voiceModeOpen) closeVoiceMode()
    setCameraModeOpen(false)
    setLiveSource(source)
  }

  const openFilePicker = () => {
    setAttachMenuOpen(false)
    fileInputRef.current?.click()
  }
  const openImagePicker = () => {
    setAttachMenuOpen(false)
    imageInputRef.current?.click()
  }
  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) attachFile(file)
    e.target.value = ''
  }
  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (file) attachImage(file)
    e.target.value = ''
  }

  const [isDictating, setIsDictating] = useState(false)
  const recognitionRef = useRef(null)

  const toggleDictation = () => {
    if (!dictationSupported || loading) return

    if (isDictating) {
      recognitionRef.current?.stop()
      return
    }

    const recognition = new SpeechRecognitionAPI()
    recognition.lang = 'ar-SA'
    recognition.continuous = true
    recognition.interimResults = true

    let confirmedText = input ? `${input} ` : ''

    recognition.onresult = (e) => {
      let finalChunk = ''
      let interimChunk = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const chunk = e.results[i][0].transcript
        if (e.results[i].isFinal) finalChunk += chunk
        else interimChunk += chunk
      }
      if (finalChunk) confirmedText += `${finalChunk} `
      setInput(confirmedText + interimChunk)
    }

    recognition.onerror = () => setIsDictating(false)
    recognition.onend = () => setIsDictating(false)

    recognitionRef.current = recognition
    recognition.start()
    setIsDictating(true)
  }

  useEffect(() => {
    return () => recognitionRef.current?.stop()
  }, [])

  const attachWrapRef = useRef(null)
  useEffect(() => {
    if (!attachMenuOpen) return
    const handleClickOutside = (e) => {
      if (attachWrapRef.current && !attachWrapRef.current.contains(e.target)) {
        setAttachMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [attachMenuOpen])

  const renderAttachmentChip = () =>
    attachedFile && (
      <div className="chat-page__attachment-chip">
        {attachedFile.type === 'image' ? (
          <img
            src={`data:${attachedFile.mimeType};base64,${attachedFile.base64}`}
            alt={attachedFile.name}
            className="chat-page__attachment-thumb"
          />
        ) : (
          <FileIcon size={14} />
        )}
        <span>{attachedFile.name}</span>
        <button type="button" onClick={removeAttachedFile} aria-label="إزالة المرفق">
          <CloseIcon size={12} />
        </button>
      </div>
    )

  // بار الكتابة — بيتعرض داخل شاشة الترحيب (لما تكون المحادثة فاضية، بأسلوب Gemini
  // بمنتصف الصفحة تحت العنوان مباشرة) أو ثابت تحت المحادثة لما يكون في رسائل.
  const renderComposer = (heroMode = false) => (
    <div className={`chat-page__composer ${heroMode ? 'chat-page__composer--hero' : ''}`}>
      {renderAttachmentChip()}
      <form className="chat-page__input-bar" dir="ltr" onSubmit={handleSend}>
        {/* لو في نص مكتوب أو مرفق، الزر دايماً "إرسال" شغال حتى لو الخبير لسا عم يرد
            على رسالة قديمة — بعت الجديد بيوقف القديم فوراً ويبدأ فيها. الزر بيصير
            "إيقاف" (مربع) بس لما الصندوق فاضي والخبير عم يفكر/يكتب. */}
        {(loading || typing) && !input.trim() && !attachedFile ? (
          <button
            type="button"
            className="chat-page__send-circle chat-page__send-circle--stop"
            onClick={handleStop}
            title="إيقاف"
            aria-label="إيقاف"
          >
            <StopIcon size={15} />
          </button>
        ) : input.trim() || attachedFile ? (
          <button
            type="submit"
            className="chat-page__send-circle"
            aria-label="إرسال"
          >
            <SendIcon size={17} />
          </button>
        ) : (
          <button
            type="button"
            className="chat-page__send-circle"
            onClick={openVoiceMode}
            disabled={!micSupported}
            title="وضع الصوت الكامل"
            aria-label="وضع الصوت الكامل"
          >
            <AudioWaveIcon size={17} />
          </button>
        )}

        <textarea
          ref={composerRef}
          rows={1}
          dir={aiSettings.language === 'en' ? 'ltr' : 'rtl'}
          className="chat-page__composer-input"
          placeholder={isDictating ? t.listening : heroMode ? t.composerHeroPh : t.composerPh}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleComposerKeyDown}
        />

        {dictationSupported && (
          <button
            type="button"
            className={`chat-page__composer-icon-btn ${isDictating ? 'is-listening' : ''}`}
            onClick={toggleDictation}
            title="إملاء صوتي"
            aria-label="إملاء صوتي"
            disabled={loading}
          >
            <MicIcon size={16} />
          </button>
        )}

        <div className="chat-page__attach-wrap" ref={attachWrapRef}>
          <button
            type="button"
            className="chat-page__composer-icon-btn"
            onClick={() => setAttachMenuOpen((v) => !v)}
            title="إرفاق ملف أو صورة"
            aria-label="إرفاق ملف أو صورة"
            disabled={loading}
          >
            <LinkIcon size={16} />
          </button>
          {attachMenuOpen && (
            <div className="chat-page__attach-menu" dir="rtl">
              <button type="button" onClick={openFilePicker}>
                <FileIcon size={15} />
                <span>رفع ملف (PDF / MD)</span>
              </button>
              <button type="button" onClick={openImagePicker}>
                <ImageIcon size={15} />
                <span>رفع صورة</span>
              </button>
              <button type="button" onClick={openCameraMode}>
                <CameraIcon size={15} />
                <span>التقاط بالكاميرا</span>
              </button>

              <span className="chat-page__attach-sep" />

              <button type="button" onClick={() => openLive('camera')}>
                <VideoIcon size={15} />
                <span>Live Camera — بث مباشر</span>
                <b className="chat-page__attach-tag">Pro</b>
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  )

  return (
    <div className="chat-page" dir={aiSettings.language === 'en' ? 'ltr' : 'rtl'} lang={aiSettings.language}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={ATTACH_ACCEPT}
        style={{ display: 'none' }}
      />
      <input
        type="file"
        ref={imageInputRef}
        onChange={handleImageChange}
        accept={IMAGE_ACCEPT}
        style={{ display: 'none' }}
      />

      {/* ===== شريط علوي يظهر بالشاشات الصغيرة فقط، فيه زر فتح القائمة الجانبية ===== */}
      <div className="chat-page__mobile-topbar">
        <button
          type="button"
          className="chat-page__mobile-menu-btn"
          onClick={() => setSidebarOpen(true)}
          aria-label="فتح القائمة"
          title="فتح القائمة"
        >
          <MenuIcon size={18} />
        </button>
        <Logo markOnly size={30} />
        <div className="chat-page__mobile-topbar-actions">
          <button
            type="button"
            className="chat-page__mobile-back-btn"
            onClick={handleBackToHome}
            aria-label="رجوع للرئيسية"
            title="رجوع للرئيسية"
          >
            <ArrowLeftIcon size={16} />
          </button>
          <button
            type="button"
            className="chat-page__mobile-new-btn"
            onClick={resetConversation}
            aria-label="محادثة جديدة"
            title="محادثة جديدة"
          >
            <PlusIcon size={16} />
          </button>
        </div>
      </div>

      {/* خلفية داكنة تظهر خلف الدرج المنسدل بالموبايل، الضغط عليها بيسكره */}
      <div
        className={`chat-page__sidebar-backdrop ${sidebarOpen ? 'is-open' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* ===== الشريط الجانبي (يمين الصفحة) — بالموبايل بيصير درج منسدل ===== */}
      <aside className={`chat-page__sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="chat-page__sidebar-top">
          <Logo markOnly size={34} />
          <button
            type="button"
            className="chat-page__brand-icon"
            onClick={handleBackToHome}
            aria-label="رجوع للرئيسية"
            title="رجوع للرئيسية"
          >
            <ArrowLeftIcon size={16} />
          </button>
        </div>

        <button
          type="button"
          className="chat-page__new-chat"
          onClick={() => {
            resetConversation()
            closeSidebar()
          }}
        >
          <PlusIcon size={15} />
          <span>محادثة جديدة</span>
        </button>

        <div className="chat-page__sidebar-section">
          <span className="chat-page__sidebar-section-title">المحادثات الحالية</span>
          {historyNotice && <p className="chat-page__history-notice">{historyNotice}</p>}
          {conversationHistory.length === 0 ? (
            <p className="chat-page__sidebar-empty">محادثاتك هتظهر هنا</p>
          ) : (
            <div className="chat-page__history-list">
              {conversationHistory.map((c) => (
                <div
                  key={c.id}
                  className={`chat-page__history-item ${c.id === conversationId ? 'is-active' : ''} ${c.pinned ? 'is-pinned' : ''} ${openConvMenuId === c.id ? 'has-menu-open' : ''}`}
                >
                  {renamingId === c.id ? (
                    <input
                      type="text"
                      className="chat-page__history-rename-input"
                      value={renameValue}
                      autoFocus
                      onChange={(e) => setRenameValue(e.target.value)}
                      onBlur={commitRename}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename()
                        if (e.key === 'Escape') cancelRename()
                      }}
                    />
                  ) : (
                    <button
                      type="button"
                      className="chat-page__history-item-btn"
                      onClick={() => {
                        loadConversation(c.id)
                        closeSidebar()
                      }}
                      title={c.title}
                    >
                      {c.pinned && <PinIcon size={12} className="chat-page__history-pin-mark" />}
                      <span>{c.title}</span>
                    </button>
                  )}

                  <div className="chat-page__history-menu-wrap" ref={openConvMenuId === c.id ? convMenuRef : null}>
                    <button
                      type="button"
                      className="chat-page__history-action"
                      onClick={() => setOpenConvMenuId((prev) => (prev === c.id ? null : c.id))}
                      title="خيارات المحادثة"
                      aria-label="خيارات المحادثة"
                    >
                      <MoreVerticalIcon size={15} />
                    </button>

                    {openConvMenuId === c.id && (
                      <div className="chat-page__conv-menu" dir="rtl">
                        <button
                          type="button"
                          className="chat-page__conv-menu-item"
                          onClick={() => {
                            togglePinConversation(c.id)
                            setOpenConvMenuId(null)
                          }}
                        >
                          <span>{c.pinned ? 'إلغاء التثبيت' : 'تثبيت المحادثة'}</span>
                          <PinIcon size={15} />
                        </button>
                        <button
                          type="button"
                          className="chat-page__conv-menu-item"
                          onClick={() => startRenaming(c)}
                        >
                          <span>إعادة تسمية</span>
                          <PencilIcon size={15} />
                        </button>
                        <button
                          type="button"
                          className="chat-page__conv-menu-item chat-page__conv-menu-item--danger"
                          onClick={() => {
                            setOpenConvMenuId(null)
                            askConfirm({
                              variant: 'danger',
                              title: 'حذف المحادثة؟',
                              message: 'سيتم حذف هذه المحادثة نهائياً ولن تتمكن من استعادتها',
                              confirmLabel: 'حذف المحادثة',
                              cancelLabel: 'إلغاء',
                              onConfirm: () => deleteConversation(c.id),
                            })
                          }}
                        >
                          <span>حذف المحادثة</span>
                          <TrashIcon size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="chat-page__sidebar-footer">
          {/* بطاقة الاستهلاك + الترقية — فوق اسم المستخدم */}
          <div className={`chat-page__usage chat-page__usage--${usageLevel}`}>
            <div className="chat-page__usage-top">
              <span className="chat-page__usage-plan">
                {t.planBadge(planLimits.label)}
                {usageLevel !== 'ok' && <i className="chat-page__usage-dot" />}
              </span>
              <span className="chat-page__usage-pct">{usagePct}%</span>
            </div>

            <div className="chat-page__usage-bar">
              <span style={{ width: `${Math.min(usagePct, 100)}%` }} />
            </div>

            <p className="chat-page__usage-msg">
              {usageLevel === 'full'
                ? t.usageFull
                : usageLevel === 'high'
                  ? t.usageHigh(usagePct)
                  : usageLevel === 'mid'
                    ? t.usageMid(usagePct)
                    : t.usageOk(Math.max(usageLimit - usage.tokens, 0))}
            </p>

            <button
              type="button"
              className="chat-page__usage-btn"
              onClick={() => navigate('/account/subscription')}
            >
              <SparkleIcon size={14} /> {t.upgradeBtn}
            </button>
          </div>

          {/* قائمة الحساب — بنمط Claude */}
          <AiAccountMenu
            user={{
              name: displayName,
              initials: displayName.charAt(0),
              avatar: displayAvatar,
            }}
            plan={planKey}
            role={displayRole}
            email={displayEmail}
            onOpenSettings={() => openSettings('general')}
            onOpenUsage={() => openSettings('usage')}
            onLogout={() => navigate('/auth')}
          />
        </div>
      </aside>

      <div className="chat-page__main">
        <div className="chat-page__waves" aria-hidden="true" />

        {usageToast && (
          <div className="chat-page__toast" role="status">
            {usageToast}
            <button type="button" onClick={() => setUsageToast(null)} aria-label={t.close}>
              ×
            </button>
          </div>
        )}
        {voiceModeOpen && (
          <VoiceMode
            messages={messages}
            isRecording={isRecording}
            loading={loading}
            isSpeaking={isSpeaking}
            toggleRecording={toggleRecording}
            onClose={closeVoiceMode}
            onOpenCamera={openCameraMode}
          />
        )}

        {isEmpty && !heroTransitioning ? (
          <main className="chat-page__hero">
            <div className="chat-page__hero-icon">
              <ChatBubbleIcon size={26} />
              <SparkleIcon size={16} className="chat-page__hero-icon-sparkle" />
            </div>
            <h1 className="chat-page__hero-title">
              {t.heroTitle(displayName.split(' ')[0])}
            </h1>

            {(error || attachError) && <div className="chat-page__error">{error || attachError}</div>}
          </main>
        ) : heroTransitioning ? (
          // لحظة الإرسال: شاشة الترحيب (الوميض + الأيقونة + العنوان) بتظل ظاهرة فوق
          // بداية المحادثة وبتتلاشى بانيميشن، بنفس وقت ما بار الكتابة عم ينزل لتحت.
          <>
            <main className="chat-page__hero chat-page__hero--exit" aria-hidden="true">
              <div className="chat-page__hero-icon">
                <ChatBubbleIcon size={26} />
                <SparkleIcon size={16} className="chat-page__hero-icon-sparkle" />
              </div>
              <h1 className="chat-page__hero-title">
                {t.heroTitle(displayName.split(' ')[0])}
              </h1>
            </main>
            <main className="chat-page__body chat-page__body--entering">
              <div className="chat-page__thread">
                {messages.map((m, i) =>
                  m.role === 'assistant' ? (
                    <div key={i} className="chat-page__assistant-text" dir={detectDir(m.content)}>
                      {renderAssistantContent(
                        typing && typing.index === i ? m.content.slice(0, typing.chars) : m.content
                      )}
                      {typing && typing.index === i && <span className="chat-page__typing-caret" />}
                    </div>
                  ) : (
                    <div key={i} className="chat-page__row chat-page__row--user">
                      <div className="chat-page__bubble chat-page__bubble--user">{m.content}</div>
                    </div>
                  )
                )}
                {loading && (
                  <div className="chat-page__assistant-text chat-page__assistant-text--loading">
                    {IMAGE_REQUEST_REGEX.test(messages[messages.length - 1]?.content || '') &&
                    messages[messages.length - 1]?.role === 'user' ? (
                      <ImageGeneratingPlaceholder />
                    ) : REPORT_REQUEST_REGEX.test(messages[messages.length - 1]?.content || '') &&
                      messages[messages.length - 1]?.role === 'user' ? (
                      <ReportGeneratingPlaceholder />
                    ) : (
                      <span className="chat-page__thinking">
                        <ThinkingLabel />
                        <span className="chat-page__typing">
                          <span></span>
                          <span></span>
                          <span></span>
                        </span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </main>
          </>
        ) : (
          <main className="chat-page__body">
            <div className="chat-page__thread">
              {messages.map((m, i) =>
                m.kind === 'analysis' ? (
                  <div key={m.id ?? i} className="chat-page__analysis-row">
                    <AnalysisReport data={m.analysisData} />
                  </div>
                ) : m.kind === 'live-ended' ? (
                  <div key={m.id ?? i} className="chat-page__live-card" dir="rtl">
                    {m.attachmentPreview && (
                      <img
                        src={m.attachmentPreview}
                        alt="آخر لقطة من الجلسة"
                        className="chat-page__live-thumb"
                        onClick={() => openLightbox(m.attachmentPreview)}
                      />
                    )}
                    <div className="chat-page__live-body">
                      <span className="chat-page__live-badge">
                        {m.liveSource === 'screen' ? <ScreenShareIcon size={13} /> : <VideoIcon size={13} />}
                        {m.liveSource === 'screen' ? 'مشاركة شاشة' : 'بث مباشر'}
                      </span>
                      <div className="chat-page__live-title">{m.content}</div>
                      <div className="chat-page__live-count">
                        {m.liveNotes?.length
                          ? `${m.liveNotes.length} ملاحظة أثناء الجلسة`
                          : 'ما في ملاحظات مسجّلة'}
                      </div>
                    </div>
                  </div>
                ) : m.kind === 'voice-ended' ? (
                  <div key={m.id ?? i} className="chat-page__voice-ended-card" dir="rtl">
                    <div className="chat-page__voice-ended-info">
                      <span className="chat-page__voice-ended-icon">
                        <AudioWaveIcon size={16} />
                      </span>
                      <div>
                        <div className="chat-page__voice-ended-title">انتهت المحادثة الصوتية</div>
                        <div className="chat-page__voice-ended-duration">
                          {formatVoiceDuration(m.duration)}
                        </div>
                      </div>
                    </div>
                    <div className="chat-page__voice-ended-actions">
                      <button type="button" aria-label="إعجاب بالمكالمة">
                        <ThumbsUpIcon size={15} />
                      </button>
                      <button type="button" aria-label="عدم إعجاب بالمكالمة">
                        <ThumbsDownIcon size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="إخفاء"
                        onClick={() => removeMessage(m.id)}
                      >
                        <CloseIcon size={13} />
                      </button>
                    </div>
                  </div>
                ) : m.role === 'assistant' ? (
                  <div key={i} className="chat-page__assistant-text" dir={detectDir(m.content)}>
                    {m.attachmentName && (
                      <div className="chat-page__bubble-attachment">
                        <FileIcon size={13} />
                        <span>{m.attachmentName}</span>
                      </div>
                    )}
                    {renderAssistantContent(
                      typing && typing.index === i ? m.content.slice(0, typing.chars) : m.content
                    )}
                    {typing && typing.index === i && <span className="chat-page__typing-caret" />}
                    {(!typing || typing.index !== i) && m.imageBase64 && (
                      <button
                        type="button"
                        className="chat-page__generated-image-wrap"
                        onClick={() =>
                          setLightboxImage({
                            src: `data:${m.imageMimeType || 'image/png'};base64,${m.imageBase64}`,
                            name: 'industmap-expert-image.png',
                          })
                        }
                        aria-label="تكبير الصورة"
                      >
                        <img
                          src={`data:${m.imageMimeType || 'image/png'};base64,${m.imageBase64}`}
                          alt="صورة تم توليدها بواسطة الخبير الصناعي"
                          className="chat-page__generated-image"
                        />
                      </button>
                    )}
                  </div>
                ) : (
                  <div key={i} className="chat-page__row chat-page__row--user">
                    <div className="chat-page__bubble chat-page__bubble--user">
                      {m.attachmentName && m.attachmentType === 'image' ? (
                        <img
                          src={m.attachmentPreview}
                          alt={m.attachmentName}
                          className="chat-page__bubble-thumb"
                        />
                      ) : (
                        m.attachmentName && (
                          <div className="chat-page__bubble-attachment">
                            <FileIcon size={13} />
                            <span>{m.attachmentName}</span>
                          </div>
                        )
                      )}
                      {m.content}
                    </div>
                  </div>
                )
              )}

              {loading && (
                <div className="chat-page__assistant-text chat-page__assistant-text--loading">
                  {IMAGE_REQUEST_REGEX.test(messages[messages.length - 1]?.content || '') &&
                  messages[messages.length - 1]?.role === 'user' ? (
                    <ImageGeneratingPlaceholder />
                  ) : REPORT_REQUEST_REGEX.test(messages[messages.length - 1]?.content || '') &&
                    messages[messages.length - 1]?.role === 'user' ? (
                    <ReportGeneratingPlaceholder />
                  ) : (
                    <span className="chat-page__thinking">
                      <ThinkingLabel />
                      <span className="chat-page__typing">
                        <span></span>
                        <span></span>
                        <span></span>
                      </span>
                    </span>
                  )}
                </div>
              )}

              {(error || attachError) && (
                <div className="chat-page__error">{error || attachError}</div>
              )}

              <div ref={bottomRef} />
            </div>
          </main>
        )}

        {/* بار الكتابة — عنصر واحد ثابت بمكانه بالـ DOM (ما بيتفكك/يتركّب من جديد) حتى
            الانتقال بين "بمنتصف الشاشة" و"لتحت" يصير بانيميشن سلس (transform) بدل قفزة */}
        <div className={`chat-page__composer-slot ${isEmpty ? 'chat-page__composer-slot--hero' : ''}`}>
          {renderComposer(isEmpty)}
        </div>
      </div>

      {cameraModeOpen && (
        <CameraMode
          onSend={sendCameraCapture}
          onClose={() => setCameraModeOpen(false)}
        />
      )}

      {liveSource && (
        <LiveMode
          source={liveSource}
          onFrame={sendLiveFrame}
          onEnd={endLiveSession}
          onClose={() => setLiveSource(null)}
        />
      )}

      <AiSettings
        key={`${settingsSection}-${settingsOpen ? 'open' : 'closed'}`}
        open={settingsOpen}
        initialSection={settingsSection}
        onClose={() => setSettingsOpen(false)}
        plan={planKey}
        email={displayEmail}
        user={{ name: displayName, avatar: displayAvatar }}
        usage={{
          tokens_used: usage.tokens,
          images_generated: usage.imagesGenerated,
          images_analyzed: usage.imagesAnalyzed,
          files_uploaded: usage.filesUploaded,
        }}
        onClearData={resetConversation}
      />

      {lightboxImage && (
        <div className="chat-page__lightbox" dir="ltr" onClick={closeLightbox}>
          <div className="chat-page__lightbox-actions">
            <button
              type="button"
              className="chat-page__lightbox-btn"
              onClick={(e) => {
                e.stopPropagation()
                downloadLightboxImage()
              }}
              aria-label="تنزيل الصورة"
              title="تنزيل الصورة"
            >
              <DownloadIcon size={19} />
            </button>
            <button
              type="button"
              className="chat-page__lightbox-btn"
              onClick={(e) => {
                e.stopPropagation()
                closeLightbox()
              }}
              aria-label="رجوع"
              title="رجوع"
            >
              <ArrowLeftIcon size={19} />
            </button>
          </div>
          <img
            src={lightboxImage.src}
            alt="صورة مكبّرة"
            className="chat-page__lightbox-image"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {confirmDialog && confirmDialog.variant === 'danger' && (
        <div className="chat-page__confirm-backdrop" dir="rtl" onClick={closeConfirmDialog}>
          <div className="chat-page__confirm-box chat-page__confirm-box--icon" onClick={(e) => e.stopPropagation()}>
            <div className="chat-page__confirm-icon chat-page__confirm-icon--danger">
              <WarningIcon size={22} />
            </div>
            <p className="chat-page__confirm-title">{confirmDialog.title}</p>
            <p className="chat-page__confirm-subtitle">{confirmDialog.message}</p>
            <button
              type="button"
              className="chat-page__confirm-btn chat-page__confirm-btn--danger chat-page__confirm-btn--full"
              onClick={() => {
                confirmDialog.onConfirm?.()
                closeConfirmDialog()
              }}
            >
              <TrashIcon size={15} />
              <span>{confirmDialog.confirmLabel}</span>
            </button>
            <button type="button" className="chat-page__confirm-text-btn" onClick={closeConfirmDialog}>
              {confirmDialog.cancelLabel}
            </button>
          </div>
        </div>
      )}

      {confirmDialog && confirmDialog.variant === 'plain' && (
        <div className="chat-page__confirm-backdrop" dir="rtl" onClick={closeConfirmDialog}>
          <div className="chat-page__confirm-box" onClick={(e) => e.stopPropagation()}>
            <p className="chat-page__confirm-message">{confirmDialog.message}</p>
            <div className="chat-page__confirm-actions">
              <button
                type="button"
                className="chat-page__confirm-btn chat-page__confirm-btn--cancel"
                onClick={closeConfirmDialog}
              >
                {confirmDialog.cancelLabel}
              </button>
              <button
                type="button"
                className="chat-page__confirm-btn chat-page__confirm-btn--primary"
                onClick={() => {
                  confirmDialog.onConfirm?.()
                  closeConfirmDialog()
                }}
              >
                {confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* نافذة خطأ مخصصة (popup) بتظهر لما تصير مشكلة أثناء الكلام مع الخبير بوضع الصوت — فيها إعادة محاولة */}
      {voiceErrorDialog && (
        <div className="chat-page__confirm-backdrop" dir="rtl" onClick={dismissVoiceErrorDialog}>
          <div className="chat-page__confirm-box chat-page__confirm-box--icon" onClick={(e) => e.stopPropagation()}>
            <div className="chat-page__confirm-icon chat-page__confirm-icon--error">
              <WarningIcon size={22} />
            </div>
            <p className="chat-page__confirm-title">تعذر إكمال الطلب</p>
            <p className="chat-page__confirm-subtitle">{voiceErrorDialog.message}</p>
            <div className="chat-page__confirm-actions">
              <button
                type="button"
                className="chat-page__confirm-btn chat-page__confirm-btn--cancel"
                onClick={dismissVoiceErrorDialog}
              >
                إغلاق
              </button>
              <button
                type="button"
                className="chat-page__confirm-btn chat-page__confirm-btn--primary"
                onClick={() => {
                  const retry = voiceErrorDialog.retry
                  dismissVoiceErrorDialog()
                  retry?.()
                }}
              >
                إعادة المحاولة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Chat
