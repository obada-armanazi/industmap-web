import { useEffect, useRef, useState } from 'react'

// ⚠️ هاد المكوّن مشترك بين صفحة تسجيل الدخول (Auth.jsx) وأي مكان تاني بيحتاج
// نفس خانة رقم الهاتف (متل إعدادات الحساب) — حتى يضلوا متطابقين شكلاً وسلوكاً
// بمكان واحد. الستايل نفسه (auth-field / auth-phone / auth-country-menu) جاي
// من Auth.css، فأي صفحة بتستخدم PhoneField لازم تعمل import لملف Auth.css.

export const circleFlag = (code) => `https://hatscripts.github.io/circle-flags/flags/${code}.svg`

export const PHONE_COUNTRIES = [
  { name: 'سوريا', code: 'sy', dial: '+963', placeholder: '944123456' },
  { name: 'السعودية', code: 'sa', dial: '+966', placeholder: '501234567' },
  { name: 'الإمارات', code: 'ae', dial: '+971', placeholder: '501234567' },
  { name: 'مصر', code: 'eg', dial: '+20', placeholder: '1012345678' },
  { name: 'البحرين', code: 'bh', dial: '+973', placeholder: '36001234' },
  { name: 'الأردن', code: 'jo', dial: '+962', placeholder: '790123456' },
  { name: 'الكويت', code: 'kw', dial: '+965', placeholder: '50001234' },
  { name: 'قطر', code: 'qa', dial: '+974', placeholder: '33123456' },
]

// ما منفرض أي عدد أرقام ثابت ولا تجميع بمسافات — كل دولة عندها طول رقم وصيغة
// مختلفة (وممكن يبلش الرقم بـ 0 أو لأ حسب الدولة/المشترك)، فبنترك المستخدم
// يكتب رقمه زي ما هو تماماً، وبس منشيل أي محرف مو رقم (مسافات/شرطات لو لصق الرقم).
export const formatPhone = (value) => value.replace(/\D/g, '')

export const PhoneField = ({ value, onChange, country, onCountryChange, required = false, label = 'رقم الهاتف' }) => {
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
      {label && <span className="auth-field__label">{label}</span>}
      <div className="auth-phone" dir="ltr" ref={ref}>
        <button type="button" className={`auth-phone__country ${open ? 'is-open' : ''}`} onClick={() => { setOpen((current) => !current); setSearch('') }} aria-expanded={open} aria-label="اختيار رمز الدولة">
          <img src={circleFlag(country.code)} alt="" />
          <b>{country.dial}</b><i />
        </button>
        {open && (
          <div className="auth-country-menu" dir="rtl">
            <div className="auth-country-menu__search"><input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث عن دولة أو كود" /><span>⌕</span></div>
            <div className="auth-country-menu__list">
              {countries.map((item) => <button type="button" key={item.code} onClick={() => { onCountryChange(item); onChange(formatPhone(value)); setOpen(false) }}><img src={circleFlag(item.code)} alt="" /><span>{item.name}</span><b dir="ltr">{item.dial}</b></button>)}
            </div>
          </div>
        )}
        <input type="tel" required={required} inputMode="numeric" value={value} onChange={(e) => onChange(formatPhone(e.target.value))} placeholder={country.placeholder} />
      </div>
    </label>
  )
}

export default PhoneField
