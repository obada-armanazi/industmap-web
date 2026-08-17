import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import AuthLayout from './AuthLayout'
import signUpImage from '../../assets/web-photos/signUp.png'
import { GoogleIcon, AppleIcon, FacebookIcon, MailIcon, CheckCircleIcon } from '../../components/Icons/Icons'
import { setUser, setToken } from '../../store/slices/authSlice'
import AppLoader from '../../components/AppLoader/AppLoader'
import './Auth.css'

// الأوضاع الصالحة لمعامل ?mode= بالرابط — هيك صفحات استعادة كلمة المرور
// قابلة للربط المباشر (مثلاً رابط إعادة التعيين المرسل بالإيميل لاحقاً من الباك اند)
const VALID_MODES = ['signup', 'login', 'otp', 'forgot', 'checkEmail', 'reset', 'resetSuccess']

// n8n workflow حقيقي بيرسل إيميل استعادة كلمة المرور فعلياً عبر Gmail
// (نفس نمط CHAT_ENDPOINT بـ useExpertChat.js)
const FORGOT_PASSWORD_ENDPOINT = 'https://n8n.teknovex.io/webhook/industmap/forgot-password'

// ما في باك إند حقيقي هلق (ولا قاعدة بيانات مستخدمين) — لهيك الدخول/الحساب مقفول
// على حساب رسمي واحد بس، مسجّل هون مباشرة بالكود، بدل ما أي بيانات عشوائية تنعتبر
// حساب صحيح. أي محاولة دخول أو تسجيل برقم/كلمة مرور غير هدول بترفض برسالة خطأ واضحة.
const AUTHORIZED_ACCOUNT = {
  name: 'عبادة',
  countryCode: 'ae',
  dial: '+971',
  phoneDigits: '509876543', // +971 50 987 6543
  password: 'Obada2026!',
}

