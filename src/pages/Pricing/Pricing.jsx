import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import { CheckIcon, SparkleIcon } from '../../components/Icons/Icons'
import './Pricing.css'
import { selectToken, selectUser } from '../../store/selectors/authSelector'

/**
 * صفحة اشتراكات المنصة (عضوية المصنع/التاجر) — مختلفة عن باقات IndustChat.
 * ⚠️ Demo: الأرقام من النموذج المالي. بالإطلاق: GET /api/platform/plans.
 */

const ENTERPRISE_EMAIL = 'info@teknovex.io'

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'ابدأ حضورك بالسوق الصناعي',
    price: 0,
    prefix: '$',
    suffix: '',
    period: 'مجاناً للأبد',
    cta: 'ابدأ مجاناً',
    glyph: 'seed',
    features: [
      'إدراج حتى 10 منتجات',
      'ملف شركة أساسي بدون توثيق',
      'استقبال استفسارات محدودة',
      'ظهور عادي بنتائج البحث (آخر الأولويات)',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'ظهور أوسع وأدوات احترافية',
    price: 1200,
    salePrice: 749,
    discount: 37.6,
    prefix: '$',
    suffix: '/سنة',
    period: 'سنوياً',
    cta: 'اشترك بـ Pro',
    glyph: 'rocket',
    features: [
      'إدراج حتى 100 منتج',
      'شارة «بائع نشط»',
      'ترتيب أعلى بنتائج البحث',
      'حتى 20 عرض سعر RFQ شهرياً',
      'تواصل مباشر: شات ومكالمات',
      'تقارير أداء أساسية',
      'رصيد إعلاني شهري بسيط',
    ],
  },
  {
    id: 'verified',
    name: 'Verified',
    tagline: 'موثّق + أعلى ظهور وثقة',
    price: 3500,
    salePrice: 2274,
    discount: 35.0,
    prefix: '$',
    suffix: '/سنة',
    period: 'سنوياً',
    badge: 'الأكثر ثقة',
    featured: true,
    cta: 'اشترك بـ Verified',
    glyph: 'shield',
    features: [
      'كل ميزات Pro',
      'منتجات غير محدودة',
      'شارة «مصنع موثّق» بعد تدقيق طرف ثالث',
      'حتى 60 عرض سعر RFQ شهرياً',
      'واجهة متجر مخصّصة بتصميم احترافي',
      'تحليلات متقدمة لسلوك المشتري',
      'مدير حساب مخصّص',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'حلول مخصّصة للمؤسسات',
    price: 6000,
    salePrice: 3899,
    discount: 35.0,
    prefix: 'من $',
    suffix: '',
    period: 'باقة مخصّصة',
    cta: 'خصّص باقتك',
    isEnterprise: true,
    glyph: 'crown',
    features: [
      'كل ميزات Verified',
      'ربط API مع أنظمة ERP والمخزون',
      'عقود وتسعير جماعي Bulk pricing',
      'إدارة فريق متعدد المستخدمين',
      'تقارير مخصّصة ودعم SLA مضمون',
      'تكامل AI مع نظام المصنع',
      'تسعير مخصّص حسب احتياج المنشأة',
    ],
  },
]

