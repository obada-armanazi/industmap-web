import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import SubBackground3D from '../../components/SubBackground3D/SubBackground3D'
import { useAiSettings } from '../../hooks/useAiSettings'
import './Subscription.css'
import { selectToken, selectUser } from '../../store/selectors/authSelector'
import { AI_FREE_MODE } from '../../config/pricing'

// ⚠️ بيانات وهمية مؤقتة (Demo) — لحد ما يجهز endpoint حقيقي بالباك اند يرجع خطة
// المستخدم الحالية واستخدامه اليومي الفعلي (حسب جداول industchat_plans /
// industchat_subscriptions / industchat_usage_daily بمستند المتطلبات).
// لما يجهز، بدّل CURRENT_PLAN_ID و USAGE_TODAY باستدعاء axios فعلي (services/axios.js)
// على GET /api/industchat/subscription مثلاً.
// ⚠️ مؤقتاً 'free' حتى تكون كل الباقات (بما فيها Plus) قابلة للاختيار للتجربة.
// الحقيقي بيرجع من GET /api/industchat/subscription
const USAGE_TODAY = {
  tokens: 21400,
  images_generated: 3,
  images_analyzed: 6,
}

// حدود خطة المستخدم الحالية (Plus) — Demo، بترجع من الباك اند مع الاشتراك
const USAGE_LIMITS = {
  tokens: 30000,
  images_generated: 5,
  images_analyzed: 10,
}

/* ===== أيقونات صغيرة خاصة بالصفحة ===== */

// للجدول (دائرة شفافة مع صح)
const CheckCircleIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.16" />
    <path d="M8 12.5l2.6 2.6L16.5 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// لميزات البطاقات (دائرة مليانة بلون الباقة مع صح أبيض — اللون بيجي من CSS)
const CheckDotIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" fill="currentColor" />
    <path d="M8.2 12.4l2.5 2.5 5.1-5.6" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// Plus — فقاعة محادثة مع إشارة + : باقة المحادثة اليومية المنتظمة
const ChatPlusGlyph = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
    <path d="M12 9.5v4M10 11.5h4" />
  </svg>
)

// Pro — صاروخ: انطلاقة وترقية لمستوى إنتاجية أعلى
const RocketGlyph = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z" />
    <path d="M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z" />
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
  </svg>
)

// Max — تاج: أعلى باقة وأولوية VIP
const CrownGlyph = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 8l4 3.5L12 5l5 6.5L21 8l-2 10H5L3 8z" />
    <path d="M7.5 14.5h9" />
  </svg>
)

const GLYPHS = { chat: ChatPlusGlyph, rocket: RocketGlyph, crown: CrownGlyph }

/* ===== بطاقات الأسعار الثلاثة (الباقات المدفوعة) ===== */
// ملاحظة: شلنا "عدد الرسائل" من كل الباقات — الرسالة ممكن تكون حرف أو 1000 حرف،
// فالمقياس العادل هو التوكن فقط.

// لكل باقة لون مميز (ac1 → ac2 تدرج): Plus سماوي، Pro ذهبي، Max نحاسي دافي
const PRICING_CARDS = [
  {
    id: 'plus',
    name: 'PLUS',
    monthly: 20,
    tagline: 'للاستخدام اليومي المنتظم',
    glyph: 'chat',
    ac1: '#0f7f9c',
    ac2: '#28a8c4',
    features: [
      '30,000 توكن يومياً',
      'تحليل مستندات كامل',
      '5 توليد + 10 تحليل صور يومياً',
      'ذاكرة متوسطة المدى',
      'دعم بأولوية',
    ],
  },
  {
    id: 'pro',
    name: 'PRO',
    monthly: 50,
    tagline: 'الخطة الأكثر طلباً',
    glyph: 'rocket',
    featured: true,
    ac1: '#b3841c',
    ac2: '#dbab3e',
    offer: 'الأنسب للمصانع الفعّالة يومياً',
    features: [
      'كل ميزات Plus',
      '80,000 توكن يومياً',
      'Live Camera + مشاركة شاشة محدودة',
      '12 توليد + 30 تحليل صور يومياً',
      'دعم بأولوية عالية',
    ],
  },
  {
    id: 'max',
    name: 'MAX',
    monthly: 100,
    tagline: 'لأثقل استخدام وأعلى إنتاجية',
    glyph: 'crown',
    ac1: '#c25f2e',
    ac2: '#e08a4a',
    features: [
      'كل ميزات Pro',
      '175,000 توكن يومياً',
      'كاميرا متقدمة + مشاركة شاشة كاملة',
      '25 توليد + 75 تحليل صور يومياً',
      'دعم VIP بأولوية قصوى',
    ],
  },
]

