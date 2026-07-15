import { Link } from 'react-router-dom'
import Logo from '../Logo/Logo'
import './SiteHeader.css'

const CartIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const GlobeIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
    <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

const ChevronIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const UserIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 20c0-3.5 3.5-6 8-6s8 2.5 8 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

const SiteHeader = () => {
  return (
    <header className="site-header" dir="rtl">
      <div className="site-header__inner">
        <Link to="/home" className="site-header__logo">
          <Logo size={26} />
        </Link>

        <nav className="site-header__nav">
          <div className="site-header__deliver">
            <span className="site-header__deliver-label">التوصيل إلى</span>
            <span className="site-header__deliver-country">EG</span>
          </div>
          <div className="site-header__lang">
            <GlobeIcon />
            <span>العربية</span>
            <ChevronIcon />
          </div>
          <button className="site-header__cart" aria-label="السلة">
            <CartIcon />
          </button>
          <Link to="/auth" className="site-header__btn-ghost">
            <UserIcon />
            <span>تسجيل الدخول</span>
          </Link>
          <Link to="/auth" className="site-header__btn-primary">إنشاء حساب</Link>
        </nav>
      </div>
    </header>
  )
}

export default SiteHeader