const COMPARE_ROWS = [
  { label: 'إدراج المنتجات', values: ['حتى 10', 'حتى 100', 'غير محدود', 'غير محدود'] },
  { label: 'ملف الشركة والشارة', values: ['أساسي بدون توثيق', 'بائع نشط', 'مصنع موثّق', 'موثّق + فريق'] },
  { label: 'ترتيب نتائج البحث', values: ['عادي (آخر الأولويات)', 'أعلى', 'أعلى', 'مخصّص'] },
  { label: 'عروض سعر RFQ شهرياً', values: ['استفسارات محدودة', 'حتى 20', 'حتى 60', 'حسب العقد'] },
  { label: 'أدوات التواصل المباشر', values: [false, 'شات ومكالمات', 'شات ومكالمات', 'فريق متعدد المستخدمين'] },
  { label: 'تحليلات الأداء', values: [false, 'أساسية', 'متقدمة لسلوك المشتري', 'تقارير مخصّصة'] },
  { label: 'رصيد إعلاني شهري', values: [false, 'رصيد بسيط', 'ضمن ميزات Pro', 'ضمن الباقة'] },
  { label: 'واجهة المتجر', values: ['قالب افتراضي', 'قالب افتراضي', 'متجر مخصّص', 'متجر مخصّص'] },
  { label: 'ميزات AI للمنصة', values: ['تجربة محدودة', 'وصف منتجات + ترجمة + SEO', 'تحليل RFQ + مطابقة ذكية', 'تكامل AI مع المصنع'] },
  { label: 'تدقيق طرف ثالث', values: [false, false, 'مصنع موثّق', 'حسب العقد'] },
  { label: 'تكامل API مع ERP والمخزون', values: [false, false, false, true] },
  { label: 'عقود وتسعير جماعي', values: [false, false, false, true] },
  { label: 'إدارة مستخدمين متعددين', values: [false, false, false, true] },
  { label: 'مدير حساب / دعم SLA', values: [false, false, 'مدير حساب مخصّص', 'SLA مضمون'] },
]

const ENTERPRISE_BASE_PRICE = 3899
const ENTERPRISE_OPTIONS = [
  { id: 'verification', label: 'تدقيق طرف ثالث وشارة مصنع موثّق', note: 'من جدول: تدقيق طرف ثالث', price: 300 },
  { id: 'rfq', label: 'سعة RFQ مخصّصة حسب حجم فريق المبيعات', note: 'من جدول: عروض سعر RFQ شهرياً', price: 600 },
  { id: 'storefront', label: 'واجهة متجر مخصّصة للمنشأة', note: 'من جدول: واجهة المتجر', price: 450 },
  { id: 'analytics', label: 'تحليلات متقدمة لسلوك المشترين', note: 'من جدول: تحليلات الأداء', price: 350 },
  { id: 'ai', label: 'تكامل AI مع نظام المصنع', note: 'من جدول: ميزات AI للمنصة', price: 750 },
  { id: 'api', label: 'تكامل API مع ERP والمخزون', note: 'من جدول: تكامل API مع ERP والمخزون', price: 900 },
  { id: 'bulk', label: 'عقود وتسعير جماعي للمشتريات', note: 'من جدول: عقود وتسعير جماعي', price: 500 },
  { id: 'users', label: 'إدارة مستخدمين وصلاحيات متعددة', note: 'من جدول: إدارة مستخدمين متعددين', price: 400 },
  { id: 'sla', label: 'مدير حساب ودعم SLA مخصّص', note: 'من جدول: مدير حساب / دعم SLA', price: 650 },
]

const FAQ = [
  {
    q: 'شو الفرق بين اشتراك المنصة واشتراك IndustChat؟',
    a: 'اشتراك المنصة هو عضويتك كمصنع أو تاجر بالسوق (ظهور، منتجات، توثيق). أما IndustChat فهو باقة المساعد الذكي لتحليل أعمالك — منفصلة تماماً وإلها باقاتها الخاصة.',
  },
  {
    q: 'كيف بتشتغل شارة "موثّق"؟',
    a: 'بعد الاشتراك بـ Verified بيصير تدقيق طرف ثالث للمصنع ومستنداته. بعد الموافقة بتظهر شارة «مصنع موثّق» على الملف لتزيد ثقة المشترين فيك.',
  },
  {
    q: 'فيني أغيّر باقتي لاحقاً؟',
    a: 'أكيد. بتقدر ترقّي باقتك بأي وقت وبينحسب الفرق بالتناسب. والتخفيض بيصير بنهاية الدورة الحالية.',
  },
  {
    q: 'الأسعار سنوية ولا شهرية؟',
    a: 'باقات المنصة سنوية — لأنها عضوية طويلة الأمد بالسوق. IndustChat هو يلي إله باقات شهرية.',
  },
  {
    q: 'شو بيشمل الدعم المخصّص بـ Enterprise؟',
    a: 'تكامل API مع ERP والمخزون، عقود وتسعير جماعي، فريق متعدد المستخدمين، تقارير مخصّصة ودعم SLA مضمون. التسعير يبدأ من $6,000 ويتحدد حسب احتياج منشأتك.',
  },
]

