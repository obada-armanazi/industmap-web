import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Logo from '../Logo/Logo'
import { selectUser } from '../../store/selectors/authSelector'
import { logoutThunk, logoutAllThunk } from '../../store/thunks/authThunk'
import buyerAvatar from '../../assets/buyer-avatar.svg'
import { showAppLoader } from '../../utils/appLoader'
import './SiteHeader.css'

// إعادة بناء كاملة للهيدر على تصميم مرجعي جديد بعتو المستخدم (3 صفوف: شريط
// أدوات علوي داكن + شريط رئيسي أبيض فيه البحث + صف فئات) — بديل تام للهيدر
// القديم بصف واحد. شريط البحث صار ذاتي الاكتفاء (بيقرأ q من الرابط مباشرة)
// وبيظهر بكل صفحات الموقع بدل ما يكون خاص بصفحة النتائج بس عبر showSearch.

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
    <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const CameraIcon = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none">
    <path d="M4 8a2 2 0 0 1 2-2h1.2l.8-1.4A2 2 0 0 1 9.73 3.6h4.54A2 2 0 0 1 16 4.6l.8 1.4H18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="13" r="3.5" stroke="currentColor" strokeWidth="1.6" />
  </svg>
)

const CartIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const HeartIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const BellIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <path d="M6 9a6 6 0 0 1 12 0c0 4.2 1.2 5.6 2 6.5H4c.8-.9 2-2.3 2-6.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 19a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const ChevronDownSmallIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const MenuIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const AIExpertIcon = () => (
  <svg viewBox="0 0 32 32" width="21" height="21" fill="none" aria-hidden="true">
    <path d="M26.2 15.2c0 6.1-4.85 10.8-10.82 10.8-1.7 0-3.3-.39-4.7-1.1L5.2 27l1.84-4.6a10.7 10.7 0 0 1-2.48-6.89C4.56 9.45 9.4 4.7 15.38 4.7c5.97 0 10.82 4.56 10.82 10.5Z" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-1.08-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9.09a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const OrdersIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const SubscriptionIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M12 2l2.4 6.6L21 10l-5.2 4.3L17.5 21 12 17.3 6.5 21l1.7-6.7L3 10l6.6-1.4L12 2z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const LogoutIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M15 17l5-5-5-5M20 12H9M13 4H6a2 2 0 00-2 2v12a2 2 0 002 2h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// فئات صف التصفح بالهيدر — تصنيف خاص بالهيدر (مختلف عن CATEGORIES تبع
// صفحة Home)، نفس الأسماء المستخدمة بصورة التصميم المرجعية بالضبط
const HEADER_CATEGORIES = [
  'المعادن والحديد',
  'الكيماويات',
  'مواد البناء',
  'المعدات الصناعية',
  'التعبئة والتغليف',
  'البلاستيك والمطاط',
  'الأغذية الصناعية',
]

const ALL_CATEGORIES_LABEL = 'جميع الفئات'

// قوائم فرعية توضيحية لكل فئة رئيسية بالهيدر — نصوص واجهة استرشادية بس (متل
// باقي محتوى الصفحة التوضيحي كـ TRUST_ITEMS/QUICK_ACTIONS)، مش مرتبطة بتصنيف
// حقيقي من الباك اند لأنه ما في endpoint فئات فرعية موثّق لهلق.
const MEGA_MENU_SUBCATEGORIES = {
  'المعادن والحديد': ['حديد التسليح', 'الألواح المعدنية', 'الأنابيب والمواسير', 'الألمنيوم', 'النحاس والبرونز', 'الفولاذ المقاوم', 'خردة المعادن', 'قطع الغيار المعدنية'],
  'الكيماويات': ['المواد الخام الكيماوية', 'البوليمرات والراتنجات', 'الأصباغ والدهانات', 'المذيبات الصناعية', 'الأسمدة الزراعية', 'مواد التنظيف الصناعي', 'اللواصق والمواد اللاصقة', 'الغازات الصناعية'],
  'مواد البناء': ['الإسمنت والخرسانة', 'الطوب والبلوك', 'مواد العزل', 'الرخام والحجر', 'الجبس والمعجون', 'الأسقف المعلقة', 'أدوات السباكة', 'الدهانات والطلاء'],
  'المعدات الصناعية': ['المضخات الهيدروليكية', 'المحركات الكهربائية', 'أنظمة الضغط الهوائي', 'معدات اللحام', 'الرافعات والونش', 'خطوط الإنتاج', 'أجهزة الاستشعار', 'قطع الغيار الصناعية'],
  'التعبئة والتغليف': ['صناديق الكرتون', 'الأكياس البلاستيكية', 'أفلام التغليف', 'ملصقات وعبوات', 'مواد التعبئة الواقية', 'آلات التعبئة', 'حاويات وبراميل', 'شرائط التغليف'],
  'البلاستيك والمطاط': ['حبيبات البلاستيك الخام', 'الألواح والأنابيب البلاستيكية', 'قطع المطاط الصناعي', 'خراطيم مطاطية', 'إطارات وحلقات مطاطية', 'أغشية بلاستيكية', 'مواد العزل المطاطي', 'قوالب الحقن البلاستيكي'],
  'الأغذية الصناعية': ['المواد الغذائية الخام', 'زيوت ودهون صناعية', 'المضافات الغذائية', 'التوابل والبهارات بالجملة', 'منتجات الألبان بالجملة', 'الحبوب والبقوليات', 'معدات تصنيع الأغذية', 'مواد التعبئة الغذائية'],
}

