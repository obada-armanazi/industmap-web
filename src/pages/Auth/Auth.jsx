import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from './AuthLayout'
import './Auth.css'

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const Field = ({ label, ...rest }) => (
  <label className="auth-field">
    <span className="auth-field__label">{label}</span>
    <input className="auth-field__input" dir="auto" {...rest} />
  </label>
)

const TopNav = ({ mode, onSwitch }) => {
  if (mode === 'signup') {
    return (
      <>
        <button type="button" className="auth-link" onClick={() => onSwitch('login')}>
          تسجيل الدخول
        </button>
        <button type="button" className="auth-btn auth-btn--sm" onClick={() => onSwitch('signup')}>
          إنشاء حساب
        </button>
      </>
    )
  }
  return (
    <>
      <button type="button" className="auth-btn auth-btn--sm" onClick={() => onSwitch('login')}>
        تسجيل الدخول
      </button>
      <button type="button" className="auth-link" onClick={() => onSwitch('signup')}>
        إنشاء حساب
      </button>
    </>
  )
}

/**
 * Full authentication flow: sign up, log in, forgot password, check-email
 * confirmation, reset password, and reset-success — matching the Auth
 * section of the Figma file (node 4:5645, desktop frames).
 */
const Auth = () => {
  const [mode, setMode] = useState('signup')
  const [email, setEmail] = useState('')
  const navigate = useNavigate()

  const goHome = (e) => {
    e.preventDefault()
    navigate('/home')
  }

  return (
    <AuthLayout topNav={<TopNav mode={mode} onSwitch={setMode} />}>
      {mode === 'signup' && (
        <form className="auth-form" onSubmit={goHome}>
          <h1 className="auth-heading auth-heading--gradient">انضم إلى شبكة الموردين وابدأ التصدير بسهولة</h1>
          <Field label="اسم المنشأة" placeholder="مصنع الأمل للصناعات المعدنية" required />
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
        </form>
      )}

      {mode === 'login' && (
        <form className="auth-form" onSubmit={goHome}>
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
        </form>
      )}

      {mode === 'forgot' && (
        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault()
            setMode('checkEmail')
          }}
        >
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">استعادة كلمة المرور</h1>
          <p className="auth-subtext">أدخل بريدك الإلكتروني المسجل، وسنرسل لك رابطاً لإعادة تعيين كلمة المرور</p>
          <Field
            label="البريد الإلكتروني"
            type="email"
            placeholder="بريد العمل الرسمى"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button type="submit" className="auth-btn auth-btn--full">
            <span>إرسال رابط الاستعادة</span>
            <ArrowIcon />
          </button>
          <button type="button" className="auth-link auth-link--center" onClick={() => setMode('login')}>
            العودة لتسجيل الدخول
          </button>
        </form>
      )}

      {mode === 'checkEmail' && (
        <div className="auth-form auth-form--centered">
          <div className="auth-illustration" aria-hidden="true">
            ✉️
          </div>
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">تفقد بريدك الإلكتروني</h1>
          <p className="auth-subtext">
            لقد أرسلنا رابطاً لإعادة تعيين كلمة المرور إلى
            <br />
            <strong>{email || 'name@company.com'}</strong>
          </p>
          <div className="auth-help">
            <strong>لم يصلك الإيميل بعد؟</strong>
            <p>
              يرجى التحقق من مجلد الرسائل غير المرغوب فيها (Spam). قد يستغرق وصول الرسالة من دقيقة إلى دقيقتين. تأكد
              من أنك تستخدم بريد العمل المسجل لدينا.
            </p>
          </div>
          <div className="auth-actions-row">
            <button type="button" className="auth-btn auth-btn--outline">
              إعادة إرسال الرابط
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
            setMode('resetSuccess')
          }}
        >
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">تعيين كلمة مرور جديدة</h1>
          <p className="auth-subtext">يرجى إدخال كلمة المرور الجديدة وتأكيدها لضمان أمان حسابك</p>
          <Field label="كلمة المرور الجديدة" type="password" placeholder="********" required />
          <Field label="تأكيد كلمة المرور" type="password" placeholder="********" required />
          <button type="submit" className="auth-btn auth-btn--full">
            <span>تحديث كلمة المرور</span>
            <ArrowIcon />
          </button>
        </form>
      )}

      {mode === 'resetSuccess' && (
        <div className="auth-form auth-form--centered">
          <div className="auth-illustration" aria-hidden="true">
            ✅
          </div>
          <h1 className="auth-heading auth-heading--gradient auth-heading--lg">تم تغيير كلمة المرور بنجاح</h1>
          <p className="auth-subtext">يمكنك الآن تسجيل الدخول إلى حسابك باستخدام كلمة المرور الجديدة</p>
          <button type="button" className="auth-btn auth-btn--full" onClick={() => setMode('login')}>
            تسجيل الدخول
          </button>
        </div>
      )}
    </AuthLayout>
  )
}

export default Auth
