import { useNavigate } from 'react-router-dom'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import { SparkleIcon, CheckIcon } from '../../components/Icons/Icons'
import './Features.css'

/** صفحة مزايا IndustChat — بتوصلها من زر "استكشاف المزايا" بالأونبوردنغ. */

/* ===== أيقونات المزايا ===== */

const I = {
  chat: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z" />
      <path d="M8.5 11.5h7M8.5 8.5h4" />
    </svg>
  ),
  chart: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v17h18" />
      <path d="M7 15l3.5-4 3 2.5L20 7" />
    </svg>
  ),
  mic: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="2.5" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
      <path d="M12 17.5V21" />
    </svg>
  ),
  camera: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8a2 2 0 0 1 2-2h2.5l1.2-2h6.6L16.5 6H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <circle cx="12" cy="13" r="3.6" />
    </svg>
  ),
  file: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h4" />
    </svg>
  ),
  shield: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
}

const FEATURES = [
  {
    Icon: I.chat,
    title: 'محادثة تفهم لغة الصناعة',
    desc: 'اسأل بالعربي عن مبيعاتك أو مخزونك أو مورّديك، ومنجاوبك بلغة واضحة مع الأرقام والمصدر.',
  },
  {
    Icon: I.chart,
    title: 'تقارير تحليلية تفاعلية',
    desc: 'مؤشرات أداء ورسوم بيانية وجداول — مع توصيات عملية تقدر تنفّذها فوراً، مو مجرد أرقام.',
  },
  {
    Icon: I.mic,
    title: 'محادثة صوتية',
    desc: 'احكي مع المساعد وأنت بالمصنع أو بالطريق، وبيرد عليك صوتياً بدون ما تلمس الشاشة.',
  },
  {
    Icon: I.camera,
    title: 'Live Camera وتحليل الصور',
    desc: 'صوّر منتج أو خط إنتاج أو مستند، ومنحلّله ومنعطيك الملاحظات والمقاسات والمواصفات.',
    plan: 'Pro',
  },
  {
    Icon: I.file,
    title: 'تحليل ملفاتك',
    desc: 'ارفع Excel أو CSV أو PDF ومنستخرج منه الجداول والأرقام ومنحوّلها لرؤى جاهزة.',
  },
  {
    Icon: I.shield,
    title: 'وصول آمن وفق الصلاحيات',
    desc: 'كل مستخدم بيشوف بياناته فقط، والتحليلات محصورة بصلاحياته على المنصة.',
  },
]

const STEPS = [
  { n: '1', t: 'اسأل بلغتك', d: 'اكتب أو احكي سؤالك عن أعمالك بدون أي صيغة خاصة.' },
  { n: '2', t: 'منقرأ بياناتك', d: 'منجيب الأرقام من بياناتك على المنصة أو من ملفاتك.' },
  { n: '3', t: 'خُد قرارك', d: 'منعطيك تحليل وتوصيات واضحة تقدر تنفّذها فوراً.' },
]

const EXAMPLES = [
  'شو أكتر منتج باعنا هالشهر؟',
  'قارنلي عروض الموردين لمادة الحديد',
  'في نقص متوقع بالمخزون؟',
  'حلّل أداء المصنع خلال آخر 6 شهور',
  'ليش تكلفة الوحدة زادت؟',
  'جهّزلي تقرير تنفيذي لهالشهر',
]

const Features = () => {
  const navigate = useNavigate()

  return (
    <div className="feat" dir="rtl">
      <SiteHeader />

      {/* ===== الهيرو ===== */}
      <section className="feat__hero">
        <span className="feat__pill">
          <SparkleIcon size={13} /> IndustChat
        </span>
        <h1>
          مساعدك الذكي
          <br />
          <span>لتحليل أعمالك الصناعية</span>
        </h1>
        <p>
          مو مجرد شات — مساعد بيقرأ بيانات مصنعك أو تجارتك، وبيحوّلها لأجوبة وقرارات. هي كل يلي بيقدر
          يعملّك ياه.
        </p>
        <div className="feat__cta">
          <button type="button" className="feat__btn feat__btn--primary" onClick={() => navigate('/onboarding')}>
            جرّبه الآن
          </button>
          <button type="button" className="feat__btn" onClick={() => navigate('/account/subscription')}>
            شوف الباقات
          </button>
        </div>
      </section>

      {/* ===== المزايا ===== */}
      <section className="feat__section">
        <h2 className="feat__h2">شو بيقدر يعمل؟</h2>
        <div className="feat__grid">
          {FEATURES.map((f) => (
            <article className="feat__card" key={f.title}>
              <span className="feat__card-ic">
                <f.Icon />
              </span>
              {f.plan && <span className="feat__card-plan">{f.plan}+</span>}
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ===== كيف بيشتغل ===== */}
      <section className="feat__section feat__section--alt">
        <h2 className="feat__h2">كيف بيشتغل؟</h2>
        <div className="feat__steps">
          {STEPS.map((s) => (
            <div className="feat__step" key={s.n}>
              <span className="feat__step-n">{s.n}</span>
              <b>{s.t}</b>
              <p>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== أمثلة أسئلة ===== */}
      <section className="feat__section">
        <h2 className="feat__h2">جرّب تسأله هيك</h2>
        <p className="feat__lead">أمثلة حقيقية على أسئلة بيجاوب عليها بالأرقام</p>
        <div className="feat__examples">
          {EXAMPLES.map((e) => (
            <button type="button" key={e} className="feat__ex" onClick={() => navigate('/onboarding')}>
              <CheckIcon size={14} />
              {e}
            </button>
          ))}
        </div>
      </section>

      {/* ===== دعوة أخيرة ===== */}
      <section className="feat__final">
        <h2>جاهز تجرّب؟</h2>
        <p>ابدأ مجاناً — بدون بطاقة، وبدقيقتين بتكون شايف أول تحليل لأعمالك.</p>
        <button type="button" className="feat__btn feat__btn--gold" onClick={() => navigate('/onboarding')}>
          ابدأ الآن مجاناً
        </button>
      </section>

      <SiteFooter />
    </div>
  )
}

export default Features
