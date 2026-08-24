import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Logo from '../Logo/Logo'
import { selectUser } from '../../store/selectors/authSelector'
import { logoutThunk, logoutAllThunk } from '../../store/thunks/authThunk'
import buyerAvatar from '../../assets/buyer-avatar.svg'
import { showAppLoader } from '../../utils/appLoader'
import { fileToDataUri } from '../../hooks/useImageSearch'
import './SiteHeader.css'

// Figma node 96:10532 "Search Bar Card" — شريط بحث مضغوط داخل الهيدر، مستخدم فقط
// بصفحات النتائج (Search) عبر showSearch prop، وغير مستخدم بصفحة Home اللي عندها
// شريط بحثها الكبير الخاص بالهيرو
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
    <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

// زر "البحث بالصورة" — بيفتح منتقي صور، وبعد ما المستخدم يختار صورة بتتحول
// لـ data URI وبينتقل مباشرة لصفحة النتائج مع الصورة (بتشغّل workflow البحث
// بالصورة تبع n8n هناك)
const CameraIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <circle cx="12" cy="14" r="3.2" stroke="currentColor" strokeWidth="1.6" />
  </svg>
)

const CartIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const HeartIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ChevronDownSmallIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const LocationPinIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M12 21.5s7-6.4 7-12A7 7 0 0 0 5 9.5c0 5.6 7 12 7 12Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <circle cx="12" cy="9.5" r="2.4" stroke="currentColor" strokeWidth="1.6" />
  </svg>
)

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
    <path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// دول ومدن أساسية لقائمة "مكان التوصيل" — مو مربوطة بأي API حالياً، بس بتتحكم
// بالشارة (SY/EG/...) المعروضة بالهيدر وبتخزن اختيار المستخدم بحالة الصفحة
const DELIVERY_COUNTRIES = [
  { code: 'SY', name: 'سوريا', cities: ['دمشق', 'حلب', 'حمص', 'اللاذقية', 'حماة'] },
  { code: 'EG', name: 'مصر', cities: ['القاهرة', 'الإسكندرية', 'الجيزة'] },
  { code: 'SA', name: 'السعودية', cities: ['الرياض', 'جدة', 'الدمام'] },
  { code: 'AE', name: 'الإمارات', cities: ['دبي', 'أبوظبي', 'الشارقة'] },
  { code: 'JO', name: 'الأردن', cities: ['عمان', 'إربد', 'الزرقاء'] },
  { code: 'LB', name: 'لبنان', cities: ['بيروت', 'طرابلس', 'صيدا'] },
  { code: 'IQ', name: 'العراق', cities: ['بغداد', 'البصرة', 'أربيل'] },
]

// نفس مصدر الأعلام الدائرية المستخدم بصفحة الدفع (Checkout.jsx) — مكتبة circle-flags
// مفتوحة المصدر، أعلام مصممة كدائرة من الأساس مش صورة مستطيلة مقصوصة
const circleFlag = (code) => `https://hatscripts.github.io/circle-flags/flags/${code}.svg`

// قائمة لغات شكلية فقط — الاختيار بيتخزن ويظهر بالهيدر بس ما بيبدّل لغة الموقع
// الفعلية (i18n) متل ما طلب المستخدم صراحة
const UI_LANGUAGES = [
  { code: 'ar', name: 'العربية', flagSrc: circleFlag('sy') },
  { code: 'en', name: 'English', flagSrc: circleFlag('gb') },
]

const MenuIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
    <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const AIExpertIcon = () => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path d="M26.2 15.2c0 6.1-4.85 10.8-10.82 10.8-1.7 0-3.3-.39-4.7-1.1L5.2 27l1.84-4.6a10.7 10.7 0 0 1-2.48-6.89C4.56 9.45 9.4 4.7 15.38 4.7c5.97 0 10.82 4.56 10.82 10.5Z" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
    <path d="m16 7.45 2.1 5.3 5.55 2.2-5.55 2.2L16 22.5l-2.1-5.35-5.55-2.2 5.55-2.2L16 7.45Z" fill="#d4bd2d" stroke="#fff8cd" strokeWidth=".7" strokeLinejoin="round" />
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