const SiteHeader = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef(null)
  const [megaOpen, setMegaOpen] = useState(false)
  const [megaActive, setMegaActive] = useState(HEADER_CATEGORIES[0])
  const megaCloseTimer = useRef(null)

  const openMega = () => {
    if (megaCloseTimer.current) clearTimeout(megaCloseTimer.current)
    setMegaOpen(true)
  }
  const closeMega = () => {
    megaCloseTimer.current = setTimeout(() => setMegaOpen(false), 120)
  }
  const user = useSelector(selectUser)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const [language, setLanguage] = useState('ar')

  const [categoryOpen, setCategoryOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES_LABEL)
  const categoryRef = useRef(null)

  // شريط البحث صار ذاتي الاكتفاء بالكامل (مش عم ياخد props من الصفحة الأم
  // متل قبل) — بيقرأ query الحالي من الرابط لو موجود (مثلاً واقف بصفحة
  // النتائج) وبيتزامن معه كل ما يتغيّر الرابط، بنفس منطق Search.jsx القديم
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    setQuery(params.get('q') ?? '')
  }, [location.search])

  useEffect(() => {
    if (!accountOpen) return undefined
    const onClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [accountOpen])

  useEffect(() => {
    if (!categoryOpen) return undefined
    const onClickOutside = (e) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target)) {
        setCategoryOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [categoryOpen])

  const handleLogout = () => {
    setAccountOpen(false)
    setMenuOpen(false)
    dispatch(logoutThunk())
    navigate('/login')
  }

  // بيلغي جلستك من كل الأجهزة (متصفحات/موبايل) دفعة وحدة عبر الخادم — أي جلسة
  // تانية مفتوحة بتنطرد بأول طلب إلها، لازم تسجّل دخول من جديد بكل مكان بعدها.
  const handleLogoutAll = () => {
    setAccountOpen(false)
    setMenuOpen(false)
    dispatch(logoutAllThunk())
    navigate('/login')
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const finalQuery = selectedCategory !== ALL_CATEGORIES_LABEL
      ? `${selectedCategory} ${query}`.trim()
      : query.trim()
    setMenuOpen(false)
    setCategoryOpen(false)
    navigate(`/search?q=${encodeURIComponent(finalQuery || ' ')}`)
  }

  const goToCategory = (name) => {
    setMenuOpen(false)
    navigate(`/search?q=${encodeURIComponent(name)}`)
  }


  // نوع الحساب (مشتري/مورّد/مدير المنصة) — جاي من roleLabel المحسوبة بـ authThunk.js
  // من حقل role الحقيقي، مش نص ثابت. null لو الباك اند لسا ما بيرسل نوع الحساب أصلاً.
  const accountRole = user?.roleLabel || null
  const accountAvatar = user?.avatarUrl || user?.avatar_url || user?.avatar || user?.profileImage || buyerAvatar

  const accountMenu = accountOpen && (
    <div className="site-header__account-menu">
      <div className="site-header__account-menu-header">
        <img className="site-header__account-menu-avatar" src={accountAvatar} alt="" />
        <div className="site-header__account-menu-identity">
          <strong>{user.name || 'مستخدم'}</strong>
          {accountRole && <span>{accountRole}</span>}
        </div>
      </div>
      <Link to="/account/settings" className="site-header__account-menu-item" onClick={() => setAccountOpen(false)}>
        <SettingsIcon />
        <span>إعدادات الحساب</span>
      </Link>
      <a href="#" className="site-header__account-menu-item" onClick={() => setAccountOpen(false)}>
        <OrdersIcon />
        <span>طلباتي</span>
      </a>
      <Link to="/account/subscription" className="site-header__account-menu-item" onClick={() => setAccountOpen(false)}>
        <SubscriptionIcon />
        <span>الاشتراك والاستخدام</span>
      </Link>
      <span className="site-header__account-menu-divider" aria-hidden="true" />
      <button type="button" className="site-header__account-menu-item site-header__account-menu-item--danger" onClick={handleLogout}>
        <LogoutIcon />
        <span>تسجيل الخروج</span>
      </button>
      <button type="button" className="site-header__account-menu-item site-header__account-menu-item--danger" onClick={handleLogoutAll}>
        <LogoutIcon />
        <span>تسجيل الخروج من كل الأجهزة</span>
      </button>
    </div>
  )

  return (
    <header className={`site-header${menuOpen ? ' site-header--menu-open' : ''}`} dir="rtl">
      {/* الصف 1: شريط الأدوات العلوي الداكن */}
      <div className="site-header__utility">
        <div className="site-header__utility-inner">
          <div className="site-header__utility-group">
            <Link to="/signup" className="site-header__utility-link">بيع على إندست ماب</Link>
            <span className="site-header__utility-divider" aria-hidden="true" />
            <a href="#" className="site-header__utility-link">مركز المساعدة</a>
            <span className="site-header__utility-divider" aria-hidden="true" />
            <Link to="/orders" className="site-header__utility-link">تتبّع الطلبات</Link>
          </div>

          <div className="site-header__utility-group">
            <div className="site-header__lang-toggle" role="group" aria-label="اللغة">
              <button
                type="button"
                className={language === 'ar' ? 'is-active' : ''}
                onClick={() => { setLanguage('ar'); showAppLoader() }}
              >
                AR
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                className={language === 'en' ? 'is-active' : ''}
                onClick={() => { setLanguage('en'); showAppLoader() }}
              >
                EN
              </button>
            </div>
            <span className="site-header__utility-divider" aria-hidden="true" />
            {user ? (
              <div className="site-header__account" ref={accountRef}>
                <button
                  type="button"
                  className="site-header__account-trigger"
                  aria-expanded={accountOpen}
                  onClick={() => setAccountOpen((open) => !open)}
                >
                  <span>{user.name || 'مستخدم'}</span>
                  <ChevronDownSmallIcon />
                </button>
                {accountMenu}
              </div>
            ) : (
              <>
                <Link to="/login" className="site-header__utility-link">تسجيل الدخول</Link>
                <span className="site-header__utility-divider" aria-hidden="true" />
                <Link to="/signup" className="site-header__utility-link">إنشاء حساب</Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* الصف 2: الشريط الرئيسي — شعار + بحث + أيقونات + CTA */}
      <div className="site-header__main">
        <div className="site-header__main-inner">
          <Link to="/home" className="site-header__logo">
            <Logo size={26} />
          </Link>

          <button
            type="button"
            className="site-header__burger"
            aria-label="القائمة"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>

          <form className="site-header__search" onSubmit={handleSearchSubmit} dir="rtl">
            <div className="site-header__search-category" ref={categoryRef}>
              <button
                type="button"
                className={`site-header__search-category-trigger${categoryOpen ? ' is-open' : ''}`}
                aria-expanded={categoryOpen}
                onClick={() => setCategoryOpen((open) => !open)}
              >
                <span dir="auto">{selectedCategory}</span>
                <ChevronDownSmallIcon />
              </button>
              {categoryOpen && (
                <div className="site-header__search-category-menu">
                  <button
                    type="button"
                    className={selectedCategory === ALL_CATEGORIES_LABEL ? 'is-selected' : ''}
                    onClick={() => { setSelectedCategory(ALL_CATEGORIES_LABEL); setCategoryOpen(false) }}
                  >
                    {ALL_CATEGORIES_LABEL}
                  </button>
                  {HEADER_CATEGORIES.map((name) => (
                    <button
                      type="button"
                      key={name}
                      className={selectedCategory === name ? 'is-selected' : ''}
                      onClick={() => { setSelectedCategory(name); setCategoryOpen(false) }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="site-header__search-divider" aria-hidden="true" />

            <input
              className="site-header__search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن المنتجات والموردين والمصانع..."
              dir="rtl"
            />

            <div className="site-header__search-actions" dir="ltr">
              <button type="submit" className="site-header__search-btn">
                <SearchIcon />
                <span dir="auto">بحث</span>
              </button>
              <button type="button" className="site-header__search-camera-btn" aria-label="بحث بالصورة">
                <CameraIcon />
              </button>
            </div>
          </form>

          <div className="site-header__main-right">
            <div className="site-header__icons">
              <button type="button" className="site-header__icon-btn" aria-label="السلة" onClick={() => { showAppLoader(); navigate('/cart') }}>
                <CartIcon />
              </button>
              <button type="button" className="site-header__icon-btn" aria-label="المفضلة" onClick={() => { showAppLoader(); navigate('/favorites') }}>
                <HeartIcon />
              </button>
              <button type="button" className="site-header__icon-btn" aria-label="المحادثات" onClick={() => { showAppLoader(); navigate('/chat') }}>
                <AIExpertIcon />
              </button>
              <button type="button" className="site-header__icon-btn" aria-label="الإشعارات">
                <BellIcon />
              </button>
            </div>
            <Link to="/signup" className="site-header__sell-btn">
              <span dir="auto">ابدأ البيع</span>
            </Link>
          </div>
        </div>
      </div>

      {/* الصف 3: صف الفئات — الميغا مينيو خارج .site-header__categories-inner
          (يلي عنده overflow-x:auto) حتى ما ينقص/يتقص عمودياً */}
      <nav className="site-header__categories" onMouseEnter={openMega} onMouseLeave={closeMega}>
        <div className="site-header__categories-inner">
          <a href="/search?q=%20" className="site-header__categories-all">
            <MenuIcon />
            <span dir="auto">{ALL_CATEGORIES_LABEL}</span>
          </a>

          {HEADER_CATEGORIES.map((name) => (
            <button type="button" key={name} className="site-header__categories-link" onClick={() => goToCategory(name)}>
              <span dir="auto">{name}</span>
            </button>
          ))}
        </div>

        <div className={`site-header__mega-menu${megaOpen ? ' is-open' : ''}`} dir="rtl">
          <div className="site-header__mega-menu-list">
            {HEADER_CATEGORIES.map((name) => (
              <button
                type="button"
                key={name}
                className={`site-header__mega-menu-item${megaActive === name ? ' is-active' : ''}`}
                onMouseEnter={() => setMegaActive(name)}
                onClick={() => goToCategory(name)}
              >
                <span dir="auto">{name}</span>
                <ChevronDownSmallIcon />
              </button>
            ))}
          </div>
          <div className="site-header__mega-menu-panel">
            <h3 dir="auto">{megaActive}</h3>
            <div className="site-header__mega-menu-grid">
              {(MEGA_MENU_SUBCATEGORIES[megaActive] || []).map((sub) => (
                <button
                  type="button"
                  key={sub}
                  className="site-header__mega-menu-sub"
                  onClick={() => goToCategory(sub)}
                >
                  <span dir="auto">{sub}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* لوحة الموبايل — بتلمّ محتوى الصفوف التلاتة لما الشاشة صغيرة وبيفتحها البرغر */}
      {menuOpen && (
        <div className="site-header__mobile-panel" dir="rtl">
          <div className="site-header__mobile-section">
            {user ? (
              <div className="site-header__mobile-account">
                <img src={accountAvatar} alt="" />
                <div>
                  <strong>{user.name || 'مستخدم'}</strong>
                  {accountRole && <span>{accountRole}</span>}
                </div>
              </div>
            ) : (
              <div className="site-header__mobile-auth">
                <Link to="/login" className="site-header__utility-link" onClick={() => setMenuOpen(false)}>تسجيل الدخول</Link>
                <Link to="/signup" className="site-header__utility-link" onClick={() => setMenuOpen(false)}>إنشاء حساب</Link>
              </div>
            )}
          </div>
          {user && (
            <div className="site-header__mobile-section site-header__mobile-section--links">
              <Link to="/account/settings" className="site-header__account-menu-item" onClick={() => setMenuOpen(false)}>
                <SettingsIcon /><span>إعدادات الحساب</span>
              </Link>
              <Link to="/account/subscription" className="site-header__account-menu-item" onClick={() => setMenuOpen(false)}>
                <SubscriptionIcon /><span>الاشتراك والاستخدام</span>
              </Link>
              <button type="button" className="site-header__account-menu-item site-header__account-menu-item--danger" onClick={handleLogout}>
                <LogoutIcon /><span>تسجيل الخروج</span>
              </button>
            </div>
          )}
          <div className="site-header__mobile-section site-header__mobile-section--links">
            <Link to="/signup" className="site-header__utility-link" onClick={() => setMenuOpen(false)}>بيع على إندست ماب</Link>
            <a href="#" className="site-header__utility-link" onClick={() => setMenuOpen(false)}>مركز المساعدة</a>
            <Link to="/orders" className="site-header__utility-link" onClick={() => setMenuOpen(false)}>تتبّع الطلبات</Link>
          </div>
          <div className="site-header__mobile-section site-header__mobile-section--links">
            <a href="/search?q=%20" className="site-header__categories-link" onClick={() => setMenuOpen(false)}>{ALL_CATEGORIES_LABEL}</a>
            {HEADER_CATEGORIES.map((name) => (
              <button type="button" key={name} className="site-header__categories-link" onClick={() => goToCategory(name)}>
                <span dir="auto">{name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}

export default SiteHeader