/* ===== جدول المقارنة (كل الباقات بما فيها Free) ===== */

const TABLE_PLANS = [
  { id: 'free', name: 'Free', tokens: '10,000', voice: 'متاحة', imageGen: '2', imageAnalysis: '2', files: '3 (حتى 10MB)', docAnalysis: 'محدود', liveCamera: false, screenShare: false, memory: 'قصيرة', model: 'أساسي', support: 'عادي' },
  { id: 'plus', name: 'Plus', tokens: '30,000', voice: 'ضمن الرصيد', imageGen: '5', imageAnalysis: '10', files: '15 (حتى 30MB)', docAnalysis: 'كامل', liveCamera: false, screenShare: false, memory: 'متوسطة', model: 'متقدم', support: 'أولوية' },
  { id: 'pro', name: 'Pro', tokens: '80,000', voice: 'بأولوية أعلى', imageGen: '12', imageAnalysis: '30', files: '40 (حتى 75MB)', docAnalysis: 'متقدم', liveCamera: true, screenShare: 'محدودة', memory: 'طويلة', model: 'احترافي', support: 'أولوية عالية' },
  { id: 'max', name: 'Max', tokens: '175,000', voice: 'أعلى أولوية', imageGen: '25', imageAnalysis: '75', files: '100 (حتى 150MB)', docAnalysis: 'موسّع', liveCamera: 'متقدمة', screenShare: true, memory: 'الأطول', model: 'الأقوى', support: 'VIP' },
]

const FEATURE_ROWS = [
  { key: 'tokens', label: 'توكن داخلي/يوم' },
  { key: 'voice', label: 'المحادثة الصوتية' },
  { key: 'imageGen', label: 'توليد الصور/يوم' },
  { key: 'imageAnalysis', label: 'تحليل الصور/يوم' },
  { key: 'files', label: 'رفع الملفات/يوم' },
  { key: 'docAnalysis', label: 'تحليل Excel/PDF' },
  { key: 'liveCamera', label: 'Live Camera' },
  { key: 'screenShare', label: 'مشاركة الشاشة' },
  { key: 'memory', label: 'الذاكرة' },
  { key: 'model', label: 'النموذج' },
  { key: 'support', label: 'الدعم' },
]

const renderCell = (value) => {
  if (value === true) return <CheckCircleIcon size={16} />
  if (value === false) return <span className="subscription-page__dash">—</span>
  return value
}