// رمز تحقق (OTP) عشوائي من 6 أرقام — بيتولّد من جديد بكل مرة يوصل المستخدم لخطوة
// التحقق (مش رقم ثابت متل قبل)، لأنو ما في مزوّد SMS حقيقي مربوط لسا منعرضه بالشاشة
// كبديل مؤقت (بدل ما يوصل فعلياً برسالة نصية)
const generateOtpCode = () => String(Math.floor(100000 + Math.random() * 900000))

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const Field = ({ label, className = '', type = 'text', passwordRules = false, value = '', onFocus, onBlur, ...rest }) => {
  const [isVisible, setIsVisible] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const isPassword = type === 'password'
  const rules = [
    { label: '8 أحرف على الأقل', pass: value.length >= 8 },
    { label: 'حرف إنجليزي كبير واحد على الأقل', pass: /[A-Z]/.test(value) },
    { label: 'حرف إنجليزي صغير واحد على الأقل', pass: /[a-z]/.test(value) },
    { label: 'رقم واحد على الأقل', pass: /\d/.test(value) },
    { label: 'رمز خاص مثل ! @ # $', pass: /[^A-Za-z0-9]/.test(value) },
  ]
  return (
    <label className={`auth-field ${className}`}>
      <span className="auth-field__label">{label}</span>
      <span className="auth-field__control">
        <input className="auth-field__input" type={isPassword && isVisible ? 'text' : type} value={value} onFocus={(event) => { setIsFocused(true); onFocus?.(event) }} onBlur={(event) => { setIsFocused(false); onBlur?.(event) }} {...rest} />
        {isPassword && <button type="button" className="auth-field__visibility" aria-label={isVisible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} onClick={() => setIsVisible((visible) => !visible)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.7" />{isVisible && <path d="m4 4 16 16" />}</svg>
        </button>}
      </span>
      {isPassword && passwordRules && isFocused && (
        <div className="auth-password-rules" aria-live="polite">
          {rules.map((rule) => <span className={rule.pass ? 'is-valid' : ''} key={rule.label}><i>{rule.pass ? '✓' : '•'}</i>{rule.label}</span>)}
        </div>
      )}
    </label>
  )
}

const circleFlag = (code) => `https://hatscripts.github.io/circle-flags/flags/${code}.svg`
const PHONE_COUNTRIES = [
  { name: 'سوريا', code: 'sy', dial: '+963', groups: [3, 3, 3], placeholder: '944 123 456' },
  { name: 'السعودية', code: 'sa', dial: '+966', groups: [2, 3, 4], placeholder: '50 123 4567' },
  { name: 'الإمارات', code: 'ae', dial: '+971', groups: [2, 3, 4], placeholder: '50 123 4567' },
  { name: 'مصر', code: 'eg', dial: '+20', groups: [2, 4, 4], placeholder: '10 1234 5678' },
  { name: 'البحرين', code: 'bh', dial: '+973', groups: [4, 4], placeholder: '3600 1234' },
  { name: 'الأردن', code: 'jo', dial: '+962', groups: [1, 4, 4], placeholder: '7 9012 3456' },
  { name: 'الكويت', code: 'kw', dial: '+965', groups: [4, 4], placeholder: '5000 1234' },
  { name: 'قطر', code: 'qa', dial: '+974', groups: [4, 4], placeholder: '3312 3456' },
]

const formatPhone = (value, country) => {
  const digits = value.replace(/\D/g, '').slice(0, country.groups.reduce((total, size) => total + size, 0))
  let cursor = 0
  return country.groups.map((size) => {
    const part = digits.slice(cursor, cursor + size)
    cursor += size
    return part
  }).filter(Boolean).join(' ')
}

const PhoneField = ({ value, onChange, country, onCountryChange, required = false }) => {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef(null)
  const countries = PHONE_COUNTRIES.filter((item) => !search || item.name.includes(search) || item.dial.includes(search))
  useEffect(() => {
    const close = (event) => { if (!ref.current?.contains(event.target)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  return (
    <label className="auth-field">
      <span className="auth-field__label">رقم الهاتف</span>
      <div className="auth-phone" dir="ltr" ref={ref}>
        <button type="button" className={`auth-phone__country ${open ? 'is-open' : ''}`} onClick={() => { setOpen((current) => !current); setSearch('') }} aria-expanded={open} aria-label="اختيار رمز الدولة">
          <img src={circleFlag(country.code)} alt="" />
          <b>{country.dial}</b><i />
        </button>
        {open && (
          <div className="auth-country-menu" dir="rtl">
            <div className="auth-country-menu__search"><input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث عن دولة أو كود" /><span>⌕</span></div>
            <div className="auth-country-menu__list">
              {countries.map((item) => <button type="button" key={item.code} onClick={() => { onCountryChange(item); onChange(formatPhone(value, item)); setOpen(false) }}><img src={circleFlag(item.code)} alt="" /><span>{item.name}</span><b dir="ltr">{item.dial}</b></button>)}
            </div>
          </div>
        )}
        <input type="tel" required={required} inputMode="numeric" value={value} maxLength={country.groups.reduce((total, size) => total + size, 0) + country.groups.length - 1} onChange={(e) => onChange(formatPhone(e.target.value, country))} placeholder={country.placeholder} />
      </div>
    </label>
  )
}

// خيارات تسجيل الدخول عن طريق جهة خارجية — تظهر تحت زر الإرسال بنموذجي إنشاء الحساب وتسجيل الدخول
const SocialLogin = () => (
  <div className="auth-social">
    <div className="auth-social__divider">
      <span>أو تابع عن طريق</span>
    </div>
    <div className="auth-social__row">
      <button type="button" className="auth-social__btn" aria-label="الدخول عبر جوجل">
        <GoogleIcon size={22} />
      </button>
      <button type="button" className="auth-social__btn" aria-label="الدخول عبر آبل">
        <AppleIcon size={22} />
      </button>
      <button type="button" className="auth-social__btn" aria-label="الدخول عبر فيسبوك">
        <FacebookIcon size={22} />
      </button>
    </div>
  </div>
)

// مفتاح تبديل واحد (segmented control) بدل زر بارز + رابط باهت — أنضف وأوضح بصرياً
const TopNav = ({ mode, onSwitch }) => (
  <div className="auth-toggle">
    <button
      type="button"
      className={`auth-toggle__btn ${mode === 'login' ? 'is-active' : ''}`}
      onClick={() => onSwitch('login')}
    >
      تسجيل الدخول
    </button>
    <button
      type="button"
      className={`auth-toggle__btn ${mode === 'signup' ? 'is-active' : ''}`}
      onClick={() => onSwitch('signup')}
    >
      إنشاء حساب
    </button>
  </div>
)

/**
 * Full authentication flow: sign up, log in, forgot password, check-email
 * confirmation, reset password, and reset-success — matching the Auth
 * section of the Figma file (node 4:5645, desktop frames).
 */
const Auth = () => {
  const [params, setParams] = useSearchParams()
  const initialMode = VALID_MODES.includes(params.get('mode')) ? params.get('mode') : 'signup'
  const [mode, setModeState] = useState(initialMode)
  const [email, setEmail] = useState('')
  const [facilityName, setFacilityName] = useState('')
  const [phone, setPhone] = useState('')
  // افتراضي على دولة الحساب الرسمي (الإمارات +971) — هيك ما في خطوة إضافية لازم
  // يبدّل رمز الدولة يدوياً حتى يقدر يدخل بحسابه هو
  const [phoneCountry, setPhoneCountry] = useState(
    PHONE_COUNTRIES.find((c) => c.code === AUTHORIZED_ACCOUNT.countryCode) || PHONE_COUNTRIES[0]
  )
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [authError, setAuthError] = useState('')
  const [otp, setOtp] = useState('')
  const [otpCode, setOtpCode] = useState('') // الرمز الصحيح الحالي — بيتغيّر بكل محاولة تحقق
  const [otpStatus, setOtpStatus] = useState('idle')
  const [authTransition, setAuthTransition] = useState(false)
  const otpInputRefs = useRef([])
  const [pendingAuth, setPendingAuth] = useState('signup')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [resetError, setResetError] = useState('')
  const [sendingResetLink, setSendingResetLink] = useState(false)
  const [forgotError, setForgotError] = useState('')
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const requestedRedirect = params.get('redirect')
  const redirectPath = requestedRedirect?.startsWith('/account/checkout') ? requestedRedirect : '/home'

  // Do not let a fresh visitor bypass the platform tour by opening /auth directly.
  useEffect(() => {
    const protectedModes = ['forgot', 'checkEmail', 'reset', 'resetSuccess', 'otp']
    const currentMode = params.get('mode')
    const hasSession = Boolean(window.localStorage.getItem('token'))
    const hasSeenTour = window.localStorage.getItem('industmap-platform-tour-completed') === '1'
    if (!hasSession && !hasSeenTour && !protectedModes.includes(currentMode)) {
      const query = requestedRedirect ? `?redirect=${encodeURIComponent(requestedRedirect)}` : ''
      navigate(`/welcome${query}`, { replace: true })
    }
    // This check is only needed when the authentication page first mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // منحدّث رابط الصفحة (?mode=...) مع كل تبديل — هيك أي شاشة (نسيت كلمة المرور،
  // تفقد بريدك، تعيين كلمة مرور جديدة، تم التغيير بنجاح) قابلة للفتح مباشرة
  // برابط، مش بس عن طريق الضغط جوا الصفحة.
  const setMode = (next) => {
    setModeState(next)
    const nextParams = next === 'signup' ? {} : { mode: next }
    if (requestedRedirect) nextParams.redirect = requestedRedirect
    setParams(nextParams, { replace: true })
  }

  // لو المستخدم فتح رابط فيه ?mode=... مباشرة (مثلاً رابط من إيميل استعادة كلمة المرور لاحقاً)
  useEffect(() => {
    const urlMode = params.get('mode')
    if (urlMode && VALID_MODES.includes(urlMode) && urlMode !== mode) {
      setModeState(urlMode)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ما في باك إند حقيقي هلق — منحاكي تسجيل الدخول/الحساب محلياً (mock token) لحتى الهيدر يعرض صورة الحساب
  const signIn = (e) => {
    e.preventDefault()
    const mockToken = 'mock-token'
    dispatch(
      setUser({
        name: facilityName || (email ? email.split('@')[0] : 'مستخدم'),
        email,
      })
    )
    dispatch(setToken(mockToken))
    localStorage.setItem('token', mockToken)
    navigate('/home')
  }

  // بيبعت طلب حقيقي لـ n8n (Gmail) حتى يوصل إيميل استعادة كلمة المرور فعلياً —
  // مش مجرد محاكاة محلية. origin منمرره حتى الرابط جوا الإيميل يرجع لنفس مكان تشغيل الموقع
  // (localhost وقت التطوير، ودومين المنصة الحقيقي بعد النشر).
  const beginPhoneVerification = (event, source) => {
    event.preventDefault()
    if (!phone.trim()) return setAuthError('أدخل رقم الهاتف أولاً')
    if (source === 'signup') {
      if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) return setAuthError('يرجى استيفاء جميع متطلبات كلمة المرور')
      if (password !== confirmPassword) return setAuthError('كلمتا المرور غير متطابقتين')
      if (!acceptedTerms) return setAuthError('يجب الموافقة على الشروط والأحكام للمتابعة')
    }

    // ما في غير حساب رسمي واحد مسموح يدخل — أي رقم هاتف أو كلمة مرور غير هدول
    // بترفض هون فوراً، قبل حتى ما توصل لخطوة رمز التحقق.
    const enteredDigits = phone.replace(/\D/g, '')
    const isAuthorized =
      phoneCountry.dial === AUTHORIZED_ACCOUNT.dial &&
      enteredDigits === AUTHORIZED_ACCOUNT.phoneDigits &&
      password === AUTHORIZED_ACCOUNT.password
    if (!isAuthorized) {
      return setAuthError(
        source === 'signup'
          ? 'التسجيل غير متاح حالياً — هذه المنصة مخصصة لحساب رسمي واحد فقط.'
          : 'رقم الهاتف أو كلمة المرور غير صحيحة.'
      )
    }

    setAuthError('')
    setOtp('')
    setOtpStatus('idle')
    setOtpCode(generateOtpCode())
    setPendingAuth(source)
    setMode('otp')
  }

  const completePhoneVerification = (event) => {
    event.preventDefault()
    if (otp !== otpCode) return setAuthError('رمز التحقق غير صحيح. استخدم الرمز الظاهر أدناه.')
    if (otpStatus !== 'idle') return
    setAuthError('')
    setOtpStatus('verifying')
    window.setTimeout(() => {
      setOtpStatus('success')
      window.setTimeout(() => {
        setAuthTransition(true)
        window.setTimeout(() => {
          const mockToken = 'mock-token'
          dispatch(setUser({
            name: AUTHORIZED_ACCOUNT.name,
            email: email || `${phone.replace(/\D/g, '')}@phone.industmap.local`,
            phone: `${phoneCountry.dial} ${phone}`,
          }))
          dispatch(setToken(mockToken))
          localStorage.setItem('token', mockToken)
          navigate(redirectPath)
        }, 360)
      }, 430)
    }, 850)
  }

  const updateOtpDigit = (index, rawValue) => {
    const incoming = rawValue.replace(/\D/g, '').slice(0, 6)
    const digits = otp.padEnd(6, ' ').split('')
    if (incoming.length > 1) {
      incoming.split('').forEach((digit, offset) => { if (index + offset < 6) digits[index + offset] = digit })
    } else {
      digits[index] = incoming || ' '
    }
    const nextOtp = digits.join('').trimEnd()
    setOtp(nextOtp)
    setAuthError('')
    setOtpStatus('idle')
    const nextIndex = incoming.length > 1 ? Math.min(index + incoming.length, 5) : Math.min(index + 1, 5)
    if (incoming) window.setTimeout(() => otpInputRefs.current[nextIndex]?.focus(), 0)
  }

  const handleOtpKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !otp[index] && index > 0) {
      event.preventDefault()
      const digits = otp.padEnd(6, ' ').split('')
      digits[index - 1] = ' '
      setOtp(digits.join('').trimEnd())
      otpInputRefs.current[index - 1]?.focus()
    }
    if (event.key === 'ArrowLeft' && index < 5) otpInputRefs.current[index + 1]?.focus()
    if (event.key === 'ArrowRight' && index > 0) otpInputRefs.current[index - 1]?.focus()
  }

  const sendResetLink = async () => {
    if (!email.trim()) {
      setForgotError('لازم تدخل بريدك الإلكتروني أولاً')
      return
    }
    setSendingResetLink(true)
    setForgotError('')
    try {
      const res = await fetch(FORGOT_PASSWORD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), origin: window.location.origin }),
      })
      if (!res.ok) throw new Error('request-failed')
      setMode('checkEmail')
    } catch {
      setForgotError('تعذّر إرسال الإيميل حالياً — تأكد من اتصالك بالإنترنت وحاول مرة ثانية')
    } finally {
      setSendingResetLink(false)
    }
  }

  return (
    <AuthLayout topNav={<TopNav mode={mode} onSwitch={setMode} />} video={signUpImage}>
      {mode === 'signup' && (
        <form className="auth-form auth-form--grid" onSubmit={(event) => beginPhoneVerification(event, 'signup')}>
          <h1 className="auth-heading auth-heading--gradient">أنشئ حسابك الصناعي</h1>
          <p className="auth-subtext">ابدأ بخطوة واحدة، ثم أكّد رقم هاتفك لحماية حسابك.</p>
          <Field label="الاسم الكامل" placeholder="مثال: أحمد محمد" value={facilityName} onChange={(event) => setFacilityName(event.target.value)} required />
          <PhoneField value={phone} onChange={setPhone} country={phoneCountry} onCountryChange={setPhoneCountry} required />
          <Field className="auth-field--full" label="كلمة المرور" type="password" passwordRules placeholder="8 أحرف على الأقل" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <Field className="auth-field--full" label="تأكيد كلمة المرور" type="password" placeholder="أعد كتابة كلمة المرور" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
          <label className="auth-checkbox auth-checkbox--terms">
            <input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} />
            <span>أوافق على <Link to="/terms">الشروط والأحكام</Link> وسياسة الخصوصية.</span>
          </label>
          {authError && <p className="auth-field-error">{authError}</p>}
          <button type="submit" className="auth-btn auth-btn--full"><span>إنشاء حساب</span><ArrowIcon /></button>
          <div className="auth-form__footer">
            <p className="auth-footnote">لديك حساب بالفعل؟ <button type="button" className="auth-link auth-link--inline" onClick={() => setMode('login')}>تسجيل الدخول</button></p>
            <Link to="/home" className="auth-guest-link">متابعة كزائر</Link>
          </div>
        </form>
      )}

      {mode === 'login' && (
        <form className="auth-form" onSubmit={(event) => beginPhoneVerification(event, 'login')}>
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">تسجيل الدخول</h1>
          <p className="auth-subtext">أدخل رقم هاتفك وكلمة المرور، ثم أكّد هويتك برمز تحقق سريع.</p>
          <PhoneField value={phone} onChange={setPhone} country={phoneCountry} onCountryChange={setPhoneCountry} required />
          <Field label="كلمة المرور" type="password" placeholder="أدخل كلمة المرور" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <div className="auth-row"><label className="auth-checkbox"><input type="checkbox" /><span>تذكرني على هذا الجهاز</span></label><button type="button" className="auth-link auth-link--muted" onClick={() => setMode('forgot')}>نسيت كلمة المرور؟</button></div>
          {authError && <p className="auth-field-error">{authError}</p>}
          <button type="submit" className="auth-btn auth-btn--full"><span>متابعة</span><ArrowIcon /></button>
          <div className="auth-form__footer">
            <p className="auth-footnote">ليس لديك حساب؟ <button type="button" className="auth-link auth-link--inline" onClick={() => setMode('signup')}>إنشاء حساب جديد</button></p>
            <Link to="/home" className="auth-guest-link">متابعة كزائر</Link>
          </div>
        </form>
      )}

      {mode === 'otp' && (
        <form className="auth-form auth-form--centered auth-otp" onSubmit={completePhoneVerification}>
          <div className="auth-illustration" aria-hidden="true">✓</div>
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">تأكيد رقم الهاتف</h1>
          <p className="auth-subtext">أدخل رمز التحقق المرسل إلى <b dir="ltr">{phoneCountry.dial} {phone}</b></p>
          <div className="auth-otp__demo">ما في مزوّد SMS حقيقي مربوط لسا — رمز التحقق الحالي هو <strong dir="ltr">{otpCode}</strong></div>
          <div className="auth-otp__input"><span>رمز التحقق</span><div className="auth-otp__digits" dir="ltr">{Array.from({ length: 6 }, (_, index) => <input key={index} ref={(element) => { otpInputRefs.current[index] = element }} autoFocus={index === 0} disabled={otpStatus !== 'idle'} inputMode="numeric" pattern="[0-9]*" maxLength="6" value={otp[index] || ''} onChange={(event) => updateOtpDigit(index, event.target.value)} onKeyDown={(event) => handleOtpKeyDown(index, event)} aria-label={`الرقم ${index + 1} من رمز التحقق`} required />)}</div></div>
          {authError && <p className="auth-field-error">{authError}</p>}
          {otpStatus !== 'idle' && <div className={`auth-otp__status is-${otpStatus}`}><i>{otpStatus === 'verifying' ? '' : '✓'}</i><span>{otpStatus === 'verifying' ? 'جارٍ تأكيد رقم الهاتف...' : 'تم تأكيد رقم الهاتف بنجاح'}</span></div>}
          <button type="submit" disabled={otpStatus !== 'idle'} className="auth-btn auth-btn--full"><span>{otpStatus === 'verifying' ? 'جارٍ التحقق...' : otpStatus === 'success' ? 'تم التأكيد' : 'تأكيد الرقم والمتابعة'}</span>{otpStatus === 'idle' && <ArrowIcon />}</button>
          <button type="button" className="auth-link auth-link--center" onClick={() => setMode(pendingAuth)}>تعديل رقم الهاتف</button>
        </form>
      )}
      {false && mode === 'signup' && (
        <form className="auth-form auth-form--grid" onSubmit={signIn}>
          <h1 className="auth-heading auth-heading--gradient">انضم إلى شبكة الموردين وابدأ التصدير بسهولة</h1>
          <Field
            label="اسم المنشأة"
            placeholder="مصنع الأمل للصناعات المعدنية"
            value={facilityName}
            onChange={(e) => setFacilityName(e.target.value)}
            required
          />
          <Field
            label="البريد الإلكتروني"
            type="email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Field label="كلمة المرور" type="password" placeholder="********" required />
          <Field label="تأكيد كلمة المرور" type="password" placeholder="********" required />
          <button type="submit" className="auth-btn auth-btn--full">
            <span>إنشاء حساب</span>
            <ArrowIcon />
          </button>
          <p className="auth-footnote">
            لديك حساب بالفعل؟{' '}
            <button type="button" className="auth-link auth-link--inline" onClick={() => setMode('login')}>
              تسجيل الدخول
            </button>
          </p>
          <SocialLogin />
        </form>
      )}

      {false && mode === 'login' && (
        <form className="auth-form" onSubmit={signIn}>
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">تسجيل الدخول إلى حسابك</h1>
          <Field
            label="البريد الإلكتروني"
            type="email"
            placeholder="بريد العمل الرسمى"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Field label="كلمة المرور" type="password" placeholder="********" required />
          <div className="auth-row">
            <label className="auth-checkbox">
              <span>تذكرني على هذا الجهاز</span>
              <input type="checkbox" />
            </label>
            <button type="button" className="auth-link auth-link--muted" onClick={() => setMode('forgot')}>
              نسيت كلمة المرور؟
            </button>
          </div>
          <button type="submit" className="auth-btn auth-btn--full">
            <span>تسجيل الدخول</span>
            <ArrowIcon />
          </button>
          <p className="auth-footnote">
            ليس لديك حساب؟{' '}
            <button type="button" className="auth-link auth-link--inline" onClick={() => setMode('signup')}>
              إنشاء حساب مصنع جديد
            </button>
          </p>
          <SocialLogin />
        </form>
      )}

      {mode === 'forgot' && (
        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault()
            sendResetLink()
          }}
        >
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">استعادة كلمة المرور</h1>
          <p className="auth-subtext">أدخل بريدك الإلكتروني المسجل، وسنرسل لك رابطاً لإعادة تعيين كلمة المرور</p>
          <Field
            label="البريد الإلكتروني"
            type="email"
            placeholder="بريد العمل الرسمى"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setForgotError('')
            }}
            required
          />
          {forgotError && <p className="auth-field-error">{forgotError}</p>}
          <button type="submit" className="auth-btn auth-btn--full" disabled={sendingResetLink}>
            <span>{sendingResetLink ? 'جاري الإرسال...' : 'إرسال رابط الاستعادة'}</span>
            {!sendingResetLink && <ArrowIcon />}
          </button>
          <button type="button" className="auth-link auth-link--center" onClick={() => setMode('login')}>
            العودة لتسجيل الدخول
          </button>
        </form>
      )}

      {mode === 'checkEmail' && (
        <div className="auth-form auth-form--centered">
          <div className="auth-illustration" aria-hidden="true">
            <MailIcon size={30} />
          </div>
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">تفقد بريدك الإلكتروني</h1>
          <p className="auth-subtext">
            لقد أرسلنا رابطاً لإعادة تعيين كلمة المرور إلى
            <br />
            <strong dir="ltr">{email || 'name@company.com'}</strong>
          </p>
          <div className="auth-help">
            <strong>لم يصلك الإيميل بعد؟</strong>
            <p>
              يرجى التحقق من مجلد الرسائل غير المرغوب فيها (Spam). قد يستغرق وصول الرسالة من دقيقة إلى دقيقتين. تأكد
              من أنك تستخدم بريد العمل المسجل لدينا.
            </p>
          </div>
          {forgotError && <p className="auth-field-error">{forgotError}</p>}
          <div className="auth-actions-row">
            <button type="button" className="auth-btn auth-btn--outline" onClick={sendResetLink} disabled={sendingResetLink}>
              {sendingResetLink ? 'جاري الإرسال...' : 'إعادة إرسال الرابط'}
            </button>
            <button type="button" className="auth-btn" onClick={() => setMode('reset')}>
              فتح تطبيق البريد
            </button>
          </div>
          <button type="button" className="auth-link auth-link--center" onClick={() => setMode('login')}>
            العودة لتسجيل الدخول
          </button>
        </div>
      )}

      {mode === 'reset' && (
        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (newPassword.length < 8) {
              setResetError('لازم تكون كلمة المرور 8 محارف على الأقل')
              return
            }
            if (newPassword !== confirmNewPassword) {
              setResetError('كلمتا المرور غير متطابقتين')
              return
            }
            setResetError('')
            setMode('resetSuccess')
          }}
        >
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">تعيين كلمة مرور جديدة</h1>
          <p className="auth-subtext">يرجى إدخال كلمة المرور الجديدة وتأكيدها لضمان أمان حسابك</p>
          <Field
            label="كلمة المرور الجديدة"
            type="password"
            placeholder="********"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value)
              setResetError('')
            }}
            required
          />
          <Field
            label="تأكيد كلمة المرور"
            type="password"
            placeholder="********"
            value={confirmNewPassword}
            onChange={(e) => {
              setConfirmNewPassword(e.target.value)
              setResetError('')
            }}
            required
          />
          {resetError && <p className="auth-field-error">{resetError}</p>}
          <button type="submit" className="auth-btn auth-btn--full">
            <span>تحديث كلمة المرور</span>
            <ArrowIcon />
          </button>
        </form>
      )}

      {mode === 'resetSuccess' && (
        <div className="auth-form auth-form--centered">
          <div className="auth-illustration auth-illustration--success" aria-hidden="true">
            <CheckCircleIcon size={30} />
          </div>
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">تم تغيير كلمة المرور بنجاح</h1>
          <p className="auth-subtext">يمكنك الآن تسجيل الدخول إلى حسابك باستخدام كلمة المرور الجديدة</p>
          <button type="button" className="auth-btn auth-btn--full" onClick={() => setMode('login')}>
            تسجيل الدخول
          </button>
        </div>
      )}
      {authTransition && <div className="app-route-loader" aria-hidden="true"><AppLoader compact label="جاري فتح حسابك" /></div>}
    </AuthLayout>
  )
}

export default Auth
