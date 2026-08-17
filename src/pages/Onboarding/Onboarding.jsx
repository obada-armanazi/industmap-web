import { useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { SparkleIcon, CheckIcon, ArrowLeftIcon } from '../../components/Icons/Icons'
import { useAiSettings } from '../../hooks/useAiSettings'
import { ONBOARDING_KEY } from '../../hooks/aiCopy'
import { selectUser } from '../../store/selectors/authSelector'
import brandIcon from '../../assets/logo/icon.png'
import './Onboarding.css'

/**
 * أونبوردنغ IndustChat — بيظهر للمستخدم غير المسجّل قبل ما يفوت على الشات.
 *
 * الخطوات: ترحيب → طبيعة الحساب → تخصيص → الشات
 * الاسم يُؤخذ مباشرة من حساب المنصة نفسه (نفس حساب تسجيل الدخول) —
 * ما في خطوة إدخال اسم منفصلة، وما في هوية مختلفة خاصة بالـ AI.
 *
 * ⚠️ Demo: التفضيلات بتتخزّن بالذاكرة وبتنمرّر للشات عبر state.
 * بالإطلاق: POST /api/industchat/onboarding (أو تُحفظ بملف المستخدم بعد التسجيل).
 */

/* ===== أيقونات الخطوات ===== */

const AdminIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 3 18.5V20" />
    <circle cx="9" cy="8" r="3.4" />
    <path d="M18 8.5h4M20 6.5v4" />
  </svg>
)

const BuyerIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="3.6" />
    <path d="M5 20v-.8A5.2 5.2 0 0 1 10.2 14h3.6A5.2 5.2 0 0 1 19 19.2V20" />
  </svg>
)

const TraderIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 17l5.5-5.5 3.5 3.5L21 6" />
    <path d="M15.5 6H21v5.5" />
  </svg>
)

const FactoryIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 20V10l5.5 3.5V10L14 13.5V10l7 4.2V20z" />
    <path d="M6 20v-3M10.5 20v-3M15 20v-3M19 20v-3" />
  </svg>
)

const ROLES = [
  { id: 'factory', label: 'مصنع', desc: 'تحليل الإنتاج، المخزون، وأداء المصنع الشامل', Icon: FactoryIcon },
  { id: 'trader', label: 'تاجر', desc: 'متابعة المبيعات، الموردين، وحركة السوق', Icon: TraderIcon },
  { id: 'buyer', label: 'مشتري', desc: 'مقارنة العروض، وترشيح أفضل الموردين لك', Icon: BuyerIcon },
  { id: 'admin', label: 'أدمن', desc: 'تحليل نمو المنصة وسلوك المستخدمين', Icon: AdminIcon },
]

const SECTORS = ['الصناعات الهندسية', 'مواد البناء', 'حديد ومعادن', 'بلاستيك', 'أثاث', 'نسيج', 'أغذية', 'كيماويات']

const FOCUS = [
  { id: 'perf', label: 'تحليل أداء الأعمال' },
  { id: 'cost', label: 'خفض التكاليف وتحسين الكفاءة' },
  { id: 'stock', label: 'إدارة المخزون والتنبؤ بالاحتياجات' },
  { id: 'suppliers', label: 'تقييم الموردين ومقارنة العروض' },
]

const SOURCES = [
  { id: 'industmap', label: 'بيانات INDUSTMAP فقط', desc: 'الأسرع — بدون أي إعداد' },
  { id: 'erp', label: 'ربط نظام ERP خاص بي', desc: 'يتطلب إعداد من فريقنا' },
  { id: 'files', label: 'رفع ملفات (Excel/CSV/PDF)', desc: 'حمّل بياناتك وقت ما بدك' },
]