const Subscription = () => {
  const user = useSelector(selectUser)
  const token = useSelector(selectToken)
  const isAuthenticated = Boolean(user || token)
  const navigate = useNavigate()
  const { settings } = useAiSettings()
  const [billing, setBilling] = useState('monthly')
  const currentPlanId = TABLE_PLANS.some((plan) => plan.id === settings.plan) ? settings.plan : 'free'

  // لو الباقة الحالية Free (مو ضمن البطاقات المدفوعة) منعرضها كباقة مجانية
  const currentPlan =
    PRICING_CARDS.find((p) => p.id === currentPlanId) ?? { name: 'Free', monthly: 0 }

  // كشف ظهور العناصر عالشاشة (scroll reveal) — بيضيف .is-visible لما العنصر يبيّن
  useEffect(() => {
    const els = document.querySelectorAll('.subscription-page .reveal')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // ⚠️ ما في تسعير سنوي رسمي بالنموذج المالي — السنوي هون placeholder (شهرين مجاناً،
  // يعني ×10) لحد ما يتأكد السعر السنوي الرسمي. إذا ما في خطة سنوية بنشيل التوغل كله.
  const priceOf = (plan) => (billing === 'monthly' ? plan.monthly : plan.monthly * 10)
  const periodLabel = billing === 'monthly' ? '/شهرياً' : '/سنوياً'

  const requestUpgrade = (planId) => {
    if (planId === currentPlanId) return
    // بننقل لصفحة الدفع مع الباقة ودورة الفوترة المختارة
    const checkoutPath = `/account/checkout?plan=${planId}&billing=${billing}`
    navigate(isAuthenticated ? checkoutPath : `/auth?mode=login&redirect=${encodeURIComponent(checkoutPath)}`)
  }

  return (
    <div className="subscription-page" dir="rtl">
      <SubBackground3D
        variant="light"
        withImage={false}
        withEdgeEffects
        nodeCount={32}
        lowPower
      />
      <SiteHeader />

      {/* ===== القسم الداكن: العنوان + التوغل + 3 بطاقات ===== */}
      <section className="subscription-page__pricing">
        {/* الحركة والعمق صاروا من SubBackground3D — ما عاد في داعي للكرات هون */}
        <div className="subscription-page__pricing-inner">
          <h1 className="subscription-page__title">
            أسعار مرنة
            <br />
            <span>تناسب كل المصانع</span>
          </h1>

          {AI_FREE_MODE && (
            <p className="subscription-page__launch-note">
              كل باقات IndustChat — من Plus لـ Max — مجانية بالكامل حالياً خلال فترة الإطلاق، بدون أي حد للتوكن.
            </p>
          )}

          <div className="subscription-page__billing">
            <button
              type="button"
              className={billing === 'monthly' ? 'is-active' : ''}
              onClick={() => setBilling('monthly')}
            >
              شهري
            </button>
            <button
              type="button"
              className={billing === 'annual' ? 'is-active' : ''}
              onClick={() => setBilling('annual')}
            >
              سنوي
            </button>
          </div>

          {billing === 'annual' && (
            <p className="subscription-page__billing-note">شهرين مجاناً مع الدفع السنوي</p>
          )}

          <div className="subscription-page__cards">
            {PRICING_CARDS.map((plan, i) => {
              const Glyph = GLYPHS[plan.glyph]
                  const isCurrent = plan.id === currentPlanId
              return (
                <div
                  key={plan.id}
                  className={`subscription-plan-card reveal ${plan.featured ? 'subscription-plan-card--featured' : ''}`}
                  style={{ '--d': `${i * 0.14}s`, '--ac1': plan.ac1, '--ac2': plan.ac2 }}
                >
                  <div className="subscription-plan-card__chip">
                    <Glyph />
                  </div>

                  <h3 className="subscription-plan-card__name">{plan.name}</h3>
                  <p className="subscription-plan-card__tagline">{plan.tagline}</p>

                  {AI_FREE_MODE ? (
                    <>
                      <span className="subscription-plan-card__launch-badge">مجاني خلال الإطلاق</span>
                      <div className="subscription-plan-card__price" key={billing}>
                        <span className="subscription-plan-card__price-num">مجاناً</span>
                      </div>
                      <small className="subscription-plan-card__inclusive">
                        القيمة الحقيقية ${priceOf(plan)}{periodLabel}
                      </small>
                    </>
                  ) : (
                    <>
                      <div className="subscription-plan-card__price" key={billing}>
                        <span className="subscription-plan-card__price-cur">$</span>
                        <span className="subscription-plan-card__price-num">{priceOf(plan)}</span>
                        <span className="subscription-plan-card__price-period">{periodLabel}</span>
                      </div>
                      <small className="subscription-plan-card__inclusive">السعر شامل الضريبة — دون رسوم إضافية عند الدفع</small>
                    </>
                  )}

                  <ul className="subscription-plan-card__features">
                    {plan.features.map((f) => (
                      <li key={f}>
                        <CheckDotIcon />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    className="subscription-plan-card__btn"
                    disabled={isCurrent || AI_FREE_MODE}
                    onClick={() => requestUpgrade(plan.id)}
                  >
                    {AI_FREE_MODE ? 'مفعّلة ضمن حسابك' : isCurrent ? 'باقتك الحالية' : 'اشترك الآن'}
                  </button>

                  {plan.featured && <span className="subscription-plan-card__offer">{plan.offer}</span>}
                </div>
              )
            })}
          </div>

          <p className="subscription-page__cancel-note">اشتراك شهري — بتقدر تلغي وقت ما بدك</p>

        </div>
      </section>

      {/* ===== قسم المقارنة: شرح الميزات + جدول ===== */}
      <section className="subscription-page__compare">
        <div className="subscription-page__section-intro reveal">
          <span className="subscription-page__pill">مقارنة الباقات</span>
          <h2>شو الفرق بين كل باقة؟</h2>
          <p>
            كل الباقات بتعطيك وصول كامل لـ IndustChat — الفرق بحجم الاستخدام اليومي، سرعة النموذج، وميزات متقدمة
            متل Live Camera ومشاركة الشاشة. باقة Free مناسبة للتجربة، وكل ما صعدت بالباقة بتزيد الحدود والأولوية.
          </p>
        </div>

        <div className="subscription-page__table-wrap reveal" style={{ '--d': '0.1s' }}>
          <table className="subscription-page__table">
            <thead>
              <tr>
                <th>الميزة</th>
                {TABLE_PLANS.map((p) => (
                  <th key={p.id} className={p.id === currentPlanId ? 'is-current' : ''}>
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FEATURE_ROWS.map((row) => (
                <tr key={row.key}>
                  <td className="subscription-page__row-label">{row.label}</td>
                  {TABLE_PLANS.map((p) => (
                    <td key={p.id} className={p.id === currentPlanId ? 'is-current' : ''}>
                      {renderCell(p[row.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ===== قسم باقتك الحالية + الاستهلاك ===== */}
      <section className="subscription-page__mine">
        <div className="subscription-page__section-intro reveal">
          <span className="subscription-page__pill">اشتراكي</span>
          <h2>باقتك واستهلاكك اليوم</h2>
        </div>

        <div className="subscription-page__mine-card reveal" style={{ '--d': '0.1s' }}>
          <div className="subscription-page__mine-header">
            <div>
              <span className="subscription-page__mine-label">باقتك الحالية</span>
              <h3>
                {currentPlan.name}{' '}
                <span>{AI_FREE_MODE ? 'مجاناً خلال الإطلاق' : currentPlan.monthly === 0 ? 'مجاناً' : `$${currentPlan.monthly}/شهرياً`}</span>
              </h3>
            </div>
            {!AI_FREE_MODE && (
              <a href="#" className="subscription-page__mine-upgrade" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                ترقية الباقة ↑
              </a>
            )}
          </div>

          {AI_FREE_MODE ? (
            <p className="subscription-page__unlimited-note">
              استخدام غير محدود للتوكن وتوليد الصور وتحليلها خلال فترة الإطلاق — بلا أي سقف يومي.
            </p>
          ) : (
            <>
              <div className="subscription-page__usage-grid">
                <UsageBar label="التوكن الداخلي" used={USAGE_TODAY.tokens} max={USAGE_LIMITS.tokens} unit="توكن" />
                <UsageBar label="توليد الصور" used={USAGE_TODAY.images_generated} max={USAGE_LIMITS.images_generated} unit="صورة" />
                <UsageBar label="تحليل الصور" used={USAGE_TODAY.images_analyzed} max={USAGE_LIMITS.images_analyzed} unit="صورة" />
              </div>
              <p className="subscription-page__reset-note">بيتصفّر الاستخدام تلقائياً كل يوم — الساعة 00:00.</p>
            </>
          )}
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}

const UsageBar = ({ label, used, max, unit }) => {
  const percent = Math.min(100, Math.round((used / max) * 100))
  return (
    <div className="subscription-page__usage-bar">
      <div className="subscription-page__usage-bar-top">
        <span>{label}</span>
        <span>
          {used.toLocaleString('ar')} / {max.toLocaleString('ar')} {unit}
        </span>
      </div>
      <div className="subscription-page__usage-track">
        <div className="subscription-page__usage-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export default Subscription
