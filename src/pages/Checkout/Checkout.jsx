import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import SubBackground3D from '../../components/SubBackground3D/SubBackground3D'
import PaymentCard, { detectNetwork, formatCardNumber } from '../../components/PaymentCard/PaymentCard'
import { useAiSettings } from '../../hooks/useAiSettings'
import shamCashLogo from '../../assets/logo/sham-cash.jpg'
import paymeraLogo from '../../assets/logo/paymera-logo.jpg'
import industPayLogo from '../../assets/logo/industPay.png'
import ziinaLogo from '../../assets/logo/ziina-logo.png'
import shamCashQR from '../../assets/payment-photos/sham-cash.jpeg'
import './Checkout.css'
import { selectUser } from '../../store/selectors/authSelector'
import { PHONE_COUNTRIES, formatNationalPhone } from '../../utils/phoneCountries'
import { createZiinaPaymentIntent } from '../../services/ziina'
import { LAUNCH_FREE_MODE, AI_FREE_MODE } from '../../config/pricing'

/**
 * صفحة الدفع — خطوتين:
 *   1) عنوان الفوترة + اختيار طريقة الدفع
 *   2) تفاصيل الدفع (بطاقة / تحويل / محفظة) والتأكيد
 *
 * ⚠️ كل شي هون واجهة فقط (Demo). لما يجهز الباك اند:
 *  - POST /api/industchat/checkout            → إنشاء طلب اشتراك
 *  - POST /api/industchat/payments/receipt    → رفع إيصال التحويل
 * الدفع بالبطاقة بالإطلاق بيتم عبر صفحة Stripe المستضافة — نموذج البطاقة
 * هون تجريبي للعرض فقط وما بينخزّن ولا بينرسل.
 *
 * ⚠️ دورة الفوترة (شهري/سنوي) بتنقرر بصفحة الاشتراك وبتوصل عبر الـ URL —
 * ما بتتغير هون (متطلب: ما بصير يبدّلها بعد ما يوصل لقسم الدفع).
 */

const AI_PLANS = {
  plus: { id: 'plus', name: 'PLUS', monthly: 20, ac1: '#0f7f9c', ac2: '#28a8c4', tagline: 'للاستخدام اليومي المنتظم' },
  pro: { id: 'pro', name: 'PRO', monthly: 50, ac1: '#b3841c', ac2: '#dbab3e', tagline: 'الخطة الأكثر طلباً' },
  max: { id: 'max', name: 'MAX', monthly: 100, ac1: '#c25f2e', ac2: '#e08a4a', tagline: 'لأثقل استخدام وأعلى إنتاجية' },
}

const PLATFORM_PLANS = {
  pro: {
    id: 'pro',
    name: 'Pro',
    annual: 1200,
    saleAnnual: 749,
    discount: 37.6,
    ac1: '#1c5d70',
    ac2: '#2e8498',
    tagline: 'للمورّدين الجادّين في توسيع حضورهم بالسوق الصناعي',
    features: ['إدراج حتى 100 منتج', 'شارة بائع نشط', 'حتى 20 طلب عرض سعر شهرياً', 'تواصل مباشر وتقارير أداء أساسية'],
  },
  verified: {
    id: 'verified',
    name: 'Verified',
    annual: 3500,
    saleAnnual: 2274,
    discount: 35,
    ac1: '#a99422',
    ac2: '#d2bd35',
    tagline: 'للمصانع التي تحتاج ثقة أكبر ووصولاً أوسع للمشترين',
    features: ['كل ميزات Pro + منتجات غير محدودة', 'شارة مصنع موثّق من طرف ثالث', 'حتى 60 طلب عرض سعر شهرياً', 'واجهة مصنع مخصّصة ومدير حساب'],
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    annual: 6000,
    saleAnnual: 3899,
    discount: 35,
    ac1: '#123f4c',
    ac2: '#286b7a',
    tagline: 'حلول مخصّصة للمؤسسات والتكتلات الصناعية الكبيرة',
    features: ['كل ميزات Verified', 'لوحة تحكم مخصّصة لفريقك', 'حسابات وصلاحيات متعددة', 'اتفاقية مستوى خدمة وتقارير مخصّصة'],
  },
}

/* ===== أيقونات ===== */

const BankIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10l9-6 9 6" />
    <path d="M5 10v9M19 10v9M9 10v9M15 10v9" />
    <path d="M3 20h18" />
  </svg>
)

const ShamCashIcon = () => <img src={shamCashLogo} alt="شام كاش" className="checkout-brand-logo" />

const IndustPayIcon = () => <img src={industPayLogo} alt="IndustPay" className="checkout-brand-logo checkout-brand-logo--industpay" />

const PaymeraIcon = () => <img src={paymeraLogo} alt="Paymera" className="checkout-brand-logo checkout-brand-logo--paymera" />

const ZiinaIcon = () => <img src={ziinaLogo} alt="Ziina" className="checkout-brand-logo checkout-brand-logo--ziina" />

const UploadIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
    <path d="M17 8l-5-5-5 5" />
    <path d="M12 3v13" />
  </svg>
)

const ShieldIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
)

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
    <path d="M7 10l5 5 5-5" />
    <path d="M12 15V3" />
  </svg>
)

const BackArrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 6l6 6-6 6" />
  </svg>
)

/* شعارات الشبكات */

const VisaLogo = () => <span className="brand-wordmark brand-wordmark--visa">VISA</span>
const MastercardLogo = () => (
  <svg width="26" height="16" viewBox="0 0 32 20">
    <circle cx="12" cy="10" r="8" fill="#EB001B" />
    <circle cx="20" cy="10" r="8" fill="#F79E1B" fillOpacity="0.9" />
  </svg>
)
const AmexLogo = () => <span className="brand-wordmark brand-wordmark--amex">AMEX</span>
const UnionPayLogo = () => <span className="brand-wordmark brand-wordmark--unionpay">UnionPay</span>
const AppleGlyph = () => (
  <svg width="11" height="13" viewBox="0 0 24 24">
    <path
      fill="#111"
      d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09Zm3.61-3.325c.833-1.014 1.404-2.424 1.245-3.831-1.207.052-2.662.805-3.52 1.818-.767.896-1.443 2.338-1.26 3.714 1.34.104 2.71-.688 3.535-1.701Z"
    />
  </svg>
)
const ApplePayLogo = () => (
  <span className="brand-wordmark brand-wordmark--applepay">
    <AppleGlyph />
    Pay
  </span>
)
const GooglePayLogo = () => (
  <span className="brand-wordmark brand-wordmark--googlepay">
    <b>G</b>
    Pay
  </span>
)
const SamsungPayLogo = () => <span className="brand-wordmark brand-wordmark--samsungpay">Samsung Pay</span>

const CheckDotIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" fill="currentColor" />
    <path d="M8.2 12.4l2.5 2.5 5.1-5.6" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const AnimatedAmount = ({ value, className = '' }) => {
  const [displayValue, setDisplayValue] = useState(value)
  const [isChanging, setIsChanging] = useState(false)
  const previousValue = useRef(value)

  useEffect(() => {
    const from = previousValue.current
    if (from === value) return undefined

    const duration = 680
    const start = performance.now()
    let frameId
    setIsChanging(true)

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayValue(Math.round(from + (value - from) * eased))
      if (progress < 1) frameId = requestAnimationFrame(tick)
      else {
        previousValue.current = value
        setIsChanging(false)
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [value])

  return <span className={`${className} ${isChanging ? 'is-changing' : ''}`}>{displayValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
}

// محافظ الأجهزة — بتظهر بس إذا الجهاز/المتصفح بيدعمها فعلياً (متل المواقع الحقيقية)
const WalletGlyph = ({ kind }) => {
  if (kind === 'apple') {
    return (
      <span className="checkout-walletbtn__label">
        <AppleGlyph /> Pay
      </span>
    )
  }
  if (kind === 'google') {
    return (
      <span className="checkout-walletbtn__label">
        <b style={{ color: '#4285F4' }}>G</b> Pay
      </span>
    )
  }
  return <span className="checkout-walletbtn__label">Samsung Pay</span>
}

const BiometricIcon = ({ scanning }) => (
  <svg viewBox="0 0 24 24" width="34" height="34" fill="none" className={`wp-sheet__biometric ${scanning ? 'is-scanning' : ''}`}>
    <path
      d="M12 3.2c-3.9 0-7 3.1-7 7v2.2c0 3 1.4 5.8 3.8 7.6M12 3.2c3.9 0 7 3.1 7 7v2.2c0 1-.1 2-.4 2.9M8.5 20.4c-.7-.5-1.3-1.1-1.8-1.8M9.7 6.7A5 5 0 0 1 17 11.2v1.2M6.9 8.9a5 5 0 0 0-.4 2v.5M12 8.2a3 3 0 0 1 3 3v2.6a8.6 8.6 0 0 1-.5 2.9M9 11.2v1.9c0 1.6.6 3.1 1.6 4.3M12 11.2v3.4c0 1 .2 1.9.6 2.8"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
)

/**
 * ورقة تأكيد محافظ الدفع (Apple / Google / Samsung Pay) — شكل ومحاكاة سلوك
 * الورقة الأصلية تبع النظام (لا يوجد Stripe/PaymentRequest حقيقي هون، بس الشكل والتدفق مطابقين).
 * ما في دفع فوري بمجرد الضغط على زر المحفظة — لازم تأكيد داخل هاي الورقة أولاً.
 */
const WalletPaySheet = ({ wallet, stage, amount, planName, methodCardLabel, onConfirm, onCancel }) => {
  if (!wallet) return null
  const isApple = wallet.id === 'apple'
  const isSamsung = wallet.id === 'samsung'
  const authenticating = stage === 'authenticating'

  return (
    <div className={`wp-overlay ${authenticating ? 'is-authenticating' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className={`wp-sheet wp-sheet--${wallet.id}`} role="dialog" aria-modal="true" aria-label={`تأكيد الدفع عبر ${wallet.label}`}>
        <span className="wp-sheet__grip" />

        <div className="wp-sheet__brand">
          {isApple && <ApplePayLogo />}
          {wallet.id === 'google' && <GooglePayLogo />}
          {isSamsung && <SamsungPayLogo />}
        </div>

        <div className="wp-sheet__merchant">
          <span>الدفع لـ</span>
          <strong>INDUSTMAP</strong>
        </div>

        <div className="wp-sheet__amount">${amount}</div>
        <p className="wp-sheet__plan">{planName} · {methodCardLabel}</p>

        <div className="wp-sheet__card">
          <span className="wp-sheet__card-chip" />
          <span className="wp-sheet__card-name">{isSamsung ? 'بطاقتك المسجّلة' : 'البطاقة الافتراضية'}</span>
          <span className="wp-sheet__card-dots">•••• 4242</span>
        </div>

        <div className="wp-sheet__auth">
          <BiometricIcon scanning={authenticating} />
          <span>
            {authenticating
              ? isApple
                ? 'جاري التحقق عبر Face ID...'
                : isSamsung
                ? 'جاري التحقق ببصمة إصبعك...'
                : 'جاري التحقق...'
              : isApple
              ? 'انقر مرتين على الزر الجانبي للدفع بـ Face ID'
              : isSamsung
              ? 'مرّر للأعلى وأكّد ببصمة إصبعك للدفع'
              : 'أكّد الدفع عبر Google Pay'}
          </span>
        </div>

        <button
          type="button"
          className={`wp-sheet__confirm wp-sheet__confirm--${wallet.id}`}
          onClick={onConfirm}
          disabled={authenticating}
        >
          {authenticating ? '...' : isApple ? 'تأكيد بـ Face ID' : isSamsung ? 'تأكيد بالبصمة' : `تأكيد الدفع — $${amount}`}
        </button>

        {!authenticating && (
          <button type="button" className="wp-sheet__cancel" onClick={onCancel}>
            إلغاء
          </button>
        )}
      </div>
    </div>
  )
}

const METHODS = [
  { id: 'bank', label: 'تحويل بنكي', hint: 'حوالة على حساب الشركة', Icon: BankIcon },
  { id: 'sham', label: 'شام كاش', hint: 'تحويل فوري عبر المحفظة', Icon: ShamCashIcon },
  { id: 'paymera', label: 'Paymera', hint: 'بطاقة بنكية سورية — دفع فوري داخل سوريا', Icon: PaymeraIcon, badge: 'قريباً', disabled: true },
  { id: 'industpay', label: 'IndustPay', hint: 'ادفع مباشرة من رصيد محفظتك بالمنصة', Icon: IndustPayIcon, badge: 'قريباً', disabled: true },
  { id: 'ziina', label: 'Ziina', hint: 'دفع آمن بالدرهم الإماراتي', Icon: ZiinaIcon },
]

/**
 * كشف محافظ الأجهزة المتاحة.
 * ⚠️ بالإطلاق الحقيقي: Apple Pay بيتكشف عبر `window.ApplePaySession.canMakePayments()`
 * (Safari على أجهزة Apple فقط)، وGoogle/Samsung Pay عبر Payment Request API.
 * وكلهن بيشتغلوا عبر Stripe — ما بتنبني محفظة يدوياً.
 * هون منعرضهن كلهن للتجربة مع `DEMO_SHOW_ALL_WALLETS`.
 */
const DEMO_SHOW_ALL_WALLETS = true

const detectWallets = () => {
  const list = []
  const isApple = typeof window !== 'undefined' && window.ApplePaySession?.canMakePayments?.()
  const hasPaymentRequest = typeof window !== 'undefined' && 'PaymentRequest' in window
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''

  if (DEMO_SHOW_ALL_WALLETS || isApple) list.push({ id: 'apple', label: 'Apple Pay' })
  if (DEMO_SHOW_ALL_WALLETS || hasPaymentRequest) list.push({ id: 'google', label: 'Google Pay' })
  if (DEMO_SHOW_ALL_WALLETS || /SamsungBrowser/i.test(ua)) list.push({ id: 'samsung', label: 'Samsung Pay' })
  return list
}

const DEMO_WALLET_BALANCE = 135.5
const TAX_RATE = 0.07
const PLATFORM_SERVICE_FEE = 100
const PAYMENT_FEE_RATES = { bank: 0, sham: 0.01, paymera: 0.025, industpay: 0, ziina: 0.0275 }
const USD_TO_AED_RATE = 3.6725

const formatMoney = (amount) =>
  Math.round(Number(amount) || 0).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })

const BANK_DETAILS = [
  { label: 'اسم المستفيد', value: 'Industmap LLC' },
  { label: 'رقم الحساب', value: 'SY00 1234 5678 9012 3456' },
  { label: 'المصرف', value: 'بنك سورية الدولي الإسلامي' },
]

// حساب شام كاش الرسمي — الرقم بينتنسخ كامل بدون مسافات
const SHAM_ACCOUNT = 'f8c39808f92441c556ae4bf96408024d'
const SHAM_HOLDER = 'زياد عبدالحميد أرمنازي'
const SHAM_DETAILS = [{ label: 'اسم صاحب الحساب', value: SHAM_HOLDER }]

// بيانات دول الهاتف/العنوان صارت بملف مشترك src/utils/phoneCountries.js
// مشان صفحات الدفع التانية (متل RFQCheckout) تستخدم نفس القائمة بالضبط.

const Checkout = () => {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const authUser = useSelector(selectUser)
  const { set: setAiSetting } = useAiSettings()

  const isPlatformCheckout = params.get('type') === 'platform'

  // 🚀 مرحلة الإطلاق: باقات المنصة مجانية بالكامل حالياً (شوف src/config/pricing.js).
  // أي حدا يوصل لهون بشكل مباشر (رابط قديم محفوظ، تعديل يدوي بالـ URL...) لازم
  // يترجّع فوراً بدل ما يشوف شاشة دفع فعلية. لما تنقرر تفعيل التسعير، بيكفي
  // ترجّع LAUNCH_FREE_MODE لـ false وهالتحويلة بتوقف تلقائياً.
  useEffect(() => {
    if (isPlatformCheckout && LAUNCH_FREE_MODE) {
      navigate('/account/settings', { replace: true })
    }
  }, [isPlatformCheckout, navigate])

  // 🚀 نفس المبدأ — بس لباقات IndustChat (Free/Plus/Pro/Max). طول ما
  // AI_FREE_MODE مفعّل، كل حساب صار عندو صلاحيات Max تلقائياً بدون دفع
  // (شوف useAiSettings.jsx)، فمافي شي للشراء هون. لما ينقرر لاحقاً تفعيل
  // باقات IndustChat الحقيقية، بيكفي ترجّع AI_FREE_MODE لـ false بملف
  // src/config/pricing.js وهالتحويلة بتوقف تلقائياً.
  useEffect(() => {
    if (!isPlatformCheckout && AI_FREE_MODE) {
      navigate('/account/subscription', { replace: true })
    }
  }, [isPlatformCheckout, navigate])

  const plans = isPlatformCheckout ? PLATFORM_PLANS : AI_PLANS
  const planId = plans[params.get('plan')] ? params.get('plan') : 'pro'
  const plan = plans[planId]
  // مقفولة — بتجي من صفحة الاشتراك وما بتتغير هون
  const billing = isPlatformCheckout ? 'annual' : params.get('billing') === 'annual' ? 'annual' : 'monthly'
  const subscriptionName = isPlatformCheckout ? `عضوية منصة Industmap — ${plan.name}` : `IndustChat ${plan.name}`
  const billingLabel = isPlatformCheckout ? 'سنوية' : billing === 'monthly' ? 'شهرية' : 'سنوية (10 أشهر)'
  const plansPagePath = isPlatformCheckout ? '/pricing' : '/account/subscription'

  const paymentRef = useMemo(() => {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
    let code = ''
    for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)]
    return `IND-${code}`
  }, [])

  const [step, setStep] = useState(1)
  const [method, setMethod] = useState('bank')
  const [receipt, setReceipt] = useState(null)
  const [copied, setCopied] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  // شاشة التحميل بين الدفع وصفحة الإيصال
  const [finalizing, setFinalizing] = useState(false)
  const [finalStep, setFinalStep] = useState(0)
  const [phoneCountryOpen, setPhoneCountryOpen] = useState(false)
  const [phoneCountrySearch, setPhoneCountrySearch] = useState('')
  const phoneCountryRef = useRef(null)
  const [phoneCountryName, setPhoneCountryName] = useState(() => PHONE_COUNTRIES.find((country) => country.dial === '+971')?.name)
  const [billingCountryOpen, setBillingCountryOpen] = useState(false)
  const [billingCountrySearch, setBillingCountrySearch] = useState('')
  const billingCountryRef = useRef(null)

  // عنوان الفوترة
  const [billTo, setBillTo] = useState({
    fullName: '',
    company: '',
    email: '',
    phone: '',
    country: 'الإمارات',
    city: '',
    address: '',
  })
  const setBillField = (k, v) => setBillTo((p) => ({ ...p, [k]: v }))
  useEffect(() => {
    if (!authUser) return
    setBillTo((current) => {
      const savedPhone = authUser.phone ?? ''
      const matchingCountry = PHONE_COUNTRIES.find((country) => savedPhone.startsWith(country.dial))
      const nationalPhone = matchingCountry ? formatNationalPhone(savedPhone.slice(matchingCountry.dial.length), matchingCountry) : current.phone
      return {
        ...current,
        fullName: current.fullName || authUser.name || '',
        country: matchingCountry?.name || current.country,
        phone: current.phone || nationalPhone,
      }
    })
    const savedPhone = authUser.phone ?? ''
    const matchingCountry = PHONE_COUNTRIES.find((country) => savedPhone.startsWith(country.dial))
    if (matchingCountry) setPhoneCountryName(matchingCountry.name)
  }, [authUser])
  const phoneCountry = PHONE_COUNTRIES.find((country) => country.name === phoneCountryName) ?? PHONE_COUNTRIES[0]
  const billingCountry = PHONE_COUNTRIES.find((country) => country.name === billTo.country) ?? PHONE_COUNTRIES[0]
  const formattedPhone = billTo.phone.trim() ? `${phoneCountry.dial} ${billTo.phone.trim()}` : ''
  const filteredPhoneCountries = PHONE_COUNTRIES.filter((country) => {
    const query = phoneCountrySearch.trim().toLocaleLowerCase('ar')
    return !query || country.name.includes(query) || country.dial.includes(query)
  })
  const filteredBillingCountries = PHONE_COUNTRIES.filter((country) => {
    const query = billingCountrySearch.trim().toLocaleLowerCase('ar')
    return !query || country.name.includes(query) || country.dial.includes(query)
  })

  useEffect(() => {
    if (!phoneCountryOpen && !billingCountryOpen) return undefined
    const closeMenu = (event) => {
      if (!phoneCountryRef.current?.contains(event.target)) setPhoneCountryOpen(false)
      if (!billingCountryRef.current?.contains(event.target)) setBillingCountryOpen(false)
    }
    document.addEventListener('mousedown', closeMenu)
    return () => document.removeEventListener('mousedown', closeMenu)
  }, [phoneCountryOpen, billingCountryOpen])

  // نموذج البطاقة + حالة الأنيميشن
  const [cardForm, setCardForm] = useState({ number: '', name: '', expiry: '', cvv: '' })

  // ⚠️ Demo — بيانات بطاقة Paymera (بنك سوري). بالإطلاق بتنرسل لـ API Paymera مباشرة.
  const [pmForm, setPmForm] = useState({ number: '', name: '', expiry: '', pin: '' })
  const setPmField = (f, v) => {
    let x = v
    if (f === 'number') x = v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
    if (f === 'expiry') {
      let d = v.replace(/\D/g, '').slice(0, 4)
      if (d.length === 1 && Number(d) > 1) d = `0${d}`
      if (d.length >= 2 && Number(d.slice(0, 2)) > 12) d = `12${d.slice(2)}`
      x = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
    }
    if (f === 'pin') x = v.replace(/\D/g, '').slice(0, 6)
    setPmForm((p) => ({ ...p, [f]: x }))
  }
  const [focusedField, setFocusedField] = useState(null)
  // idle | editing | showingBack | processing | success | failed
  const [payState, setPayState] = useState('idle')
  const [walletSheet, setWalletSheet] = useState(null) // { id, label } | null — ورقة تأكيد Apple/Google/Samsung Pay
  const [walletStage, setWalletStage] = useState('confirm') // confirm | authenticating
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const network = detectNetwork(cardForm.number)
  const maxDigits = network === 'amex' ? 15 : 16

  const setCardField = (field, value) => {
    let v = value
    if (field === 'number') {
      const raw = value.replace(/\D/g, '').slice(0, maxDigits)
      v = formatCardNumber(raw, detectNetwork(raw))
    }
    if (field === 'expiry') {
      let d = value.replace(/\D/g, '').slice(0, 4)
      // تصحيح الشهر تلقائياً
      if (d.length === 1 && Number(d) > 1) d = `0${d}`
      if (d.length >= 2 && Number(d.slice(0, 2)) > 12) d = `12${d.slice(2)}`
      v = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
    }
    if (field === 'cvv') v = value.replace(/\D/g, '').slice(0, network === 'amex' ? 4 : 3)
    if (field === 'name') v = value.replace(/[^\p{L}\s'.-]/gu, '')
    setCardForm((p) => ({ ...p, [field]: v }))
  }

  const onFieldFocus = (field) => {
    if (payState === 'processing' || payState === 'success') return
    setFocusedField(field)
    setPayState(field === 'cvv' ? 'showingBack' : 'editing')
  }

  const onFieldBlur = () => {
    if (payState === 'processing' || payState === 'success') return
    setFocusedField(null)
    setPayState('editing')
  }

  useEffect(() => {
    const els = document.querySelectorAll('.checkout-page .reveal')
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
    return () => io.disconnect()
  }, [step])

  const totals = useMemo(() => {
    let subtotal
    let saved
    let listedSalePrice
    if (isPlatformCheckout) {
      const priceAfterPlanDiscount = plan.saleAnnual ?? plan.annual
      subtotal = plan.annual
      saved = plan.annual - priceAfterPlanDiscount
      listedSalePrice = priceAfterPlanDiscount
    } else {
      // السعر السنوي المعلن = شهرين مجاناً (10 شهور بدل 12) — بدون أي خصم إضافي
      // فوق هيك. subtotal هون هو السعر "الأصلي" (12 شهر) لعرضه مشطوب فقط،
      // مش رقم يُطرح منه خصم تاني — هيك PLUS=200 وPRO=500 وMAX=1000 بالسنة بالضبط.
      const months = billing === 'annual' ? 10 : 1
      listedSalePrice = plan.monthly * months
      subtotal = billing === 'annual' ? plan.monthly * 12 : plan.monthly
      saved = billing === 'annual' ? subtotal - listedSalePrice : 0
    }
    // Advertised prices are final prices. VAT and the platform service are carved out
    // here for transparency only — neither is added again at checkout.
    const subscriptionTotal = listedSalePrice
    const serviceFee = isPlatformCheckout ? Math.min(PLATFORM_SERVICE_FEE, subscriptionTotal) : 0
    const taxableAmount = subscriptionTotal - serviceFee
    const tax = Math.round(taxableAmount - taxableAmount / (1 + TAX_RATE))
    const baseAmount = subscriptionTotal - serviceFee - tax
    const paymentRate = PAYMENT_FEE_RATES[method] ?? 0
    const paymentFee = method === 'ziina' ? subscriptionTotal * paymentRate : 0
    const total = subscriptionTotal + paymentFee
    const totalAed = total * USD_TO_AED_RATE
    return { subtotal, saved, subscriptionTotal, baseAmount, tax, serviceFee, paymentRate, paymentFee, total, totalAed }
  }, [plan, billing, isPlatformCheckout, method])

  const copy = async (value, key) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      setTimeout(() => setCopied(null), 1600)
    } catch {
      /* المتصفح ممكن يمنع النسخ */
    }
  }

  const step1Valid = billTo.fullName.trim() && billTo.email.trim() && billTo.city.trim() && billTo.address.trim()

  const cardValid =
    cardForm.number.replace(/\D/g, '').length === maxDigits &&
    cardForm.name.trim().length > 2 &&
    /^\d{2}\/\d{2}$/.test(cardForm.expiry) &&
    cardForm.cvv.length >= 3

  const pmValid =
    pmForm.number.replace(/\D/g, '').length === 16 &&
    pmForm.name.trim().length > 2 &&
    /^\d{2}\/\d{2}$/.test(pmForm.expiry) &&
    pmForm.pin.length >= 4

  const goNext = (e) => {
    e.preventDefault()
    if (!step1Valid) return
    setStep(2)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  /**
   * شاشة التحميل قبل الإيصال — بتمشي بخطوات مرئية.
   * ⚠️ Demo: التوقيت ثابت. بالإطلاق كل خطوة بتنتظر رد الـ API الحقيقي
   * (تأكيد الدفع → تفعيل الاشتراك → توليد الفاتورة).
   */
  const finalize = () => {
    setFinalizing(true)
    setFinalStep(0)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    timers.current.push(setTimeout(() => setFinalStep(1), 900))
    timers.current.push(setTimeout(() => setFinalStep(2), 1800))
    timers.current.push(
      setTimeout(() => {
        // لا نربط عضوية المنصة بإعدادات IndustChat؛ لكل منهما باقاته وحدوده الخاصة.
        if (!isPlatformCheckout) {
          setAiSetting('plan', plan.id)
          setAiSetting('billing', billing)
          setAiSetting('planActivatedAt', new Date().toISOString())
        }
        setFinalizing(false)
        setSubmitted(true)
      }, 2700)
    )
  }

  const submit = async (e) => {
    e.preventDefault()
    setPaymentError('')

    if (method === 'ziina') {
      if (payState === 'processing') return
      setPayState('processing')
      try {
        const checkoutPath = `${isPlatformCheckout ? '?type=platform&' : '?'}plan=${encodeURIComponent(plan.id)}&billing=${encodeURIComponent(billing)}`
        const resultUrl = (status) => {
          const url = new URL(`${import.meta.env.BASE_URL}payment/ziina/${status}`, window.location.origin)
          url.searchParams.set('checkout', `/account/checkout${checkoutPath}`)
          return url
        }
        const successUrl = resultUrl('success')
        sessionStorage.setItem('ziina_pending_invoice', JSON.stringify({
          customerName: billTo.fullName,
          company: billTo.company,
          email: billTo.email,
          phone: formattedPhone,
          address: [billTo.address, billTo.city, billTo.country].filter(Boolean).join('، '),
          subscriptionName,
          billingLabel,
          subtotalUsd: totals.subscriptionTotal,
          ziinaFeeUsd: totals.paymentFee,
          totalUsd: totals.total,
          totalAed: totals.totalAed,
          createdAt: new Date().toISOString(),
        }))
        const intent = await createZiinaPaymentIntent({
          amount: Math.round(totals.totalAed * 100),
          currency_code: 'AED',
          message: subscriptionName,
          success_url: `${successUrl.toString()}&payment_intent_id={PAYMENT_INTENT_ID}`,
          cancel_url: resultUrl('cancelled').toString(),
          failure_url: resultUrl('failed').toString(),
          test: import.meta.env.VITE_ZIINA_TEST_MODE !== 'false',
          expiry: String(Date.now() + 30 * 60 * 1000),
          allow_tips: false,
        })
        if (!intent?.redirect_url) throw new Error('لم يرجع رابط الدفع من Ziina.')
        window.location.assign(intent.redirect_url)
      } catch (error) {
        const apiMessage = error.response?.data?.message || error.response?.data?.error || error.message
        setPaymentError(typeof apiMessage === 'string' ? apiMessage : 'تعذّر إنشاء عملية الدفع عبر Ziina. حاول مرة ثانية.')
        setPayState('idle')
      }
      return
    }

    // الدفع بالبطاقة أو Paymera — نفس حالات الأنيميشن (Demo)
    if (method === 'card' || method === 'paymera') {
      const valid = method === 'card' ? cardValid : pmValid
      if (!valid || payState === 'processing') return
      setFocusedField(null)
      setPayState('processing')

      // ⚠️ Demo فقط — بالإطلاق الحالة بتتغير حصراً من رد الـ API الحقيقي.
      // بطاقة تنتهي بـ 0000 ⇒ فشل، غير هيك ⇒ نجاح (لتجربة الحالتين).
      const src = method === 'card' ? cardForm.number : pmForm.number
      const willFail = src.replace(/\D/g, '').endsWith('0000')
      timers.current.push(
        setTimeout(() => {
          if (willFail) {
            setPayState('failed')
            // بعد الاهتزاز: رجوع للتحرير مع مسح الـ CVV
            timers.current.push(
              setTimeout(() => {
                // مسح الرقم السري فقط لأسباب أمنية، والباقي بيضل
                if (method === 'card') setCardForm((p) => ({ ...p, cvv: '' }))
                else setPmForm((p) => ({ ...p, pin: '' }))
                setPayState('editing')
              }, 2600)
            )
          } else {
            setPayState('success')
            timers.current.push(setTimeout(finalize, 1800))
          }
        }, 2400)
      )
      return
    }

    finalize()
  }

  const busy = payState === 'processing' || payState === 'success'
  const wallets = useMemo(() => detectWallets(), [])

  // آخر 4 أرقام + اسم الشبكة — للعرض بالفاتورة (ما منعرض الرقم كامل أبداً)
  const last4 = cardForm.number.replace(/\D/g, '').slice(-4) || '••••'
  const cardNetworkLabel =
    { visa: 'VISA', mastercard: 'Mastercard', amex: 'AMEX', unionpay: 'UnionPay' }[network] ?? 'بطاقة'

  /**
   * تحميل الفاتورة كملف PDF فعلي.
   * ⚠️ Demo — بالإطلاق الفاتورة بتتولّد بالباك اند (PDF موقّع برقم فاتورة رسمي) عبر
   * GET /api/industchat/invoices/{id}/pdf. هون منستخدم محرك الطباعة الأصلي تبع
   * المتصفح (مو رسم الصفحة كصورة) — لأنه أي مكتبة زي html2canvas بتخربط شكل
   * الحروف العربية المتصلة. نافذة الطباعة بتفتح تلقائياً؛ المستخدم بيختار
   * "Save as PDF" كوجهة الطباعة فينزل ملف PDF نظيف وسليم النص 100%.
   */
  const downloadInvoice = () => {
    const rows = [
      ['رقم العملية', paymentRef],
      ['التاريخ', new Date().toLocaleDateString('ar-EG')],
      ['العميل', billTo.fullName],
      ...(billTo.company.trim() ? [['المنشأة', billTo.company.trim()]] : []),
      ['البريد الإلكتروني', billTo.email],
      ['الهاتف', formattedPhone || '—'],
      ['العنوان', [billTo.address, billTo.city, billTo.country].filter(Boolean).join('، ')],
      ['الباقة', subscriptionName],
      ['دورة الفوترة', billingLabel],
      ...(totals.saved > 0
        ? [
            ['السعر الأصلي', `$${totals.subtotal.toLocaleString('en-US')}`],
            [isPlatformCheckout ? `خصم ${plan.discount}%` : 'التوفير', `−$${totals.saved.toLocaleString('en-US')}`],
          ]
        : []),
      ['ضريبة القيمة المضافة (7%) — مشمولة', `$${formatMoney(totals.tax)}`],
      ...(totals.serviceFee > 0 ? [['رسوم الخدمة — مشمولة', `$${formatMoney(totals.serviceFee)}`]] : []),
      ['طريقة الدفع', METHODS.find((m) => m.id === method)?.label ?? ''],
      [
        `رسوم طريقة الدفع${totals.paymentRate ? ` (${(totals.paymentRate * 100).toFixed(1)}%)` : ''}`,
        'مشمولة ضمن السعر',
      ],
      ...(method === 'card' ? [['البطاقة', `${cardNetworkLabel} •••• •••• •••• ${last4}`]] : []),
    ]

    const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8">
<title>فاتورة ${paymentRef}</title>
<style>
@page{size:A4;margin:14mm}
*{box-sizing:border-box}
body{font-family:'Rubik','Segoe UI',Tahoma,Arial,sans-serif;background:#f7f9fa;color:#17303a;padding:40px;margin:0}
.inv{max-width:640px;margin:0 auto;background:#fff;border:1px solid #e4ebee;border-radius:16px;padding:36px}
.hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #1c5d70;padding-bottom:18px;margin-bottom:24px}
.brand{font-size:22px;font-weight:800;color:#1c5d70;letter-spacing:2px}
.tag{font-size:12px;color:#8a99a0}
h1{font-size:18px;margin:0 0 20px}
table{width:100%;border-collapse:collapse;font-size:14px}
td{padding:10px 0;border-bottom:1px solid #f0f4f5}
td:first-child{color:#6d7d83;width:38%}
td:last-child{font-weight:700}
.total{display:flex;justify-content:space-between;align-items:center;margin-top:24px;padding-top:18px;border-top:2px solid #1c5d70;font-size:18px}
.total strong{font-size:24px;color:#1c5d70}
.ft{margin-top:28px;font-size:11px;color:#97a5aa;line-height:1.8;text-align:center}
@media print{body{background:#fff;padding:0}.inv{border:none;border-radius:0;max-width:100%}}
</style></head><body>
<div class="inv">
  <div class="hd">
    <div><div class="brand">INDUSTMAP</div><div class="tag">فاتورة ${isPlatformCheckout ? 'عضوية منصة Industmap' : 'اشتراك IndustChat'}</div></div>
    <div class="tag">${paymentRef}</div>
  </div>
  <h1>تفاصيل الفاتورة</h1>
  <table>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>
  <div class="total"><span>الإجمالي المدفوع</span><strong>$${totals.total}</strong></div>
  <div class="ft">هذه فاتورة تجريبية لأغراض العرض — Industmap · شكراً لاشتراكك بـ ${isPlatformCheckout ? 'منصة Industmap' : 'IndustChat'}</div>
</div>
<script>
  window.onload = function () {
    setTimeout(function () {
      window.focus();
      window.print();
    }, 200);
  };
<\/script>
</body></html>`

    const win = window.open('', '_blank', 'width=760,height=960')
    if (!win) {
      // المتصفح مانع النوافذ المنبثقة — منرجع لملف HTML كبديل احتياطي
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Industmap-Invoice-${paymentRef}.html`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      return
    }
    win.document.open()
    win.document.write(html)
    win.document.close()
  }

  // دفع عبر محفظة جهاز — بالإطلاق Stripe/PaymentRequest API بيفتح ورقة الدفع الأصلية تبع النظام.
  // هون منعرض ورقة تأكيد شبيهة بالأصلية (Face ID / بصمة / تمرير) قبل ما نكمل — مش دفع فوري بالضغطة.
  const payWithWallet = (w) => {
    if (busy) return
    setFocusedField(null)
    setWalletStage('confirm')
    setWalletSheet(w)
  }

  const cancelWalletSheet = () => {
    if (walletStage === 'authenticating') return
    setWalletSheet(null)
  }

  const confirmWalletSheet = () => {
    if (!walletSheet) return
    setWalletStage('authenticating')
    timers.current.push(
      setTimeout(() => {
        setWalletSheet(null)
        setPayState('processing')
        timers.current.push(
          setTimeout(() => {
            setPayState('success')
            timers.current.push(setTimeout(finalize, 1200))
          }, 1600)
        )
        // eslint-disable-next-line no-console
        console.info(`[Demo] دفع عبر ${walletSheet.label} — بالإطلاق بينفتح Stripe Payment Request`)
      }, 1300)
    )
  }

  /* ===== شاشة التحميل بين الدفع والإيصال ===== */
  if (finalizing) {
    const steps =
      method === 'card' || method === 'paymera' || method === 'industpay'
        ? ['تأكيد عملية الدفع', 'تفعيل اشتراكك', 'تجهيز الإيصال']
        : ['استلام طلبك', 'حفظ إيصال التحويل', 'تجهيز الملخص']

    return (
      <div className="checkout-page" dir="rtl" style={{ '--ac1': plan.ac1, '--ac2': plan.ac2 }}>
        <SubBackground3D variant="light" withImage={false} />
        <SiteHeader />
        <main className="checkout-page__main checkout-page__main--center">
          <div className="checkout-loader" role="status" aria-live="polite">
            <div className="checkout-loader__ring">
              <span className="checkout-loader__spin" />
              <span className="checkout-loader__amount">${totals.total}</span>
            </div>

            <h1>لحظة واحدة...</h1>
            <p>عم نكمّل عمليتك — لا تسكّر الصفحة.</p>

            <ul className="checkout-loader__steps">
              {steps.map((s, i) => (
                <li
                  key={s}
                  className={
                    i < finalStep ? 'is-done' : i === finalStep ? 'is-active' : ''
                  }
                >
                  <span className="checkout-loader__tick">
                    {i < finalStep ? '✓' : i === finalStep ? <span className="checkout-loader__dots" /> : ''}
                  </span>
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

  /* ===== شاشة النجاح ===== */
  if (submitted) {
    return (
      <div className="checkout-page" dir="rtl" style={{ '--ac1': plan.ac1, '--ac2': plan.ac2 }}>
        <SubBackground3D variant="light" withImage={false} />
        <SiteHeader />
        <main className="checkout-page__main checkout-page__main--center">
          <div className="checkout-done reveal is-visible">
            <div className="checkout-done__badge">
              <CheckDotIcon size={40} />
            </div>
            <h1>{method === 'card' ? 'تم الدفع بنجاح' : 'تم استلام طلبك'}</h1>
            <p className="checkout-done__lead">
              {method === 'card' ? (
                <>
                  تم تأكيد اشتراكك بباقة <strong>{plan.name}</strong> وصارت فعّالة فوراً.
                </>
              ) : (
                <>
                  طلب الاشتراك بباقة <strong>{plan.name}</strong> وصلنا. رح تتفعّل الباقة بعد تأكيد الإدارة للدفع
                  — عادةً خلال ساعات قليلة.
                </>
              )}
            </p>

            {/* ===== ملخص العملية ===== */}
            <div className="checkout-receipt">
              <div className="checkout-receipt__head">
                <span>ملخص العملية</span>
                <span className="checkout-receipt__ref">{paymentRef}</span>
              </div>

              <div className="checkout-receipt__section">
                <span className="checkout-receipt__title">الاشتراك</span>
                <div className="checkout-receipt__row">
                  <span>الباقة</span>
                  <strong>{subscriptionName}</strong>
                </div>
                <div className="checkout-receipt__row">
                  <span>دورة الفوترة</span>
                  <strong>{billingLabel}</strong>
                </div>
                <div className="checkout-receipt__row">
                  <span>تاريخ العملية</span>
                  <strong>{new Date().toLocaleDateString('ar-EG')}</strong>
                </div>
                {totals.saved > 0 && (
                  <div className="checkout-receipt__row is-saving">
                    <span>{isPlatformCheckout ? `خصم ${plan.discount}%` : 'التوفير'}</span>
                    <strong>−${totals.saved}</strong>
                  </div>
                )}
                <div className="checkout-receipt__row">
                  <span>ضريبة القيمة المضافة (7%) — مشمولة</span>
                  <strong>${formatMoney(totals.tax)}</strong>
                </div>
                {totals.serviceFee > 0 && (
                  <div className="checkout-receipt__row">
                    <span>رسوم الخدمة — مشمولة</span>
                    <strong>${formatMoney(totals.serviceFee)}</strong>
                  </div>
                )}
              </div>

              <div className="checkout-receipt__section">
                <span className="checkout-receipt__title">طريقة الدفع</span>
                <div className="checkout-receipt__row">
                  <span>الطريقة</span>
                  <strong>{METHODS.find((m) => m.id === method)?.label}</strong>
                </div>
                <div className="checkout-receipt__row">
                  <span>رسوم طريقة الدفع</span>
                  <strong>مشمولة ضمن السعر</strong>
                </div>
                {method === 'card' && (
                  <div className="checkout-receipt__row">
                    <span>البطاقة</span>
                    <strong dir="ltr" className="checkout-receipt__card">
                      {cardNetworkLabel} •••• •••• •••• {last4}
                    </strong>
                  </div>
                )}
                {method === 'paymera' && (
                  <div className="checkout-receipt__row">
                    <span>البطاقة</span>
                    <strong dir="ltr" className="checkout-receipt__card">
                      •••• •••• •••• {pmForm.number.replace(/\D/g, '').slice(-4) || '••••'}
                    </strong>
                  </div>
                )}
                {method === 'industpay' && (
                  <div className="checkout-receipt__row">
                    <span>الرصيد المتبقي</span>
                    <strong>${formatMoney(DEMO_WALLET_BALANCE - totals.total)}</strong>
                  </div>
                )}
              </div>

              <div className="checkout-receipt__section">
                <span className="checkout-receipt__title">عنوان الفوترة</span>
                <div className="checkout-receipt__addr">
                  <strong>{billTo.fullName || '—'}</strong>
                  {billTo.company && <span>{billTo.company}</span>}
                  <span>{billTo.email}</span>
                  {formattedPhone && <span dir="ltr">{formattedPhone}</span>}
                  <span>
                    {[billTo.address, billTo.city, billTo.country].filter(Boolean).join('، ')}
                  </span>
                </div>
              </div>

              <div className="checkout-receipt__total">
                <span>الإجمالي المدفوع</span>
                <strong>${totals.total}</strong>
              </div>
            </div>

            <div className="checkout-done__actions">
              <button type="button" className="checkout-btn checkout-btn--primary" onClick={downloadInvoice}>
                <DownloadIcon /> تحميل الفاتورة
              </button>
              <button type="button" className="checkout-btn" onClick={() => navigate(plansPagePath)}>
                {isPlatformCheckout ? 'صفحة الباقات' : 'صفحة الاشتراك'}
              </button>
              <button type="button" className="checkout-btn checkout-btn--ghost" onClick={() => navigate(isPlatformCheckout ? '/home' : '/chat')}>
                {isPlatformCheckout ? 'الصفحة الرئيسية' : 'فتح IndustChat'}
              </button>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    )
  }

  return (
    <div className="checkout-page" dir="rtl" style={{ '--ac1': plan.ac1, '--ac2': plan.ac2 }}>
      <SubBackground3D variant="light" withImage={false} />
      <SiteHeader />

      <WalletPaySheet
        wallet={walletSheet}
        stage={walletStage}
        amount={formatMoney(totals.total)}
        planName={plan.name}
        methodCardLabel={billingLabel}
        onConfirm={confirmWalletSheet}
        onCancel={cancelWalletSheet}
      />

      <main className="checkout-page__main">
        <div className="checkout-page__intro">
          <span className="checkout-page__pill">{isPlatformCheckout ? 'عضوية منصة Industmap' : 'إتمام الاشتراك'}</span>
          <h1 className="checkout-page__title">
            خطوة وحدة و<span>تصير معنا</span>
          </h1>

          {/* مؤشر الخطوات */}
          <div className="checkout-steps">
            <span className={`checkout-steps__item ${step >= 1 ? 'is-done' : ''}`}>
              <b>1</b> بيانات الفوترة
            </span>
            <span className="checkout-steps__line" />
            <span className={`checkout-steps__item ${step >= 2 ? 'is-done' : ''}`}>
              <b>2</b> إتمام الدفع
            </span>
          </div>
        </div>

        <form className="checkout-page__grid" onSubmit={step === 1 ? goNext : submit}>
          <div className="checkout-col reveal">
            {/* ============ الخطوة 1 ============ */}
            {step === 1 && (
              <>
                <section className="checkout-card">
                  <h2 className="checkout-card__title">
                    <span className="checkout-card__step">1</span> عنوان الفوترة
                  </h2>

                  <div className="checkout-cardform">
                    <label className="checkout-field checkout-field--full">
                      <span>الاسم الكامل *</span>
                      <input
                        type="text"
                        value={billTo.fullName}
                        onChange={(e) => setBillField('fullName', e.target.value)}
                        placeholder="مثال: أحمد محمد"
                      />
                    </label>
                    <label className="checkout-field">
                      <span>البريد الإلكتروني *</span>
                      <input
                        type="email"
                        dir="ltr"
                        value={billTo.email}
                        onChange={(e) => setBillField('email', e.target.value)}
                        placeholder="name@company.com"
                      />
                    </label>
                    <label className="checkout-field">
                      <span>رقم الهاتف</span>
                      <div className="checkout-phone-field" dir="ltr" ref={phoneCountryRef}>
                        <button
                          type="button"
                          className={`checkout-phone-field__country ${phoneCountryOpen ? 'is-open' : ''}`}
                          aria-expanded={phoneCountryOpen}
                          aria-label="اختيار دولة رقم الهاتف"
                          onClick={() => {
                            setPhoneCountryOpen((isOpen) => !isOpen)
                            setPhoneCountrySearch('')
                          }}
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
                              {filteredPhoneCountries.length ? filteredPhoneCountries.map((country) => (
                                <button
                                  type="button"
                                  key={country.name}
                                  className={country.name === phoneCountryName ? 'is-selected' : ''}
                                  onClick={() => {
                                    setBillTo((current) => ({
                                      ...current,
                                      phone: formatNationalPhone(current.phone, country),
                                    }))
                                    setPhoneCountryName(country.name)
                                    setPhoneCountryOpen(false)
                                    setPhoneCountrySearch('')
                                  }}
                                >
                                  <img src={country.flagSrc} alt="" />
                                  <span>{country.name}</span>
                                  <b dir="ltr">{country.dial}</b>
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
                          <img src={billingCountry.flagSrc} alt="" />
                          <span>{billingCountry.name}</span>
                          <i />
                        </button>
                        {billingCountryOpen && <div className="checkout-country-menu checkout-country-menu--billing" dir="rtl">
                          <div className="checkout-country-menu__search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg><input autoFocus value={billingCountrySearch} onChange={(event) => setBillingCountrySearch(event.target.value)} placeholder="ابحث عن دولة أو كود" /></div>
                          <div className="checkout-country-menu__list">{filteredBillingCountries.map((country) => <button type="button" key={country.name} className={country.name === billTo.country ? 'is-selected' : ''} onClick={() => { setBillTo((current) => ({ ...current, country: country.name })); setBillingCountryOpen(false); setBillingCountrySearch('') }}><img src={country.flagSrc} alt="" /><span>{country.name}</span></button>)}</div>
                        </div>}
                      </div>
                    </label>
                    <label className="checkout-field">
                      <span>المدينة *</span>
                      <input
                        type="text"
                        value={billTo.city}
                        onChange={(e) => setBillField('city', e.target.value)}
                        placeholder="مثال: دمشق"
                      />
                    </label>
                    <label className="checkout-field">
                      <span>اسم المنشأة <em>(اختياري)</em></span>
                      <input
                        type="text"
                        value={billTo.company}
                        onChange={(e) => setBillField('company', e.target.value)}
                        placeholder="مثال: شركة الأفق الصناعية"
                      />
                    </label>
                    <label className="checkout-field checkout-field--full">
                      <span>العنوان *</span>
                      <input
                        type="text"
                        value={billTo.address}
                        onChange={(e) => setBillField('address', e.target.value)}
                        placeholder="الشارع، المبنى، الطابق"
                      />
                    </label>
                  </div>
                </section>

                <section className="checkout-card">
                  <h2 className="checkout-card__title">
                    <span className="checkout-card__step">2</span> طريقة الدفع
                  </h2>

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
                        <span className="checkout-method__icon">
                          <m.Icon />
                        </span>
                        <span className="checkout-method__text">
                          <strong>
                            {m.label}
                            {m.badge && <span className={`checkout-method__badge ${m.disabled ? 'checkout-method__badge--soon' : ''}`}>{m.badge}</span>}
                          </strong>
                          <small>{m.hint}</small>
                          {m.id === 'ziina' && (
                            <span className="checkout-method__brands">
                              <span className="checkout-brand"><VisaLogo /></span>
                              <span className="checkout-brand"><MastercardLogo /></span>
                              <span className="checkout-brand"><AmexLogo /></span>
                              <span className="checkout-brand"><ApplePayLogo /></span>
                              <span className="checkout-brand"><GooglePayLogo /></span>
                            </span>
                          )}
                        </span>
                        <span className="checkout-method__radio" />
                      </button>
                    ))}
                  </div>
                </section>
              </>
            )}

            {/* ============ الخطوة 2 ============ */}
            {step === 2 && (
              <section className={`checkout-card ${busy ? 'is-locked' : ''}`}>
                <div className="checkout-card__head">
                  <h2 className="checkout-card__title">
                    <span className="checkout-card__step">3</span>
                    {method === 'ziina' ? 'الدفع عبر Ziina' : method === 'card' ? 'بيانات البطاقة' : method === 'industpay' ? 'الدفع من المحفظة' : 'تفاصيل التحويل'}
                  </h2>
                  {!busy && (
                    <button type="button" className="checkout-back" onClick={() => setStep(1)}>
                      <BackArrow /> تعديل البيانات
                    </button>
                  )}
                </div>

                {/* --- محافظ الأجهزة (Apple/Google/Samsung Pay) --- */}
                {method === 'card' && !busy && wallets.length > 0 && (
                  <div className="checkout-wallets">
                    <div className="checkout-wallets__btns">
                      {wallets.map((w) => (
                        <button
                          type="button"
                          key={w.id}
                          className={`checkout-walletbtn checkout-walletbtn--${w.id}`}
                          onClick={() => payWithWallet(w)}
                        >
                          <WalletGlyph kind={w.id} />
                        </button>
                      ))}
                    </div>
                    <div className="checkout-wallets__or">
                      <span>أو ادفع بالبطاقة</span>
                    </div>
                  </div>
                )}

                {/* --- بطاقة ائتمانية --- */}
                {method === 'card' && (
                  <div className={`checkout-payzone ${busy ? 'is-busy' : ''} ${payState === 'failed' ? 'is-failed' : ''}`}>
                    <PaymentCard
                      number={cardForm.number}
                      name={cardForm.name}
                      expiry={cardForm.expiry}
                      cvv={cardForm.cvv}
                      focused={focusedField}
                      status={payState}
                    />

                    <div className={`checkout-cardform checkout-cardform--pay ${busy ? 'is-hidden' : ''}`} dir="ltr">
                      <label className="checkout-field checkout-field--full">
                        <span>رقم البطاقة</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="0000 0000 0000 0000"
                          value={cardForm.number}
                          disabled={busy}
                          onFocus={() => onFieldFocus('number')}
                          onBlur={onFieldBlur}
                          onChange={(e) => setCardField('number', e.target.value)}
                        />
                      </label>
                      <label className="checkout-field checkout-field--full">
                        <span>الاسم على البطاقة</span>
                        <input
                          type="text"
                          autoComplete="off"
                          placeholder="NAME AS SHOWN ON CARD"
                          value={cardForm.name}
                          disabled={busy}
                          onFocus={() => onFieldFocus('name')}
                          onBlur={onFieldBlur}
                          onChange={(e) => setCardField('name', e.target.value)}
                        />
                      </label>
                      <label className="checkout-field">
                        <span>تاريخ الانتهاء</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="MM / YY"
                          value={cardForm.expiry}
                          disabled={busy}
                          onFocus={() => onFieldFocus('expiry')}
                          onBlur={onFieldBlur}
                          onChange={(e) => setCardField('expiry', e.target.value)}
                        />
                      </label>
                      <label className="checkout-field">
                        <span>CVV</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="CVV"
                          value={cardForm.cvv}
                          disabled={busy}
                          onFocus={() => onFieldFocus('cvv')}
                          onBlur={onFieldBlur}
                          onChange={(e) => setCardField('cvv', e.target.value)}
                        />
                      </label>
                    </div>

                    {!busy && (
                      <span className="checkout-secure">
                        <ShieldIcon /> نموذج تجريبي — بالإطلاق الدفع بيتم بصفحة Stripe الآمنة وما منخزّن أي بيانات بطاقة
                      </span>
                    )}
                  </div>
                )}

                {method === 'ziina' && (
                  <div className="checkout-ziina">
                    <ZiinaIcon />
                    <h3>الدفع الآمن عبر Ziina</h3>
                    <p>عند التأكيد سيتم تحويلك إلى صفحة Ziina لإتمام الدفع.</p>
                    <div className="checkout-ziina__amount">
                      <strong>{totals.totalAed.toFixed(2)} د.إ</strong>
                      <span>ما يعادل ${totals.total.toFixed(2)}</span>
                    </div>
                    <p className="checkout-ziina__notice">بوابة الدفع متاحة حالياً بالدرهم الإماراتي فقط.</p>
                    {paymentError && <p className="checkout-payment-error" role="alert">{paymentError}</p>}
                  </div>
                )}

                {/* --- Paymera (بطاقة بنكية سورية) --- */}
                {method === 'paymera' && (
                  <div className={`checkout-payzone ${busy ? 'is-busy' : ''}`}>
                    <PaymentCard
                      brand="paymera"
                      number={pmForm.number}
                      name={pmForm.name}
                      expiry={pmForm.expiry}
                      cvv={pmForm.pin}
                      focused={focusedField}
                      status={payState}
                    />

                    <div className={`checkout-cardform ${busy ? 'is-hidden' : ''}`} dir="ltr">
                      <label className="checkout-field checkout-field--full">
                        <span>رقم البطاقة</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="0000 0000 0000 0000"
                          value={pmForm.number}
                          disabled={busy}
                          onFocus={() => onFieldFocus('number')}
                          onBlur={onFieldBlur}
                          onChange={(e) => setPmField('number', e.target.value)}
                        />
                      </label>
                      <label className="checkout-field checkout-field--full">
                        <span>اسم حامل البطاقة</span>
                        <input
                          type="text"
                          autoComplete="off"
                          placeholder="الاسم كما يظهر على البطاقة"
                          value={pmForm.name}
                          disabled={busy}
                          onFocus={() => onFieldFocus('name')}
                          onBlur={onFieldBlur}
                          onChange={(e) => setPmField('name', e.target.value)}
                        />
                      </label>
                      <label className="checkout-field">
                        <span>تاريخ الانتهاء</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="MM / YY"
                          value={pmForm.expiry}
                          disabled={busy}
                          onFocus={() => onFieldFocus('expiry')}
                          onBlur={onFieldBlur}
                          onChange={(e) => setPmField('expiry', e.target.value)}
                        />
                      </label>
                      <label className="checkout-field">
                        <span>الرقم السري / PIN</span>
                        <input
                          type="password"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="PIN (4–6 أرقام)"
                          value={pmForm.pin}
                          disabled={busy}
                          onFocus={() => onFieldFocus('cvv')}
                          onBlur={onFieldBlur}
                          onChange={(e) => setPmField('pin', e.target.value)}
                        />
                      </label>
                    </div>

                    {!busy && (
                      <span className="checkout-secure">
                        <ShieldIcon /> نموذج تجريبي — بالإطلاق البيانات بتنرسل مباشرة لبوابة Paymera عبر الـ API
                      </span>
                    )}
                  </div>
                )}

                {/* --- IndustPay --- */}
                {method === 'industpay' && (
                  <div className="checkout-details checkout-details--industpay">
                    <div className="checkout-wallet">
                      <div className="checkout-wallet__row">
                        <span>رصيدك المتاح بـ IndustPay</span>
                        <strong>${formatMoney(DEMO_WALLET_BALANCE)}</strong>
                      </div>
                      {DEMO_WALLET_BALANCE >= totals.total ? (
                        <div className="checkout-wallet__row checkout-wallet__row--ok">
                          <span>رح ينخصم ${formatMoney(totals.total)} — بيتبقى معك</span>
                          <strong>${formatMoney(DEMO_WALLET_BALANCE - totals.total)}</strong>
                        </div>
                      ) : (
                        <p className="checkout-wallet__insufficient">
                          رصيدك ما بيكفي لهالباقة — بتقدر تشحن محفظتك أو تختار طريقة دفع تانية.
                        </p>
                      )}
                    </div>
                    <span className="checkout-secure">
                      <ShieldIcon /> رصيد تجريبي — الحقيقي بينقرأ من محفظتك بعد إطلاق IndustPay
                    </span>
                  </div>
                )}

                {/* --- تحويل بنكي / شام كاش --- */}
                {(method === 'bank' || method === 'sham') && (
                  <>
                    {/* QR شام كاش + رقم الحساب */}
                    {method === 'sham' && (
                      <div className="checkout-qr">
                        <p className="checkout-qr__hint">
                          امسح الرمز من تطبيق شام كاش، أو انسخ رقم الحساب واستخدمه بالتحويل اليدوي.
                        </p>

                        <div className="checkout-qr__img">
                          <img src={shamCashQR} alt="رمز QR لحساب شام كاش" />
                        </div>

                        <span className="checkout-qr__label">رقم الحساب</span>
                        <div className="checkout-qr__acc">
                          <code dir="ltr">{SHAM_ACCOUNT}</code>
                          <button type="button" onClick={() => copy(SHAM_ACCOUNT, 'sham')}>
                            {copied === 'sham' ? '✓ تم النسخ' : 'نسخ'}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="checkout-details">
                      {(method === 'bank' ? BANK_DETAILS : SHAM_DETAILS).map((d) => (
                        <div className="checkout-details__row" key={d.label}>
                          <span className="checkout-details__label">{d.label}</span>
                          <span className="checkout-details__value">
                            {d.value}
                            <button type="button" onClick={() => copy(d.value, d.label)}>
                              {copied === d.label ? 'تم النسخ' : 'نسخ'}
                            </button>
                          </span>
                        </div>
                      ))}

                      <div className="checkout-details__row checkout-details__row--ref">
                        <span className="checkout-details__label">الكود المرجعي (مهم)</span>
                        <span className="checkout-details__value">
                          {paymentRef}
                          <button type="button" onClick={() => copy(paymentRef, 'ref')}>
                            {copied === 'ref' ? 'تم النسخ' : 'نسخ'}
                          </button>
                        </span>
                      </div>

                      <p className="checkout-details__note">
                        اكتب الكود المرجعي <strong>{paymentRef}</strong> بملاحظة/بيان التحويل، حوّل المبلغ، ثم ارفع
                        صورة الإيصال بالأسفل — منتأكد التحويل ومنفعّل الباقة.
                      </p>
                    </div>

                    <label className={`checkout-upload ${receipt ? 'has-file' : ''}`}>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(e) => setReceipt(e.target.files?.[0] ?? null)}
                      />
                      <span className="checkout-upload__icon">
                        <UploadIcon />
                      </span>
                      <span className="checkout-upload__text">
                        {receipt ? (
                          <>
                            <strong>{receipt.name}</strong>
                            <small>اضغط لتغيير الملف</small>
                          </>
                        ) : (
                          <>
                            <strong>ارفع صورة الإيصال</strong>
                            <small>PNG أو JPG أو PDF — حتى 10MB</small>
                          </>
                        )}
                      </span>
                    </label>
                  </>
                )}
              </section>
            )}
          </div>

          {/* ===== ملخص الطلب ===== */}
          <aside className="checkout-summary reveal" style={{ '--d': '0.12s' }}>
            <div className={`checkout-summary__inner ${step === 2 ? 'checkout-summary__inner--compact' : ''}`}>
              {step === 1 && (
                <>
                  <span className="checkout-summary__plan-name">{plan.name}</span>
                  <p className="checkout-summary__tagline">{plan.tagline}</p>

                  <div className="checkout-summary__price">
                    <span className="checkout-summary__cur">{method === 'ziina' ? 'د.إ' : '$'}</span>
                    {method === 'ziina'
                      ? <span className="checkout-summary__num">{totals.totalAed.toFixed(2)}</span>
                      : <AnimatedAmount value={totals.total} className="checkout-summary__num" />}
                    <span className="checkout-summary__period">{billing === 'monthly' ? '/شهرياً' : '/سنوياً'}</span>
                  </div>

                  {method === 'ziina' && <p className="checkout-summary__usd-equivalent">${totals.total.toFixed(2)} شامل رسوم Ziina</p>}

                  {isPlatformCheckout && totals.saved > 0 && (
                    <p className="checkout-summary__offer">
                      <span>خصم {plan.discount}%</span>
                      <del>${totals.subtotal.toLocaleString('en-US')}</del>
                    </p>
                  )}

                  <span className="checkout-summary__divider" />
                </>
              )}

              <div className="checkout-summary__rows">
                <div>
                  <span>الباقة</span>
                  <span>{step === 1 ? plan.name : `${plan.name} · ${billingLabel}`}</span>
                </div>
                {step === 1 && (
                  <div>
                    <span>الدورة</span>
                    <span>{billingLabel}</span>
                  </div>
                )}
                {step === 1 && totals.saved > 0 && (
                  <div className="is-saving">
                    <span>{isPlatformCheckout ? `خصم ${plan.discount}%` : 'التوفير'}</span>
                    <span>−${totals.saved}</span>
                  </div>
                )}
                <div>
                  <span>طريقة الدفع</span>
                  <span>{METHODS.find((m) => m.id === method)?.label}</span>
                </div>
              </div>

              {step === 1 && (
                <>
                  {isPlatformCheckout && plan.features?.length > 0 && (
                    <ul className="checkout-summary__features">
                      {plan.features.map((feature) => <li key={feature}>{feature}</li>)}
                    </ul>
                  )}

                  {/* تغيير الدورة بيصير بصفحة الاشتراك فقط */}
                  <p className="checkout-summary__locked">
                    لتغيير الباقة أو دورة الفوترة، ارجع{' '}
                    <a href="#" onClick={(e) => { e.preventDefault(); navigate(plansPagePath) }}>
                      لصفحة الباقات
                    </a>
                  </p>
                </>
              )}

              <div className="checkout-cost-breakdown" aria-label="تفاصيل تكلفة الاشتراك">
                <div className="checkout-cost-breakdown__head">
                  <span>تفاصيل التكلفة</span>
                  <small>تُحدَّث تلقائياً</small>
                </div>
                <div className="checkout-cost-breakdown__row">
                  <span>قيمة الاشتراك قبل الضرائب والرسوم</span>
                  <strong>${formatMoney(totals.baseAmount)}</strong>
                </div>
                <div className="checkout-cost-breakdown__row">
                  <span>ضريبة القيمة المضافة (7%) — مشمولة</span>
                  <strong>${formatMoney(totals.tax)}</strong>
                </div>
                {totals.serviceFee > 0 && (
                  <div className="checkout-cost-breakdown__row">
                    <span>رسوم الخدمة — مشمولة</span>
                    <strong>${formatMoney(totals.serviceFee)}</strong>
                  </div>
                )}
                <div className="checkout-cost-breakdown__row">
                  <span>رسوم {METHODS.find((item) => item.id === method)?.label}</span>
                  <strong>{method === 'ziina' ? `$${totals.paymentFee.toFixed(2)} (2.75%)` : 'مشمولة ضمن السعر'}</strong>
                </div>
                {totals.saved > 0 && (
                  <div className="checkout-cost-breakdown__row is-discount">
                    <span>{isPlatformCheckout ? `خصم الباقة (${plan.discount}%)` : 'خصم الاشتراك السنوي'}</span>
                    <strong>−${formatMoney(totals.saved)}</strong>
                  </div>
                )}
                <p>{method === 'ziina' ? 'بوابة الدفع متاحة حالياً بالدرهم الإماراتي فقط، ويشمل الإجمالي رسوم Ziina.' : 'السعر المعروض نهائي ويشمل الضريبة ورسوم الخدمة ورسوم طريقة الدفع؛ لا تُضاف أي مبالغ عند التأكيد.'}</p>
              </div>

              <span className="checkout-summary__divider" />

              <div className="checkout-summary__total">
                <span>الإجمالي</span>
                {method === 'ziina' ? (
                  <strong className="checkout-summary__ziina-total">
                    <span>{totals.totalAed.toFixed(2)} د.إ</span>
                    <small>${totals.total.toFixed(2)}</small>
                  </strong>
                ) : <strong>${formatMoney(totals.total)}</strong>}
              </div>

              <button
                type="submit"
                className="checkout-btn checkout-btn--primary"
                disabled={
                  (step === 1 && !step1Valid) ||
                  busy ||
                  (step === 2 && method === 'card' && !cardValid) ||
                  (step === 2 && method === 'paymera' && !pmValid)
                }
              >
                {step === 1 ? 'التالي' : payState === 'processing' ? 'جاري التحويل إلى Ziina...' : method === 'ziina' ? 'الدفع عبر Ziina' : 'تأكيد الاشتراك'}
              </button>

              <span className="checkout-secure checkout-secure--center">
                <ShieldIcon /> بتقدر تلغي الاشتراك وقت ما بدك
              </span>
            </div>
          </aside>
        </form>
      </main>

      <SiteFooter />
    </div>
  )
}

export default Checkout