const Onboarding = () => {
  const navigate = useNavigate()
  const { update } = useAiSettings()
  const platformUser = useSelector(selectUser)
  const name = platformUser?.name?.trim() || ''
  const [step, setStep] = useState(0) // 0 ترحيب · 1 الدور · 2 التخصيص

  const [role, setRole] = useState('factory')
  const [sector, setSector] = useState(SECTORS[0])
  const [focus, setFocus] = useState(['perf', 'cost'])
  const [source, setSource] = useState('industmap')

  const toggleFocus = (id) =>
    setFocus((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  const go = (n) => {
    setStep(n)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const finish = () => {
    // يحفظ التفضيلات بإعدادات الـ AI فوراً — الشات بيقرأ منها.
    // الاسم والصورة ما بتتخزّن هون؛ الشات بياخدهم مباشرة من حساب المنصة.
    update({ role, sector, focus })
    try {
      localStorage.setItem(ONBOARDING_KEY, '1')
    } catch {
      /* ignore */
    }
    navigate('/chat', { state: { onboarding: { role, sector, focus, source } } })
  }

  return (
    <div className="onb" dir="rtl">
      {/* شعار ثابت */}
      <div className="onb__brand">
        <div className="onb__brand-t">
          <b>INDUSTMAP</b>
          <span>IndustChat</span>
        </div>
        <img src={brandIcon} alt="" />
      </div>

      {/* مؤشر الخطوات (يختفي بشاشة الترحيب) */}
      {step > 0 && (
        <div className="onb__dots" aria-hidden="true">
          {[1, 2].map((n) => (
            <span key={n} className={n === step ? 'is-on' : n < step ? 'is-done' : ''} />
          ))}
        </div>
      )}

      <main className="onb__main">
        {/* ===== 0) ترحيب ===== */}
        {step === 0 && (
          <section className="onb__step onb__welcome">
            <div className="onb__hero-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z" />
                <path d="M7.5 13.2 10 10.5l2.2 2 3.8-4.4" />
                <path d="M14 8h2.2v2.2" />
              </svg>
              <SparkleIcon size={15} className="onb__hero-sparkle" />
            </div>

            <h1>
              مرحباً بك في IndustChat، مساعدك الذكي
              <br />
              لتحليل أعمالك الصناعية
            </h1>
            <p className="onb__lead">
              يحلل بيانات المبيعات، المخزون، الموردين، والطلبات — ويقدّم رؤى واضحة تساعدك على اتخاذ قرارات
              مبنية على البيانات.
            </p>

            <div className="onb__cta">
              <button type="button" className="onb__btn onb__btn--primary" onClick={() => go(1)}>
                بدء المحادثة
              </button>
              <button type="button" className="onb__btn" onClick={() => navigate('/features')}>
                استكشاف المزايا
              </button>
            </div>

            <div className="onb__trust">
              <span>تحليلات تعتمد على بيانات أعمالك</span>
              <span>نتائج مبنية على البيانات المتاحة</span>
              <span>وصول آمن وفق صلاحيات المستخدم</span>
            </div>
          </section>
        )}

        {/* ===== 1) طبيعة الحساب ===== */}
        {step === 1 && (
          <section className="onb__step">
            <h2>{name ? `تشرفنا ${name} — حدد طبيعة حسابك` : 'حدد طبيعة حسابك'}</h2>
            <p className="onb__sub">
              بيساعدنا ذلك على تخصيص التحليلات والاقتراحات بما يتوافق مع طبيعة أعمالك.
            </p>

            <div className="onb__roles">
              {ROLES.map((r) => (
                <button
                  type="button"
                  key={r.id}
                  className={`onb__role ${role === r.id ? 'is-on' : ''}`}
                  onClick={() => setRole(r.id)}
                >
                  <span className="onb__role-ic">
                    <r.Icon />
                  </span>
                  <b>{r.label}</b>
                  <small>{r.desc}</small>
                  <span className="onb__role-pick">{role === r.id ? 'محدد' : 'اختيار'}</span>
                </button>
              ))}
            </div>

            <div className="onb__nav">
              <button type="button" className="onb__link" onClick={() => go(0)}>
                رجوع
              </button>
              <button type="button" className="onb__btn onb__btn--primary" onClick={() => go(2)}>
                التالي
              </button>
            </div>
          </section>
        )}

        {/* ===== 2) التخصيص ===== */}
        {step === 2 && (
          <section className="onb__step onb__wide">
            <h2>لنخصص IndustChat بما يناسب احتياجاتك</h2>
            <p className="onb__sub">ساعدنا في إعداد تجربة تناسب طبيعة أعمالك وأولوياتك.</p>

            <div className="onb__field">
              <span className="onb__label">حدد القطاع الصناعي</span>
              <div className="onb__chips">
                {SECTORS.map((s) => (
                  <button
                    type="button"
                    key={s}
                    className={`onb__chip ${sector === s ? 'is-on' : ''}`}
                    onClick={() => setSector(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="onb__field">
              <span className="onb__label">اختر المجالات التي ترغب أن يركز عليها IndustChat</span>
              <div className="onb__checks">
                {FOCUS.map((f) => (
                  <button
                    type="button"
                    key={f.id}
                    className={`onb__check ${focus.includes(f.id) ? 'is-on' : ''}`}
                    onClick={() => toggleFocus(f.id)}
                  >
                    <span className="onb__box">{focus.includes(f.id) && <CheckIcon size={12} />}</span>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="onb__field">
              <span className="onb__label">حدد مصادر البيانات التي سيعتمد عليها IndustChat في التحليل</span>
              <div className="onb__sources">
                {SOURCES.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className={`onb__source ${source === s.id ? 'is-on' : ''}`}
                    onClick={() => setSource(s.id)}
                  >
                    <b>{s.label}</b>
                    <small>{s.desc}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="onb__nav">
              <button type="button" className="onb__link" onClick={() => go(1)}>
                رجوع
              </button>
              <button type="button" className="onb__btn onb__btn--primary" onClick={finish}>
                بدء استخدام IndustChat
                <ArrowLeftIcon size={16} />
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default Onboarding
