import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import SubBackground3D from '../../components/SubBackground3D/SubBackground3D'
import { PHONE_COUNTRIES, formatNationalPhone } from '../../utils/phoneCountries'
import { showAppLoader } from '../../utils/appLoader'
import shamCashLogo from '../../assets/logo/sham-cash.jpg'
import paymeraLogo from '../../assets/logo/paymera-logo.jpg'
import industPayLogo from '../../assets/logo/industPay.png'
import stripeLogo from '../../assets/logo/stripe-logo.jpeg'
import shamCashQR from '../../assets/payment-photos/sham-cash.jpeg'
import '../Checkout/Checkout.css'
import './RFQCheckout.css'

const BankIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10l9-6 9 6" /><path d="M5 10v9M19 10v9M9 10v9M15 10v9" /><path d="M3 20h18" />
  </svg>
)
const CashIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M6 9v.01M18 15v.01" />
  </svg>
)
const ShamCashIcon = () => <img src={shamCashLogo} alt="شام كاش" className="checkout-brand-logo" />
const IndustPayIcon = () => <img src={industPayLogo} alt="IndustPay" className="checkout-brand-logo checkout-brand-logo--industpay" />
const PaymeraIcon = () => <img src={paymeraLogo} alt="Paymera" className="checkout-brand-logo checkout-brand-logo--paymera" />
const CardIcon = () => <img src={stripeLogo} alt="Stripe" className="checkout-brand-logo checkout-brand-logo--stripe" />
const ShieldIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" />
  </svg>
)
const BackArrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 6l6 6-6 6" />
  </svg>
)
const CheckDotIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><path d="m8 12.5 2.5 2.5L16 9.5" />
  </svg>
)

const SHIPPING = { 'سوريا': 25, 'السعودية': 60, 'مصر': 45, 'الإمارات': 55, 'الأردن': 30, 'لبنان': 28, 'العراق': 35 }
const guessCountry = (destination = '') => Object.keys(SHIPPING).find((c) => destination.includes(c)) || 'السعودية'
const SHAM_ACCOUNT = '0991 234 567'
const BANK_DETAILS = [
  { label: 'اسم المستفيد', value: 'شركة إندست ماب للتجارة' },
  { label: 'رقم الحساب (IBAN)', value: 'SY00 0000 0000 0000 0000 00' },
]
const SHAM_DETAILS = [{ label: 'اسم المستفيد', value: 'إندست ماب' }]

const METHODS = [
  { id: 'cod', label: 'الدفع عند الاستلام', hint: 'ادفع نقداً لحظة استلام الشحنة', Icon: CashIcon },
  { id: 'bank', label: 'تحويل بنكي', hint: 'حوالة على حساب الشركة', Icon: BankIcon },
  { id: 'sham', label: 'شام كاش', hint: 'تحويل فوري عبر المحفظة', Icon: ShamCashIcon },
  { id: 'paymera', label: 'Paymera', hint: 'بطاقة بنكية سورية — دفع فوري داخل سوريا', Icon: PaymeraIcon, badge: 'قريباً', disabled: true },
  { id: 'industpay', label: 'IndustPay', hint: 'ادفع مباشرة من رصيد محفظتك بالمنصة', Icon: IndustPayIcon, badge: 'قريباً', disabled: true },
  { id: 'card', label: 'بطاقة ائتمانية', hint: 'دفع آمن عبر Stripe', Icon: CardIcon, badge: 'قريباً', disabled: true },
]

