import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AuthLayout from './AuthLayout'
import signUpImage from '../../assets/web-photos/signUp.png'
import { GoogleIcon, AppleIcon, FacebookIcon, CheckCircleIcon } from '../../components/Icons/Icons'
import { selectAuthLoading } from '../../store/selectors/authSelector'
import { requestLoginOtpThunk, requestRegisterOtpThunk, verifyOtpThunk, forgotPasswordThunk, resetPasswordThunk, toApiPhone } from '../../store/thunks/authThunk'
import AppLoader from '../../components/AppLoader/AppLoader'
import { PhoneField, PHONE_COUNTRIES } from '../../components/PhoneField/PhoneField'
import './Auth.css'

// الأوضاع الصالحة لمعامل ?mode= بالرابط — هيك صفحات استعادة كلمة المرور
// قابلة للربط المباشر
const VALID_MODES = ['signup', 'login', 'otp', 'forgot', 'reset', 'resetSuccess']

// ⚠️ مؤقت لمرحلة التجربة فقط: لو الباك اند رجّع رمز الـ OTP بالرد نفسه (حقل
// "otp" — nullable حسب توثيق الـ Swagger) قبل ما يتوصل فعلياً برسالة بريد إلكتروني
// حقيقية، حتى نقدر نجرب تدفق تسجيل الدخول/التسجيل بدون ما نستنى الإيميل فعلياً. لما
// الباك اند يوصل إرسال بريد إلكتروني حقيقي، هالحقل رح يرجع null دايماً تلقائياً (هيك
// موثّق أصلاً بالسواغر) وهالصندوق رح يختفي لحاله بدون أي تعديل إضافي مطلوب هون.
// حاطين كذا اسم حقل بديل احتياطاً لحالة تغيّر اسم الحقل بالباك اند.
const extractDevOtp = (payload) =>
  payload?.otp ?? payload?.debug_otp ?? payload?.test_otp ?? payload?.otp_code ?? payload?.code ?? null

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())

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
      {label && <span className="auth-field__label">{label}</span>}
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