/* أيقونات الباقات */
const Glyphs = {
  seed: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21V11" />
      <path d="M12 11C12 8 9.5 6 6 6c0 3.5 2.5 5 6 5z" />
      <path d="M12 13c0-2.5 2-4.5 5-4.5 0 3-2 4.5-5 4.5z" />
    </svg>
  ),
  rocket: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z" />
      <path d="M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
    </svg>
  ),
  shield: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  crown: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8l4 3.5L12 5l5 6.5L21 8l-2 10H5L3 8z" />
      <path d="M7.5 14.5h9" />
    </svg>
  ),
}

const CheckCell = () => (
  <span className="pricing-tick pricing-tick--yes">
    <CheckIcon size={15} />
  </span>
)
const DashCell = () => <span className="pricing-tick pricing-tick--no">—</span>

/* عدّاد رقمي بيتحرك من 0 للقيمة لما يبيّن عالشاشة */
const CountUp = ({ to, prefix = '', suffix = '' }) => {
  const [val, setVal] = useState(0)
  const ref = useRef(null)
  const done = useRef(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || done.current) return
        done.current = true
        if (to === 0) {
          setVal(0)
          return
        }
        const dur = 1100
        const start = performance.now()
        const tick = (now) => {
          const p = Math.min((now - start) / dur, 1)
          const eased = 1 - Math.pow(1 - p, 3) // easeOutCubic
          setVal(Math.round(to * eased))
          if (p < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      },
      { threshold: 0.5 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [to])
  return (
    <span ref={ref}>
      {prefix}
      {val.toLocaleString('en-US')}
      {suffix}
    </span>
  )
}

/* hook: scroll reveal — الأمان أولاً: المحتوى ظاهر افتراضياً، ومنسلّح الإخفاء
   عبر كلاس `reveal-on` بس إذا JS شغّال. هيك مستحيل تطلع الصفحة فاضية لو صار أي خلل. */
const useReveal = () => {
  const ref = useRef(null)

  useLayoutEffect(() => {
    ref.current?.classList.add('reveal-on') // تسليح الإخفاء قبل أول رسم
  }, [])

  useEffect(() => {
    const root = ref.current
    if (!root) return
    const els = root.querySelectorAll('.reveal')
    if (!els.length) return

    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-visible'))
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.12 }
    )
    els.forEach((el) => io.observe(el))

    // شبكة أمان: أي عنصر ما ظهر خلال ثانية، منظهّره على أي حال
    const safety = setTimeout(() => els.forEach((el) => el.classList.add('is-visible')), 1000)

    return () => {
      io.disconnect()
      clearTimeout(safety)
    }
  }, [])

  return ref
}