const SiteHeader = ({
  showSearch = false,
  searchValue = '',
  onSearchChange,
  onSearchSubmit,
  searchPlaceholder = 'ابحث عن منتج، مورد، مصنع...',
}) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef(null)
  const user = useSelector(selectUser)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [deliverOpen, setDeliverOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const deliverRef = useRef(null)
  const langRef = useRef(null)

  const [language, setLanguage] = useState('ar')
  const [deliverCountry, setDeliverCountry] = useState('SY')
  const [deliverCity, setDeliverCity] = useState('')
  const [deliverZip, setDeliverZip] = useState('')
  const [deliverPicker, setDeliverPicker] = useState(null)

  const activeCountry = DELIVERY_COUNTRIES.find((c) => c.code === deliverCountry) || DELIVERY_COUNTRIES[0]
  const activeLanguage = UI_LANGUAGES.find((l) => l.code === language) || UI_LANGUAGES[0]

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
    if (!deliverOpen && !langOpen) return undefined
    const onClickOutside = (e) => {
      if (deliverOpen && deliverRef.current && !deliverRef.current.contains(e.target)) {
        setDeliverOpen(false)
        setDeliverPicker(null)
      }
      if (langOpen && langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [deliverOpen, langOpen])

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

  // اختيار صورة للبحث بالصورة — بيحولها لـ data URI وينتقل لصفحة النتائج
  // ماشياً بالصورة عبر location state، بدون ما تنحفظ بالـ URL (كبيرة كتير)
  const imageSearchInputRef = useRef(null)
  const handleImageSearchFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const dataUri = await fileToDataUri(file)
    navigate('/search', { state: { imageQuery: { dataUri, mimeType: file.type || 'image/jpeg' } } })
  }

  // نوع الحساب (مشتري/مورّد/مدير المنصة) — جاي من roleLabel المحسوبة بـ authThunk.js
  // من حقل role الحقيقي، مش نص ثابت. null لو الباك اند لسا ما بيرسل نوع الحساب أصلاً.
  const accountRole = user?.roleLabel || null
  const accountAvatar = user?.avatarUrl || user?.avatar_url || user?.avatar || user?.profileImage || buyerAvatar

  return (
    <header className="site-header" dir="rtl">
      <div className="site-header__inner">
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

        {/* Figma node 96:10532 "Search Bar Card" — موجودة فقط بصفحات النتائج (عبر
            showSearch)، مش بصفحة Home اللي عندها شريط بحث كبير خاص جوا الهيرو */}
        {showSearch && (
          <form
            className="site-header__search"
            dir="ltr"
            onSubmit={(e) => { e.preventDefault(); onSearchSubmit?.(e) }}
          >
            <button type="submit" className="site-header__search-btn">
              <SearchIcon />
              <span dir="auto">بحث</span>
            </button>
            <input
              className="site-header__search-input"
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder={searchPlaceholder}
              dir="rtl"
            />
            <input
              type="file"
              accept="image/*"
              ref={imageSearchInputRef}
              onChange={handleImageSearchFile}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="site-header__search-camera"
              aria-label="بحث بالصورة"
              title="بحث بالصورة"
              onClick={() => imageSearchInputRef.current?.click()}
            >
              <CameraIcon />
            </button>
          </form>
        )}

        <nav className={`site-header__nav${menuOpen ? ' site-header__nav--open' : ''}`}>
          {/* Figma node 134:7077 "top bar" / Frame 1108 — الترتيب البصري الحقيقي من
              اليمين لليسار: التوصيل إلى SY، اللغة، القلب، السلة، ثم تسجيل الدخول/إنشاء
              حساب. بما إنه الـ nav كله dir=rtl، أول عنصر بالـ DOM هون بيطلع أقصى اليمين. */}
          <div className="site-header__mobile-utility">
            <div className="site-header__utility-item site-header__utility-item--deliver" ref={deliverRef}>
              <button
                type="button"
                className="site-header__deliver-item"
                aria-expanded={deliverOpen}
                onClick={() => { setDeliverOpen((o) => !o); setDeliverPicker(null); setLangOpen(false) }}
              >
                <LocationPinIcon />
                <span className="site-header__deliver-place">{activeCountry.name}</span>
              </button>

              {deliverOpen && (
                <div className="site-header__dropdown site-header__dropdown--deliver" dir="rtl">
                  <p className="site-header__dropdown-title">مكان التوصيل</p>

                  <label className="site-header__dropdown-field">
                    <span>الدولة</span>
                    <div className="site-header__custom-select">
                      <button
                        type="button"
                        className={`site-header__custom-select-trigger ${deliverPicker === 'country' ? 'is-open' : ''}`}
                        aria-expanded={deliverPicker === 'country'}
                        onClick={() => setDeliverPicker((picker) => picker === 'country' ? null : 'country')}
                      >
                        <span className="site-header__custom-select-value">
                          <img src={circleFlag(activeCountry.code.toLowerCase())} alt="" />
                          {activeCountry.name}
                        </span>
                        <ChevronDownSmallIcon />
                      </button>
                      {deliverPicker === 'country' && (
                        <div className="site-header__custom-select-menu">
                          {DELIVERY_COUNTRIES.map((country) => (
                            <button
                              type="button"
                              key={country.code}
                              className={country.code === deliverCountry ? 'is-selected' : ''}
                              onClick={() => { setDeliverCountry(country.code); setDeliverCity(''); setDeliverPicker(null) }}
                            >
                              <img src={circleFlag(country.code.toLowerCase())} alt="" />
                              <span>{country.name}</span>
                              {country.code === deliverCountry && <CheckIcon />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </label>

                  <label className="site-header__dropdown-field">
                    <span>المدينة</span>
                    <div className="site-header__custom-select">
                      <button
                        type="button"
                        className={`site-header__custom-select-trigger ${deliverPicker === 'city' ? 'is-open' : ''}`}
                        aria-expanded={deliverPicker === 'city'}
                        onClick={() => setDeliverPicker((picker) => picker === 'city' ? null : 'city')}
                      >
                        <span className={`site-header__custom-select-value ${deliverCity ? '' : 'is-placeholder'}`}>
                          {deliverCity || 'اختر المدينة'}
                        </span>
                        <ChevronDownSmallIcon />
                      </button>
                      {deliverPicker === 'city' && (
                        <div className="site-header__custom-select-menu site-header__custom-select-menu--city">
                          {activeCountry.cities.map((city) => (
                            <button
                              type="button"
                              key={city}
                              className={city === deliverCity ? 'is-selected' : ''}
                              onClick={() => { setDeliverCity(city); setDeliverPicker(null) }}
                            >
                              <span>{city}</span>
                              {city === deliverCity && <CheckIcon />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </label>

                  <label className="site-header__dropdown-field">
                    <span>الرمز البريدي <em>(اختياري)</em></span>
                    <input
                      type="text"
                      value={deliverZip}
                      onChange={(e) => setDeliverZip(e.target.value)}
                      placeholder="مثال: 12345"
                    />
                  </label>

                  <button type="button" className="site-header__dropdown-apply" onClick={() => { setDeliverOpen(false); setDeliverPicker(null) }}>
                    تطبيق
                  </button>
                </div>
              )}
            </div>

            <span className="site-header__utility-divider site-header__utility-divider--location-language" aria-hidden="true" />

            <div className="site-header__utility-item" ref={langRef}>
              <button
                type="button"
                className="site-header__lang-item"
                aria-expanded={langOpen}
                onClick={() => { setLangOpen((o) => !o); setDeliverOpen(false) }}
              >
                <img className="site-header__lang-flag" src={activeLanguage.flagSrc} alt="" />
                <span dir="auto">{activeLanguage.name}</span>
                <ChevronDownSmallIcon />
              </button>

              {langOpen && (
                <div className="site-header__dropdown site-header__dropdown--lang" dir="rtl">
                  {UI_LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      className={`site-header__dropdown-lang-option${l.code === language ? ' site-header__dropdown-lang-option--active' : ''}`}
                      onClick={() => { setLanguage(l.code); setLangOpen(false); showAppLoader() }}
                    >
                      <span className="site-header__dropdown-lang-option-label">
                        <img className="site-header__dropdown-lang-flag" src={l.flagSrc} alt="" />
                        <span dir="auto">{l.name}</span>
                      </span>
                      {l.code === language && <CheckIcon />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="site-header__utility-divider" aria-hidden="true" />

            <button type="button" className="site-header__icon-btn" aria-label="المفضلة" onClick={() => { setMenuOpen(false); showAppLoader(); navigate('/favorites') }}>
              <HeartIcon />
            </button>
            <button type="button" className="site-header__icon-btn" aria-label="السلة" onClick={() => { setMenuOpen(false); showAppLoader(); navigate('/cart') }}>
              <CartIcon />
              <span className="site-header__mobile-only-text">السلة</span>
            </button>
          </div>

          <div className="site-header__mobile-actions">
            {/* بصفحات فيها شريط بحث بالهيدر (showSearch) بيختفي زر "اسأل خبير AI"
                لأنه مساحة الهيدر مزحومة أصلاً بالبحث + أيقونات اليوتيليتي */}
            {!showSearch && (
              <Link to="/chat" className="site-header__ai-cta site-header__ai-cta--icon" aria-label="خبير الذكاء الاصطناعي" title="خبير الذكاء الاصطناعي" onClick={() => setMenuOpen(false)}>
                <AIExpertIcon />
              </Link>
            )}
            {user ? (
              <div className="site-header__account" ref={accountRef}>
                <button
                  type="button"
                  className="site-header__account-trigger"
                  aria-label="حسابي"
                  aria-expanded={accountOpen}
                  onClick={() => setAccountOpen((open) => !open)}
                >
                  <span className="site-header__account-identity">
                    <strong>{user.name || 'مستخدم'}</strong>
                    {accountRole && <span>{accountRole}</span>}
                  </span>
                  <img className="site-header__account-avatar" src={accountAvatar} alt="" />
                </button>

                {accountOpen && (
                  <div className="site-header__account-menu">
                    <div className="site-header__account-menu-header">
                      <img className="site-header__account-menu-avatar" src={accountAvatar} alt="" />
                      <div className="site-header__account-menu-identity">
                        <strong>{user.name || 'مستخدم'}</strong>
                        {accountRole && <span>{accountRole}</span>}
                      </div>
                    </div>
                    <Link
                      to="/account/settings"
                      className="site-header__account-menu-item"
                      onClick={() => setAccountOpen(false)}
                    >
                      <SettingsIcon />
                      <span>إعدادات الحساب</span>
                    </Link>
                    <a href="#" className="site-header__account-menu-item" onClick={() => setAccountOpen(false)}>
                      <OrdersIcon />
                      <span>طلباتي</span>
                    </a>
                    <Link
                      to="/account/subscription"
                      className="site-header__account-menu-item"
                      onClick={() => setAccountOpen(false)}
                    >
                      <SubscriptionIcon />
                      <span>الاشتراك والاستخدام</span>
                    </Link>
                    <span className="site-header__account-menu-divider" aria-hidden="true" />
                    <button
                      type="button"
                      className="site-header__account-menu-item site-header__account-menu-item--danger"
                      onClick={handleLogout}
                    >
                      <LogoutIcon />
                      <span>تسجيل الخروج</span>
                    </button>
                    <button
                      type="button"
                      className="site-header__account-menu-item site-header__account-menu-item--danger"
                      onClick={handleLogoutAll}
                    >
                      <LogoutIcon />
                      <span>تسجيل الخروج من كل الأجهزة</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="site-header__btn-plain" onClick={() => setMenuOpen(false)}>
                  تسجيل الدخول
                </Link>
                <Link to="/signup" className="site-header__btn-primary" onClick={() => setMenuOpen(false)}>
                  إنشاء حساب
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

export default SiteHeader