// خيارات تسجيل الدخول عن طريق جهة خارجية — تظهر تحت زر الإرسال بنموذجي إنشاء الحساب وتسجيل الدخول
const SocialLogin = () => (
  <div className="auth-social">
    <div className="auth-social__divider">
      <span>أو</span>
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
  const location = useLocation()
  const pathMode = location.pathname === '/login' ? 'login' : location.pathname === '/signup' ? 'signup' : null
  const initialMode = pathMode || (VALID_MODES.includes(params.get('mode')) ? params.get('mode') : 'signup')
  const [mode, setModeState] = useState(initialMode)
  const [facilityName, setFacilityName] = useState('')
  const [phone, setPhone] = useState('')
  const [phoneCountry, setPhoneCountry] = useState(PHONE_COUNTRIES.find((c) => c.code === 'ae') || PHONE_COUNTRIES[0])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [authError, setAuthError] = useState('')
  const [otp, setOtp] = useState('')
  // لو الـ backend رجّع رمز الـ OTP بالرد (بيئة اختبار — قبل ما يوصل واتساب حقيقي)
  // منعرضه كتلميح، بدل ما نولّده محلياً متل قبل.
  const [devOtpHint, setDevOtpHint] = useState(null)
  const [otpStatus, setOtpStatus] = useState('idle')
  const [authTransition, setAuthTransition] = useState(false)
  const otpInputRefs = useRef([])
  const [pendingAuth, setPendingAuth] = useState('signup') // 'signup' | 'login' | 'reset'
  const [resetOtp, setResetOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [resetError, setResetError] = useState('')
  const [forgotError, setForgotError] = useState('')
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const authLoading = useSelector(selectAuthLoading)
  const requestedRedirect = params.get('redirect')
  const redirectPath = requestedRedirect?.startsWith('/account/checkout') ? requestedRedirect : '/home'

  // Do not let a fresh visitor bypass the platform tour by opening /auth directly.
  useEffect(() => {
    const protectedModes = ['forgot', 'reset', 'resetSuccess', 'otp']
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
  // تعيين كلمة مرور جديدة، تم التغيير بنجاح) قابلة للفتح مباشرة برابط، مش بس عن طريق الضغط جوا الصفحة.
  const setMode = (next) => {
    setModeState(next)
    if (next === 'login' || next === 'signup') {
      const query = requestedRedirect ? `?redirect=${encodeURIComponent(requestedRedirect)}` : ''
      navigate(`/${next}${query}`, { replace: true })
      return
    }
    const nextParams = next === 'signup' ? {} : { mode: next }
    if (requestedRedirect) nextParams.redirect = requestedRedirect
    setParams(nextParams, { replace: true })
  }

  // لو المستخدم فتح رابط فيه ?mode=... مباشرة
  useEffect(() => {
    const urlMode = params.get('mode')
    if (urlMode && VALID_MODES.includes(urlMode) && urlMode !== mode) {
      setModeState(urlMode)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // خطوة 1 من تسجيل الدخول أو إنشاء الحساب: تحقق محلي من صحة المدخلات، ثم طلب حقيقي
  // من الـ API (POST /v1/auth/login أو /v1/auth/register) اللي بيرسل رمز OTP عبر
  // البريد الإلكتروني. الهوية (تسجيل الدخول) صارت بالبريد الإلكتروني + كلمة المرور؛
  // رقم الهاتف بقي مطلوب بنموذج إنشاء الحساب بس كبيانات تواصل إضافية تُرسل مع الطلب.
  const beginAuthVerification = async (event, source) => {
    event.preventDefault()
    if (!email.trim() || !isValidEmail(email)) return setAuthError('أدخل بريداً إلكترونياً صحيحاً')
    if (source === 'signup') {
      if (!facilityName.trim()) return setAuthError('أدخل اسمك الكامل')
      if (!phone.trim()) return setAuthError('أدخل رقم الهاتف')
      if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) return setAuthError('يرجى استيفاء جميع متطلبات كلمة المرور')
      if (password !== confirmPassword) return setAuthError('كلمتا المرور غير متطابقتين')
      if (!acceptedTerms) return setAuthError('يجب الموافقة على الشروط والأحكام للمتابعة')
    }

    setAuthError('')
    try {
      const payload =
        source === 'signup'
          ? await dispatch(
              requestRegisterOtpThunk({
                userName: facilityName.trim(),
                phone: toApiPhone(phone, phoneCountry),
                email: email.trim(),
                password,
                agreeToTerms: acceptedTerms,
              })
            ).unwrap()
          : await dispatch(requestLoginOtpThunk({ email: email.trim(), password })).unwrap()
      setOtp('')
      setOtpStatus('idle')
      setDevOtpHint(extractDevOtp(payload))
      setPendingAuth(source)
      setMode('otp')
    } catch (message) {
      setAuthError(typeof message === 'string' ? message : 'حدث خطأ غير متوقع')
    }
  }

  const completeOtpVerification = async (event) => {
    event.preventDefault()
    if (otpStatus !== 'idle') return
    if (otp.length !== 6) return setAuthError('أدخل رمز التحقق كاملاً (6 أرقام)')

    // خطوة استعادة كلمة المرور ما إلها endpoint تحقق منفصل — الرمز بينبعت مع كلمة
    // المرور الجديدة سوا بطلب واحد (POST /v1/auth/password/reset)، فقط ننقله للشاشة التالية.
    if (pendingAuth === 'reset') {
      setAuthError('')
      setResetOtp(otp)
      setMode('reset')
      return
    }

    setAuthError('')
    setOtpStatus('verifying')
    try {
      await dispatch(
        verifyOtpThunk({
          email: email.trim(),
          otp,
          purpose: pendingAuth === 'signup' ? 'register' : 'login',
        })
      ).unwrap()
      setOtpStatus('success')
      window.setTimeout(() => {
        setAuthTransition(true)
        window.setTimeout(() => navigate(redirectPath), 360)
      }, 430)
    } catch (message) {
      setOtpStatus('idle')
      setAuthError(typeof message === 'string' ? message : 'رمز التحقق غير صحيح')
    }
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

  // نسيت كلمة المرور: بيبعت OTP حقيقي عبر البريد الإلكتروني (POST /v1/auth/password/forgot)
  const sendResetOtp = async (event) => {
    event.preventDefault()
    if (!email.trim() || !isValidEmail(email)) {
      setForgotError('أدخل بريدك الإلكتروني المسجّل أولاً')
      return
    }
    setForgotError('')
    try {
      const payload = await dispatch(forgotPasswordThunk({ email: email.trim() })).unwrap()
      setOtp('')
      setOtpStatus('idle')
      // نفس آلية بيئة الاختبار (شوف تعليق extractDevOtp بالأعلى) — لو الباك اند ما
      // بيرجّع رمز بهالـ endpoint بالذات رح يضل null والصندوق ما رح يظهر، طبيعي.
      setDevOtpHint(extractDevOtp(payload))
      setPendingAuth('reset')
      setMode('otp')
    } catch (message) {
      setForgotError(typeof message === 'string' ? message : 'تعذّر إرسال رمز التحقق حالياً')
    }
  }

  // تعيين كلمة المرور الجديدة: العملية كاملة (رمز OTP + كلمة المرور) تُرسل بطلب واحد
  // (POST /v1/auth/password/reset) — الرمز اتجمع بخطوة الـ OTP قبل هيك (resetOtp).
  const submitNewPassword = async (event) => {
    event.preventDefault()
    if (newPassword.length < 8) {
      setResetError('لازم تكون كلمة المرور 8 محارف على الأقل')
      return
    }
    if (newPassword !== confirmNewPassword) {
      setResetError('كلمتا المرور غير متطابقتين')
      return
    }
    setResetError('')
    try {
      await dispatch(resetPasswordThunk({ email: email.trim(), otp: resetOtp, password: newPassword })).unwrap()
      setMode('resetSuccess')
    } catch (message) {
      setResetError(typeof message === 'string' ? message : 'تعذّر تغيير كلمة المرور')
    }
  }

  return (
    <AuthLayout topNav={<TopNav mode={mode} onSwitch={setMode} />} video={signUpImage}>
      {mode === 'signup' && (
        <form className="auth-form auth-form--grid auth-form--signup" onSubmit={(event) => beginAuthVerification(event, 'signup')}>
          <div className="auth-login-heading auth-signup-heading">
            <button type="button" className="auth-login-support" aria-label="الدعم" onClick={() => navigate('/home')}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><path d="M4 13h2v5H4a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2ZM20 13h-2v5h2a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2ZM18 18c0 1.1-.9 2-2 2h-2" /></svg>
            </button>
            <button type="button" className="auth-login-back" aria-label="العودة" onClick={() => navigate('/home')}><span aria-hidden="true" /></button>
            <h1 className="auth-heading auth-heading--gradient">أنشئ حسابك الصناعي</h1>
          </div>
          <p className="auth-subtext">ابدأ بخطوة واحدة، ثم أكّد بريدك الإلكتروني لحماية حسابك.</p>
          <Field label="" placeholder="الاسم الكامل" value={facilityName} onChange={(event) => setFacilityName(event.target.value)} required />
          <Field label="" type="email" placeholder="البريد الإلكتروني" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <PhoneField label="" value={phone} onChange={setPhone} country={phoneCountry} onCountryChange={setPhoneCountry} required />
          <Field className="auth-field--full" label="" type="password" passwordRules placeholder="كلمة المرور" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <Field className="auth-field--full" label="" type="password" placeholder="تأكيد كلمة المرور" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
          <label className="auth-checkbox auth-checkbox--terms">
            <input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} />
            <span>أوافق على <Link to="/terms">الشروط والأحكام</Link> وسياسة الخصوصية.</span>
          </label>
          {authError && <p className="auth-field-error">{authError}</p>}
          <button type="submit" className="auth-btn auth-btn--full" disabled={authLoading}><span>{authLoading ? 'جارٍ الإرسال...' : 'إنشاء حساب'}</span>{!authLoading && <ArrowIcon />}</button>
          <div className="auth-form__footer">
            <p className="auth-footnote">لديك حساب بالفعل؟ <button type="button" className="auth-link auth-link--inline" onClick={() => setMode('login')}>تسجيل الدخول</button></p>
          </div>
        </form>
      )}

      {mode === 'login' && (
        <form className="auth-form auth-form--login" onSubmit={(event) => beginAuthVerification(event, 'login')}>
          <div className="auth-login-heading">
            <button type="button" className="auth-login-support" aria-label="الدعم" onClick={() => navigate('/home')}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><path d="M4 13h2v5H4a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2ZM20 13h-2v5h2a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2ZM18 18c0 1.1-.9 2-2 2h-2" /></svg>
            </button>
            <button type="button" className="auth-login-back" aria-label="العودة" onClick={() => navigate('/home')}><span aria-hidden="true" /></button>
            <h1 className="auth-heading auth-heading--gradient auth-heading--lg">تسجيل الدخول</h1>
          </div>
          <Field label="" type="email" placeholder="البريد الإلكتروني" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <Field label="" type="password" placeholder="إدخال كلمة المرور" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <button type="button" className="auth-link auth-link--muted auth-login-forgot" onClick={() => setMode('forgot')}>هل نسيت كلمة المرور؟</button>
          {authError && <p className="auth-field-error">{authError}</p>}
          <button type="submit" className="auth-btn auth-btn--full" disabled={authLoading}><span>{authLoading ? 'جارٍ التحقق...' : 'متابعة'}</span></button>
          <p className="auth-footnote auth-login-signup">ليس لديك حساب؟ <button type="button" className="auth-link auth-link--inline" onClick={() => setMode('signup')}>إنشاء حساب</button></p>
          <SocialLogin />
        </form>
      )}

      {mode === 'otp' && (
        <form className="auth-form auth-form--centered auth-otp" onSubmit={completeOtpVerification}>
          <div className="auth-illustration" aria-hidden="true">✓</div>
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">تأكيد البريد الإلكتروني</h1>
          <p className="auth-subtext">أرسلنا رمز تحقق إلى بريدك الإلكتروني <b dir="ltr">{email}</b></p>
          {devOtpHint && (
            <div
              className="auth-otp__demo"
              style={{
                background: '#fff7e6',
                border: '1px solid #ffd591',
                color: '#874d00',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 14,
                margin: '4px 0 8px',
                textAlign: 'center',
              }}
            >
              بيئة اختبار — الرمز الحالي هو <strong dir="ltr">{devOtpHint}</strong>
            </div>
          )}
          <div className="auth-otp__input"><span>رمز التحقق</span><div className="auth-otp__digits" dir="ltr">{Array.from({ length: 6 }, (_, index) => <input key={index} ref={(element) => { otpInputRefs.current[index] = element }} autoFocus={index === 0} disabled={otpStatus !== 'idle'} inputMode="numeric" pattern="[0-9]*" maxLength="6" value={otp[index] || ''} onChange={(event) => updateOtpDigit(index, event.target.value)} onKeyDown={(event) => handleOtpKeyDown(index, event)} aria-label={`الرقم ${index + 1} من رمز التحقق`} required />)}</div></div>
          {authError && <p className="auth-field-error">{authError}</p>}
          {otpStatus !== 'idle' && <div className={`auth-otp__status is-${otpStatus}`}><i>{otpStatus === 'verifying' ? '' : '✓'}</i><span>{otpStatus === 'verifying' ? 'جارٍ تأكيد رقم الهاتف...' : 'تم تأكيد رقم الهاتف بنجاح'}</span></div>}
          <button type="submit" disabled={otpStatus !== 'idle'} className="auth-btn auth-btn--full"><span>{otpStatus === 'verifying' ? 'جارٍ التحقق...' : otpStatus === 'success' ? 'تم التأكيد' : 'تأكيد الرمز والمتابعة'}</span>{otpStatus === 'idle' && <ArrowIcon />}</button>
          <button type="button" className="auth-link auth-link--center" onClick={() => setMode(pendingAuth === 'reset' ? 'forgot' : pendingAuth)}>تعديل البريد الإلكتروني</button>
        </form>
      )}

      {mode === 'forgot' && (
        <form className="auth-form auth-form--forgot" onSubmit={sendResetOtp}>
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">استعادة كلمة المرور</h1>
          <p className="auth-subtext">أدخل بريدك الإلكتروني المسجّل، وسنرسل لك رمز تحقق عبره لإعادة تعيين كلمة المرور</p>
          <Field
            type="email"
            placeholder="البريد الإلكتروني"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setForgotError('')
            }}
            required
          />
          {forgotError && <p className="auth-field-error">{forgotError}</p>}
          <button type="submit" className="auth-btn auth-btn--full" disabled={authLoading}>
            <span>{authLoading ? 'جاري الإرسال...' : 'إرسال رمز التحقق'}</span>
            {!authLoading && <ArrowIcon />}
          </button>
          <button type="button" className="auth-link auth-link--center" onClick={() => setMode('login')}>
            العودة لتسجيل الدخول
          </button>
        </form>
      )}

      {mode === 'reset' && (
        <form className="auth-form auth-form--reset" onSubmit={submitNewPassword}>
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
          <button type="submit" className="auth-btn auth-btn--full" disabled={authLoading}>
            <span>{authLoading ? 'جارٍ التحديث...' : 'تحديث كلمة المرور'}</span>
            {!authLoading && <ArrowIcon />}
          </button>
          <button type="button" className="auth-link auth-link--center" onClick={() => setMode('forgot')}>
            لم يصلك الرمز؟ أعد المحاولة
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