/* ميلان 3D بسيط يتبع الماوس */
const useTilt = () => {
  const onMove = (e) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${(x * 6).toFixed(2)}deg`)
  }
  const onLeave = (e) => {
    e.currentTarget.style.setProperty('--rx', '0deg')
    e.currentTarget.style.setProperty('--ry', '0deg')
  }
  return { onMouseMove: onMove, onMouseLeave: onLeave }
}

const Pricing = () => {
  const user = useSelector(selectUser)
  const token = useSelector(selectToken)
  const isAuthenticated = Boolean(user || token)
  const navigate = useNavigate()
  const [openFaq, setOpenFaq] = useState(0)
  const [enterpriseOpen, setEnterpriseOpen] = useState(false)
  const [enterpriseSelections, setEnterpriseSelections] = useState([])
  const [enterpriseDetails, setEnterpriseDetails] = useState({ company: '', name: '', email: '', phone: '' })
  const [enterpriseError, setEnterpriseError] = useState('')
  const [enterpriseRequestRef, setEnterpriseRequestRef] = useState('')
  const rootRef = useReveal()
  const tilt = useTilt()

  const selectedEnterpriseOptions = ENTERPRISE_OPTIONS.filter((option) => enterpriseSelections.includes(option.id))
  const enterpriseEstimate = ENTERPRISE_BASE_PRICE + selectedEnterpriseOptions.reduce((sum, option) => sum + option.price, 0)

  const contactEnterprise = (includeSelections = false) => {
    const selectedText = selectedEnterpriseOptions.length
      ? selectedEnterpriseOptions.map((option) => `- ${option.label} (+$${option.price.toLocaleString('en-US')})`).join('\n')
      : '- الباقة الأساسية فقط'
    const subject = encodeURIComponent('طلب باقة Enterprise — Industmap')
    const body = encodeURIComponent(
      `مرحباً فريق Industmap،\n\nمهتم بباقة Enterprise. تفاصيل نشاطي:\n\n- اسم الشركة: \n- نوع النشاط: \n- حجم الأعمال التقريبي: \n\n${includeSelections ? `الخيارات التي اخترتها:\n${selectedText}\n\nالسعر التقديري السنوي: $${enterpriseEstimate.toLocaleString('en-US')}\n` : ''}\n- المتطلبات الخاصة: \n\nشكراً.`
    )
    window.location.href = `mailto:${ENTERPRISE_EMAIL}?subject=${subject}&body=${body}`
  }

  const choose = (plan) => {
    if (plan.isEnterprise) {
      setEnterpriseError('')
      setEnterpriseRequestRef('')
      return setEnterpriseOpen(true)
    }
    const checkoutPath = `/account/checkout?type=platform&plan=${plan.id}`
    navigate(isAuthenticated ? checkoutPath : `/auth?mode=login&redirect=${encodeURIComponent(checkoutPath)}`)
  }

  const toggleEnterpriseOption = (id) => {
    setEnterpriseSelections((current) => current.includes(id) ? current.filter((optionId) => optionId !== id) : [...current, id])
  }

  const submitEnterpriseRequest = () => {
    const { company, name, email } = enterpriseDetails
    if (!company.trim() || !name.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setEnterpriseError('أدخل اسم المنشأة واسم المسؤول وبريداً إلكترونياً صحيحاً لإرسال الطلب.')
      return
    }

    const reference = `ENT-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
    const request = {
      reference,
      createdAt: new Date().toISOString(),
      details: enterpriseDetails,
      options: selectedEnterpriseOptions.map(({ id, label, price }) => ({ id, label, price })),
      annualEstimate: enterpriseEstimate,
    }
    const stored = JSON.parse(window.localStorage.getItem('industmap-enterprise-requests') || '[]')
    window.localStorage.setItem('industmap-enterprise-requests', JSON.stringify([...stored, request]))
    setEnterpriseError('')
    setEnterpriseRequestRef(reference)
  }

  return (
    <div className="pricing" dir="rtl" ref={rootRef}>
      <SiteHeader />

      {/* ===== الهيرو ===== */}
      <section className="pricing__hero">
        <span className="pricing__aurora" aria-hidden="true" />
        <span className="pricing__grid-bg" aria-hidden="true" />

        <div className="pricing__hero-inner">
          <span className="pricing__pill">
            <SparkleIcon size={13} /> باقات عضوية المنصة
          </span>
          <h1>
            كبّر حضورك
            <br />
            <span>بالسوق الصناعي</span>
          </h1>
          <p>
            من الحضور المجاني لحلول المؤسسات المخصّصة — كل ما ارتقيت بباقتك، زاد ظهورك وثقة المشترين فيك.
          </p>
        </div>
      </section>

      {/* ===== البطاقات ===== */}
      <section className="pricing__grid">
        {PLANS.map((plan, i) => {
          const Glyph = Glyphs[plan.glyph]
          return (
            <article
              key={plan.id}
              className={`pricing-card pricing-card--${plan.id} reveal ${plan.featured ? 'is-featured' : ''} ${
                plan.isEnterprise ? 'is-enterprise' : ''
              }`}
              style={{ '--d': `${i * 0.09}s` }}
              {...tilt}
            >
              {plan.badge && <span className="pricing-card__badge">{plan.badge}</span>}

              <div className="pricing-card__head">
                <div className="pricing-card__icon">
                  <Glyph />
                </div>
                <div>
                  <h3 className="pricing-card__name">{plan.name}</h3>
                  <p className="pricing-card__tagline">{plan.tagline}</p>
                </div>
              </div>

              <div className="pricing-card__price">
                {plan.discount && (
                  <div className="pricing-card__offer">
                    <span className="pricing-card__discount">خصم {plan.discount}%</span>
                    <del>${plan.price.toLocaleString('en-US')}</del>
                  </div>
                )}
                <span className="pricing-card__amount">
                  <CountUp to={plan.salePrice ?? plan.price} prefix={plan.prefix} suffix={plan.suffix} />
                </span>
                <span className="pricing-card__period">{plan.period}</span>
                {plan.price > 0 && <span className="pricing-card__inclusive">السعر شامل الضرائب ورسوم الخدمة</span>}
              </div>

              <button type="button" className="pricing-card__cta" onClick={() => choose(plan)}>
                {plan.cta}
              </button>

              <span className="pricing-card__divider" aria-hidden="true" />

              <ul className="pricing-card__features">
                {plan.features.map((f, fi) => (
                  <li key={f} style={{ '--fd': `${fi * 0.04}s` }}>
                    <CheckIcon size={14} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </section>

      {/* ===== جدول المقارنة ===== */}
      <section className="pricing__compare">
        <h2 className="reveal">مقارنة تفصيلية</h2>
        <div className="pricing__table-wrap reveal" style={{ '--d': '0.1s' }}>
          <table className="pricing__table">
            <thead>
              <tr>
                <th>الميزة</th>
                {PLANS.map((p) => (
                  <th key={p.id} className={p.featured ? 'is-featured' : ''}>
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => (
                <tr key={row.label}>
                  <td className="pricing__row-label">{row.label}</td>
                  {row.values.map((v, i) => (
                    <td key={i} className={PLANS[i].featured ? 'is-featured' : ''}>
                      {v === true ? <CheckCell /> : v === false ? <DashCell /> : v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ===== الأسئلة الشائعة ===== */}
      <section className="pricing__faq">
        <h2 className="reveal">أسئلة شائعة</h2>
        <div className="pricing__faq-list">
          {FAQ.map((item, i) => (
            <div
              key={item.q}
              className={`pricing-faq reveal is-visible ${openFaq === i ? 'is-open' : ''}`}
              style={{ '--d': `${i * 0.05}s` }}
            >
              <button
                type="button"
                className="pricing-faq__q"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <span>{item.q}</span>
                <i className="pricing-faq__chevron" />
              </button>
              <div className="pricing-faq__a">
                <p>{item.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== دعوة أخيرة ===== */}
      <section className="pricing__final reveal">
        <span className="pricing__final-glow" aria-hidden="true" />
        <div className="pricing__final-inner">
          <h2>مش متأكد أي باقة تناسبك؟</h2>
          <p>فريقنا جاهز يساعدك تختار الأنسب لحجم أعمالك.</p>
          <button type="button" className="pricing__final-btn" onClick={contactEnterprise}>
            تواصل مع فريق المبيعات
          </button>
        </div>
      </section>

      {enterpriseOpen && (
        <div className="enterprise-config" role="dialog" aria-modal="true" aria-labelledby="enterprise-config-title" onMouseDown={() => setEnterpriseOpen(false)}>
          <div className="enterprise-config__panel" onMouseDown={(event) => event.stopPropagation()}>
            <button type="button" className="enterprise-config__close" aria-label="إغلاق" onClick={() => setEnterpriseOpen(false)}>×</button>
            <div className="enterprise-config__head">
              <span>Enterprise · باقة حسب احتياجك</span>
              <h2 id="enterprise-config-title">اختر الميزات التي تحتاجها</h2>
              <p>ابدأ بالباقة الأساسية، وأضف فقط ما يناسب تشغيل منشأتك. السعر الظاهر تقديري سنوي قبل اعتماد فريق المبيعات.</p>
            </div>

            <div className="enterprise-config__body">
              <div className="enterprise-config__options">
                {ENTERPRISE_OPTIONS.map((option) => {
                  const isSelected = enterpriseSelections.includes(option.id)
                  return (
                    <label key={option.id} className={`enterprise-option ${isSelected ? 'is-selected' : ''}`}>
                      <input type="checkbox" checked={isSelected} onChange={() => toggleEnterpriseOption(option.id)} />
                      <span className="enterprise-option__check"><CheckIcon size={14} /></span>
                      <span className="enterprise-option__copy">
                        <strong>{option.label}</strong>
                        <small>{option.note}</small>
                      </span>
                      <b>+${option.price.toLocaleString('en-US')}</b>
                    </label>
                  )
                })}
              </div>

              <aside className="enterprise-config__summary">
                {enterpriseRequestRef ? (
                  <div className="enterprise-config__success">
                    <span>✓</span>
                    <h3>تم إرسال طلبك</h3>
                    <p>رقم الطلب: <b>{enterpriseRequestRef}</b></p>
                    <small>سنراجع اختياراتك وسنتواصل معك على البريد المدخل لتأكيد السعر النهائي.</small>
                    <button type="button" onClick={() => setEnterpriseOpen(false)}>إغلاق</button>
                  </div>
                ) : (
                  <>
                    <span>تقديرك السنوي</span>
                    <strong key={enterpriseEstimate} className="enterprise-config__estimate"><i>$</i>{enterpriseEstimate.toLocaleString('en-US')}</strong>
                    <small>يشمل الباقة الأساسية من $3,899</small>
                    <div className="enterprise-config__count">{selectedEnterpriseOptions.length} ميزات إضافية محددة</div>
                    <div className="enterprise-config__fields">
                      <input placeholder="اسم المنشأة *" value={enterpriseDetails.company} onChange={(e) => setEnterpriseDetails((current) => ({ ...current, company: e.target.value }))} />
                      <input placeholder="اسم المسؤول *" value={enterpriseDetails.name} onChange={(e) => setEnterpriseDetails((current) => ({ ...current, name: e.target.value }))} />
                      <input type="email" placeholder="البريد الإلكتروني *" dir="ltr" value={enterpriseDetails.email} onChange={(e) => setEnterpriseDetails((current) => ({ ...current, email: e.target.value }))} />
                      <input type="tel" placeholder="رقم الهاتف (اختياري)" dir="ltr" value={enterpriseDetails.phone} onChange={(e) => setEnterpriseDetails((current) => ({ ...current, phone: e.target.value }))} />
                    </div>
                    {enterpriseError && <span className="enterprise-config__error">{enterpriseError}</span>}
                    <button type="button" onClick={submitEnterpriseRequest}>إرسال طلب التسعير</button>
                    <p>السعر النهائي يتأكد بعد مراجعة عدد المستخدمين ومتطلبات الربط والتشغيل.</p>
                  </>
                )}
              </aside>
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  )
}

export default Pricing