function RFQCheckout() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [step, setStep] = useState(1)
  const [billTo, setBillTo] = useState({ fullName: 'مستخدم Industmap', email: '', phone: '', country: guessCountry(state?.destination), city: '', company: '', address: state?.destination || '' })
  const [method, setMethod] = useState('cod')
  const [receipt, setReceipt] = useState(null)
  const [copied, setCopied] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [finalizing, setFinalizing] = useState(false)
  const [finalStep, setFinalStep] = useState(0)
  const timers = useRef([])

  const [phoneCountryOpen, setPhoneCountryOpen] = useState(false)
  const [phoneCountrySearch, setPhoneCountrySearch] = useState('')
  const phoneCountryRef = useRef(null)
  const [phoneCountryName, setPhoneCountryName] = useState(() => PHONE_COUNTRIES.find((c) => c.name === guessCountry(state?.destination))?.name || 'سوريا')
  const [billingCountryOpen, setBillingCountryOpen] = useState(false)
  const [billingCountrySearch, setBillingCountrySearch] = useState('')
  const billingCountryRef = useRef(null)

  const setBillField = (key, value) => setBillTo((old) => ({ ...old, [key]: value }))
  const phoneCountry = PHONE_COUNTRIES.find((c) => c.name === phoneCountryName) ?? PHONE_COUNTRIES[0]
  const billingCountry = PHONE_COUNTRIES.find((c) => c.name === billTo.country) ?? PHONE_COUNTRIES[0]
  const filteredPhoneCountries = PHONE_COUNTRIES.filter((c) => c.name.includes(phoneCountrySearch.trim()) || c.dial.includes(phoneCountrySearch.trim()))
  const filteredBillingCountries = PHONE_COUNTRIES.filter((c) => c.name.includes(billingCountrySearch.trim()))

  useEffect(() => {
    if (!phoneCountryOpen && !billingCountryOpen) return undefined
    const closeMenus = (event) => {
      if (!phoneCountryRef.current?.contains(event.target)) setPhoneCountryOpen(false)
      if (!billingCountryRef.current?.contains(event.target)) setBillingCountryOpen(false)
    }
    document.addEventListener('mousedown', closeMenus)
    return () => document.removeEventListener('mousedown', closeMenus)
  }, [phoneCountryOpen, billingCountryOpen])

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const productName = state?.name || 'صمامات ضغط صناعية'
  const supplier = state?.supplier || 'تقنيات المعادن'
  const quantity = Number(state?.quantity) || 1
  const unit = state?.unit || 'وحدة'
  const unitPrice = Number(String(state?.unitPrice || '').replace(/[^\d.]/g, '')) || 0
  const orderRef = useMemo(() => `ORD-${Math.floor(10000 + Math.random() * 89999)}`, [])

  const subtotal = unitPrice * quantity
  const shipping = SHIPPING[billTo.country] ?? 40
  const total = subtotal + shipping
  const methodLabel = METHODS.find((m) => m.id === method)?.label
  const step1Valid = billTo.fullName.trim() && billTo.email.trim() && billTo.city.trim() && billTo.address.trim()

  // نفس تأثير الظهور التدريجي (.reveal) تبع صفحة الباقات — بيبلّش عنصر
  // .reveal بـ opacity:0 لحد ما يصير مرئي بالشاشة. بإعادة تشغيله كل ما
  // تتغير الخطوة (لأن العناصر بتترمونت بالـ key={step}) منحصل ترانزيشن
  // واضح بين كل قسم وكل ضغطة "التالي".
  useEffect(() => {
    const els = document.querySelectorAll('.checkout-page .reveal')
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target) } })
    }, { threshold: 0.12 })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [step, finalizing, submitted])

  const copy = (value, key) => { navigator.clipboard?.writeText(value).catch(() => {}); setCopied(key); window.setTimeout(() => setCopied(''), 1500) }
  const goStep = (n) => (e) => { e.preventDefault(); setStep(n); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  // شاشة تحميل قصيرة قبل شاشة "تم استلام الطلب" — نفس شاشة التحميل
  // تبع صفحة الباقات بالضبط (checkout-loader) بس بخطوات خاصة بطلب المنتج.
  const finalize = (e) => {
    e.preventDefault()
    setFinalizing(true)
    setFinalStep(0)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    timers.current.push(window.setTimeout(() => setFinalStep(1), 900))
    timers.current.push(window.setTimeout(() => setFinalStep(2), 1800))
    timers.current.push(window.setTimeout(() => { setFinalizing(false); setSubmitted(true) }, 2700))
  }

  const onFormSubmit = step === 1 ? goStep(2) : step === 2 ? goStep(3) : finalize

  if (finalizing) {
    const steps = method === 'cod' ? ['تأكيد الطلب', 'حجز موعد التسليم', 'تجهيز الملخص'] : ['استلام طلبك', 'حفظ إيصال التحويل', 'تجهيز الملخص']
    return (
      <div className="checkout-page" dir="rtl" style={{ '--ac1': '#124d5c', '--ac2': '#1c93a8' }}>
        <SubBackground3D variant="light" withImage={false} />
        <SiteHeader />
        <main className="checkout-page__main checkout-page__main--center">
          <div className="checkout-loader" role="status" aria-live="polite">
            <div className="checkout-loader__ring">
              <span className="checkout-loader__spin" />
              <span className="checkout-loader__amount">${total.toLocaleString('en-US')}</span>
            </div>
            <h1>لحظة واحدة...</h1>
            <p>عم نكمّل طلبك — لا تسكّر الصفحة.</p>
            <ul className="checkout-loader__steps">
              {steps.map((s, i) => (
                <li key={s} className={i < finalStep ? 'is-done' : i === finalStep ? 'is-active' : ''}>
                  <span className="checkout-loader__tick">{i < finalStep ? '✓' : i === finalStep ? <span className="checkout-loader__dots" /> : ''}</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </main>
        <SiteFooter />
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="checkout-page" dir="rtl" style={{ '--ac1': '#124d5c', '--ac2': '#1c93a8' }}>
        <SubBackground3D variant="light" withImage={false} />
        <SiteHeader />
        <main className="checkout-page__main checkout-page__main--center">
          <div className="checkout-done reveal is-visible">
            <div className="checkout-done__badge"><CheckDotIcon size={40} /></div>
            <h1>{method === 'cod' ? 'تم تأكيد طلبك' : 'تم استلام طلبك'}</h1>
            <p className="checkout-done__lead">
              {method === 'cod'
                ? <>رح يتواصل معك المندوب لتأكيد التسليم، والدفع يكون نقداً عند استلام <strong>{productName}</strong>.</>
                : <>طلبك لمنتج <strong>{productName}</strong> وصلنا. رح يتفعّل الشحن بعد تأكيد الإدارة للتحويل — عادةً خلال ساعات قليلة.</>}
            </p>

            <div className="checkout-receipt">
              <div className="checkout-receipt__head"><span>ملخص الطلب</span><span className="checkout-receipt__ref">{orderRef}</span></div>
              <div className="checkout-receipt__section">
                <span className="checkout-receipt__title">المنتج</span>
                <div className="checkout-receipt__row"><span>المنتج</span><strong>{productName}</strong></div>
                <div className="checkout-receipt__row"><span>المورد</span><strong>{supplier}</strong></div>
                <div className="checkout-receipt__row"><span>الكمية</span><strong>{quantity} {unit}</strong></div>
                <div className="checkout-receipt__row"><span>تاريخ الطلب</span><strong>{new Date().toLocaleDateString('ar-EG')}</strong></div>
              </div>
              <div className="checkout-receipt__section">
                <span className="checkout-receipt__title">طريقة الدفع</span>
                <div className="checkout-receipt__row"><span>الطريقة</span><strong>{methodLabel}</strong></div>
              </div>
              <div className="checkout-receipt__section">
                <span className="checkout-receipt__title">عنوان التسليم</span>
                <div className="checkout-receipt__addr">
                  <strong>{billTo.fullName || '—'}</strong>
                  {billTo.company && <span>{billTo.company}</span>}
                  <span>{billTo.email}</span>
                  {billTo.phone && <span dir="ltr">{phoneCountry.dial} {billTo.phone}</span>}
                  <span>{[billTo.address, billTo.city, billTo.country].filter(Boolean).join('، ')}</span>
                </div>
              </div>
              <div className="checkout-receipt__total"><span>الإجمالي {method === 'cod' ? '(يُدفع عند الاستلام)' : ''}</span><strong>${total.toLocaleString('en-US')}</strong></div>
            </div>

            <div className="checkout-done__actions">
              <button type="button" className="checkout-btn checkout-btn--primary" onClick={() => { showAppLoader(); navigate('/home') }}>الصفحة الرئيسية</button>
              <button type="button" className="checkout-btn checkout-btn--ghost" onClick={() => { showAppLoader(); navigate('/orders', { state: { orderRef, name: productName, supplier, quantity, unit, total, method } }) }}>فتح قسم الطلبات</button>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    )
  }

  return (
    <div className="checkout-page" dir="rtl" style={{ '--ac1': '#124d5c', '--ac2': '#1c93a8' }}>
      <SubBackground3D variant="light" withImage={false} />
      <SiteHeader />
      <main className="checkout-page__main">
        <div className="checkout-page__intro">
          <span className="checkout-page__pill">طلب توريد</span>
          <h1 className="checkout-page__title">خطوة وحدة و<span>يوصلك طلبك</span></h1>
          <div className="checkout-steps">
            <span className={`checkout-steps__item ${step >= 1 ? 'is-done' : ''}`}><b>1</b> الطلب والفوترة</span>
            <span className="checkout-steps__line" />
            <span className={`checkout-steps__item ${step >= 2 ? 'is-done' : ''}`}><b>2</b> طريقة الدفع</span>
            <span className="checkout-steps__line" />
            <span className={`checkout-steps__item ${step >= 3 ? 'is-done' : ''}`}><b>3</b> الدفع</span>
          </div>
        </div>

        <form className="checkout-page__grid" onSubmit={onFormSubmit}>
          <div className="checkout-col reveal" key={`col-${step}`}>
            {/* ============ الخطوة 1: تفاصيل الطلب + عنوان الفوترة ============ */}
            {step === 1 && (
              <>
                <section className="checkout-card">
                  <h2 className="checkout-card__title">تفاصيل الطلب</h2>
                  <div className="rfqk-product">
                    <div><strong>{productName}</strong><small>المورد: {supplier}</small></div>
                    <div className="rfqk-product__qty">{quantity} {unit} × ${unitPrice.toLocaleString('en-US')}</div>
                  </div>
                </section>

                <section className="checkout-card">
                  <h2 className="checkout-card__title"><span className="checkout-card__step">1</span> عنوان الفوترة</h2>
                  <div className="checkout-cardform">
                    <label className="checkout-field checkout-field--full">
                      <span>الاسم الكامل *</span>
                      <input type="text" value={billTo.fullName} onChange={(e) => setBillField('fullName', e.target.value)} placeholder="مثال: أحمد محمد" />
                    </label>
                    <label className="checkout-field">
                      <span>البريد الإلكتروني *</span>
                      <input type="email" dir="ltr" value={billTo.email} onChange={(e) => setBillField('email', e.target.value)} placeholder="name@company.com" />
                    </label>
                    <label className="checkout-field">
                      <span>رقم الهاتف</span>
                      <div className="checkout-phone-field" dir="ltr" ref={phoneCountryRef}>
                        <button
                          type="button"
                          className={`checkout-phone-field__country ${phoneCountryOpen ? 'is-open' : ''}`}
                          aria-expanded={phoneCountryOpen}
                          aria-label="اختيار دولة رقم الهاتف"
                          onClick={() => { setPhoneCountryOpen((isOpen) => !isOpen); setPhoneCountrySearch('') }}
                        >
                          <span className="checkout-phone-field__flag"><img src={phoneCountry.flagSrc} alt="" /></span>
                          <span className="checkout-phone-field__dial">{phoneCountry.dial}</span>
                          <i className="checkout-phone-field__chevron" />
                        </button>
                        {phoneCountryOpen && (
                          <div className="checkout-country-menu" dir="ltr">
                            <div className="checkout-country-menu__search">
                              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
                              <input dir="rtl" autoFocus value={phoneCountrySearch} onChange={(e) => setPhoneCountrySearch(e.target.value)} placeholder="ابحث عن دولة أو كود" />
                            </div>
                            <div className="checkout-country-menu__list">
                              {filteredPhoneCountries.length ? filteredPhoneCountries.map((c) => (
                                <button
                                  type="button"
                                  key={c.name}
                                  className={c.name === phoneCountryName ? 'is-selected' : ''}
                                  onClick={() => {
                                    setBillTo((cur) => ({ ...cur, phone: formatNationalPhone(cur.phone, c) }))
                                    setPhoneCountryName(c.name)
                                    setPhoneCountryOpen(false)
                                    setPhoneCountrySearch('')
                                  }}
                                >
                                  <img src={c.flagSrc} alt="" /><span>{c.name}</span><b dir="ltr">{c.dial}</b>
                                </button>
                              )) : <p className="checkout-country-menu__empty">لا توجد دولة مطابقة</p>}
                            </div>
                          </div>
                        )}
                        <input
                          type="tel"
                          inputMode="tel"
                          dir="ltr"
                          value={billTo.phone}
                          maxLength={phoneCountry.groups.reduce((total, size) => total + size, 0) + phoneCountry.groups.length - 1}
                          onChange={(e) => setBillField('phone', formatNationalPhone(e.target.value, phoneCountry))}
                          placeholder={phoneCountry.placeholder}
                        />
                      </div>
                    </label>
                    <label className="checkout-field">
                      <span>الدولة *</span>
                      <div className="checkout-billing-country" ref={billingCountryRef}>
                        <button type="button" className={billingCountryOpen ? 'is-open' : ''} onClick={() => { setBillingCountryOpen((open) => !open); setBillingCountrySearch('') }} aria-expanded={billingCountryOpen}>
                          <img src={billingCountry.flagSrc} alt="" /><span>{billingCountry.name}</span><i />
                        </button>
                        {billingCountryOpen && (
                          <div className="checkout-country-menu checkout-country-menu--billing" dir="rtl">
                            <div className="checkout-country-menu__search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg><input autoFocus value={billingCountrySearch} onChange={(e) => setBillingCountrySearch(e.target.value)} placeholder="ابحث عن دولة أو كود" /></div>
                            <div className="checkout-country-menu__list">
                              {filteredBillingCountries.map((c) => (
                                <button type="button" key={c.name} className={c.name === billTo.country ? 'is-selected' : ''} onClick={() => { setBillField('country', c.name); setBillingCountryOpen(false); setBillingCountrySearch('') }}>
                                  <img src={c.flagSrc} alt="" /><span>{c.name}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </label>
                    <label className="checkout-field">
                      <span>المدينة *</span>
                      <input type="text" value={billTo.city} onChange={(e) => setBillField('city', e.target.value)} placeholder="مثال: دمشق" />
                    </label>
                    <label className="checkout-field">
                      <span>اسم المنشأة <em>(اختياري)</em></span>
                      <input type="text" value={billTo.company} onChange={(e) => setBillField('company', e.target.value)} placeholder="مثال: شركة الأفق الصناعية" />
                    </label>
                    <label className="checkout-field checkout-field--full">
                      <span>العنوان *</span>
                      <input type="text" value={billTo.address} onChange={(e) => setBillField('address', e.target.value)} placeholder="الشارع، المبنى، الطابق" />
                    </label>
                  </div>
                </section>
              </>
            )}

            {/* ============ الخطوة 2: اختيار طريقة الدفع فقط ============ */}
            {step === 2 && (
              <section className="checkout-card">
                <div className="checkout-card__head">
                  <h2 className="checkout-card__title"><span className="checkout-card__step">2</span> طريقة الدفع</h2>
                  <button type="button" className="checkout-back" onClick={goStep(1)}><BackArrow /> تعديل بيانات الطلب</button>
                </div>
                <div className="checkout-methods">
                  {METHODS.map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      className={`checkout-method ${method === m.id ? 'is-active' : ''} ${m.disabled ? 'is-disabled' : ''}`}
                      onClick={() => !m.disabled && setMethod(m.id)}
                      disabled={m.disabled}
                      aria-disabled={m.disabled || undefined}
                      title={m.disabled ? 'قريباً' : undefined}
                    >
                      <span className="checkout-method__icon"><m.Icon /></span>
                      <span className="checkout-method__text">
                        <strong>{m.label}{m.badge && <span className={`checkout-method__badge ${m.disabled ? 'checkout-method__badge--soon' : ''}`}>{m.badge}</span>}</strong>
                        <small>{m.hint}</small>
                      </span>
                      <span className="checkout-method__radio" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* ============ الخطوة 3: الدفع الفعلي ============ */}
            {step === 3 && (
              <section className="checkout-card">
                <div className="checkout-card__head">
                  <h2 className="checkout-card__title"><span className="checkout-card__step">3</span> {method === 'cod' ? 'تأكيد الطلب' : 'تفاصيل الدفع'}</h2>
                  <button type="button" className="checkout-back" onClick={goStep(2)}><BackArrow /> تغيير طريقة الدفع</button>
                </div>

                {method === 'cod' && (
                  <div className="checkout-details">
                    <div className="checkout-details__row"><span className="checkout-details__label">المنتج</span><span className="checkout-details__value">{productName}</span></div>
                    <div className="checkout-details__row"><span className="checkout-details__label">عنوان التسليم</span><span className="checkout-details__value">{[billTo.address, billTo.city, billTo.country].filter(Boolean).join('، ')}</span></div>
                    <p className="checkout-details__note">رح يتواصل معك مندوب التوصيل لتأكيد العنوان قبل الشحن، والدفع بالكامل نقداً لحظة استلام الشحنة.</p>
                  </div>
                )}

                {(method === 'bank' || method === 'sham') && (
                  <>
                    {method === 'sham' && (
                      <div className="checkout-qr">
                        <p className="checkout-qr__hint">امسح الرمز من تطبيق شام كاش، أو انسخ رقم الحساب واستخدمه بالتحويل اليدوي.</p>
                        <div className="checkout-qr__img"><img src={shamCashQR} alt="رمز QR لحساب شام كاش" /></div>
                        <span className="checkout-qr__label">رقم الحساب</span>
                        <div className="checkout-qr__acc">
                          <code dir="ltr">{SHAM_ACCOUNT}</code>
                          <button type="button" onClick={() => copy(SHAM_ACCOUNT, 'sham')}>{copied === 'sham' ? '✓ تم النسخ' : 'نسخ'}</button>
                        </div>
                      </div>
                    )}
                    <div className="checkout-details">
                      {(method === 'bank' ? BANK_DETAILS : SHAM_DETAILS).map((d) => (
                        <div className="checkout-details__row" key={d.label}>
                          <span className="checkout-details__label">{d.label}</span>
                          <span className="checkout-details__value">{d.value}<button type="button" onClick={() => copy(d.value, d.label)}>{copied === d.label ? 'تم النسخ' : 'نسخ'}</button></span>
                        </div>
                      ))}
                      <div className="checkout-details__row checkout-details__row--ref">
                        <span className="checkout-details__label">الكود المرجعي (مهم)</span>
                        <span className="checkout-details__value">{orderRef}<button type="button" onClick={() => copy(orderRef, 'ref')}>{copied === 'ref' ? 'تم النسخ' : 'نسخ'}</button></span>
                      </div>
                      <p className="checkout-details__note">اكتب الكود المرجعي <strong>{orderRef}</strong> بملاحظة/بيان التحويل، حوّل المبلغ، ثم ارفع صورة الإيصال بالأسفل — منتأكد التحويل ومنجهّز شحنتك.</p>
                    </div>
                    <label className={`checkout-upload ${receipt ? 'has-file' : ''}`}>
                      <input type="file" accept="image/*,application/pdf" onChange={(e) => setReceipt(e.target.files?.[0] ?? null)} />
                      <span className="checkout-upload__text">
                        {receipt ? <><strong>{receipt.name}</strong><small>اضغط لتغيير الملف</small></> : <><strong>ارفع صورة الإيصال</strong><small>PNG أو JPG أو PDF — حتى 10MB</small></>}
                      </span>
                    </label>
                  </>
                )}
              </section>
            )}
          </div>

          <aside className="checkout-summary reveal" style={{ '--d': '0.12s' }} key={`sum-${step}`}>
            <div className={`checkout-summary__inner ${step > 1 ? 'checkout-summary__inner--compact' : ''}`}>
              {step === 1 && (
                <>
                  <span className="checkout-summary__plan-name">{productName}</span>
                  <p className="checkout-summary__tagline">المورد: {supplier}</p>
                  <div className="checkout-summary__price">
                    <span className="checkout-summary__cur">$</span>
                    <span className="checkout-summary__num">{total.toLocaleString('en-US')}</span>
                  </div>
                  <span className="checkout-summary__divider" />
                </>
              )}

              <div className="checkout-summary__rows">
                <div><span>الكمية</span><span>{quantity} {unit}</span></div>
                <div><span>وجهة الشحن</span><span>{billTo.country}</span></div>
                {step >= 2 && <div><span>طريقة الدفع</span><span>{methodLabel}</span></div>}
              </div>

              <div className="checkout-cost-breakdown" aria-label="تفاصيل تكلفة الطلب">
                <div className="checkout-cost-breakdown__head"><span>تفاصيل التكلفة</span><small>تُحدَّث تلقائياً</small></div>
                <div className="checkout-cost-breakdown__row"><span>سعر المنتجات ({quantity} {unit})</span><strong>${subtotal.toLocaleString('en-US')}</strong></div>
                <div className="checkout-cost-breakdown__row"><span>تكلفة الشحن إلى {billTo.country}</span><strong>${shipping.toLocaleString('en-US')}</strong></div>
                <p>السعر المعروض نهائي ويشمل الشحن؛ لا تُضاف أي مبالغ عند التسليم{method === 'cod' ? ' سوى قيمة الطلب نفسها نقداً' : ''}.</p>
              </div>

              <span className="checkout-summary__divider" />
              <div className="checkout-summary__total"><span>الإجمالي</span><strong>${total.toLocaleString('en-US')}</strong></div>

              <button type="submit" className="checkout-btn checkout-btn--primary" disabled={step === 1 && !step1Valid}>
                {step === 1 ? 'التالي' : step === 2 ? 'التالي' : method === 'cod' ? 'تأكيد الطلب' : 'تأكيد وتحويل المبلغ'}
              </button>
              <span className="checkout-secure checkout-secure--center"><ShieldIcon /> بياناتك محمية بالكامل ولا يتم خصم أي مبلغ الآن{method === 'cod' ? '' : ' سوى بعد تأكيد التحويل'}.</span>
            </div>
          </aside>
        </form>
      </main>
      <SiteFooter />
    </div>
  )
}
export default RFQCheckout
