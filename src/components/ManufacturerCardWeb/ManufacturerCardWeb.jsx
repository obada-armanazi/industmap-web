import './ManufacturerCardWeb.css'

// Figma: node 96:10092 "Manufacturer Card Item" (ملف INDUSTMAP - PROJECT، node-id 96:10048)
// ملاحظة مهمة: الصفحة كلها (html) عنا dir="ltr" افتراضياً، وكل صفحة RTL بتفعّلها يدوياً.
// كود Figma المُصدَّر ما بيحط dir="rtl" على أي عنصر flex — لأنه رتّب عناصر الـ DOM
// بنفسه بالترتيب البصري الصحيح (يمين/يسار) بافتراض flex عادي LTR. فلو حطينا dir="rtl"
// هون رح ينعكس ترتيب كل صف flex وينكسر التصميم. فبالتالي ما بنحط dir="rtl" على أي
// container هون — بس بنسيب النصوص العربية على dir="auto" متل ما طلعت من Figma بالضبط.
const StarIcon = () => (
  <svg viewBox="0 0 14 24" width="14" height="24" fill="none">
    <path d="M7 3l1.6 3.3 3.6.5-2.6 2.5.6 3.6L7 11.1l-3.2 1.8.6-3.6-2.6-2.5 3.6-.5L7 3z" fill="#fbbf24" />
  </svg>
)

const COUNTRY_FLAGS = {
  SA: { bg: '#115f2e', stripe: '#ffffff' },
  EG: { bg: '#c8102e', stripe: '#000000' },
  AE: { bg: '#00732f', stripe: '#ffffff' },
  TR: { bg: '#e30a17', stripe: '#ffffff' },
}

const CountryFlag = ({ code = 'SA' }) => {
  const cfg = COUNTRY_FLAGS[code] || COUNTRY_FLAGS.SA
  return (
    <span className="mcw-flag" style={{ background: cfg.bg }}>
      <span className="mcw-flag__stripe" style={{ background: cfg.stripe }} />
    </span>
  )
}

const ManufacturerCardWeb = ({ manufacturer, onViewProfile }) => {
  const m = manufacturer || {}
  const certs = m.certs ?? ['ISO 9001', 'ISO 14001']

  return (
    <div className="mcw" dir="ltr">
      <div className="mcw__top">
        <span className="mcw__matching-badge">{m.matchCount ?? 8} منتجات مطابقة</span>

        <div className="mcw__row">
          <div className="mcw__info">
            <div className="mcw__header-row">
              <div className="mcw__trust-ratings">
                <span className="mcw__review-count" dir="auto">({m.reviewCount ?? 96} تقييم)</span>
                <span className="mcw__rating-value-wrap">
                  <span className="mcw__rating-value">{m.rating ?? 4.8}</span>
                  <StarIcon />
                </span>
              </div>
              <div className="mcw__name-stack">
                {m.verified !== false && <span className="mcw__verified-badge" dir="auto">موثّق</span>}
                <p className="mcw__name" dir="auto">{m.name ?? 'مصنع الخليج للمعدات والآلات'}</p>
              </div>
            </div>

            <div className="mcw__origin-row">
              <span className="mcw__category" dir="auto">{m.category ?? 'فئة معتمدة في توريد المضخات'}</span>
              <span className="mcw__divider">|</span>
              <div className="mcw__country">
                <span className="mcw__country-name" dir="auto">{m.countryName ?? 'السعودية'}</span>
                <CountryFlag code={m.countryCode ?? 'SA'} />
              </div>
            </div>

            <p className="mcw__desc" dir="auto">
              {m.description ?? 'توفير الحلول الهيدروليكية المتكاملة ومضخات غاطسة شاقة لقطاعات النفط والمياه.'}
            </p>

            <div className="mcw__certs-row">
              {certs.map((cert) => (
                <span key={cert} className="mcw__cert-badge">{cert}</span>
              ))}
              <span className="mcw__certs-label" dir="auto">الشهادات:</span>
            </div>
          </div>

          <div className="mcw__avatar">
            {m.logo ? <img src={m.logo} alt="" /> : null}
          </div>
        </div>
      </div>

      <button type="button" className="mcw__cta" onClick={onViewProfile}>
        عرض الملف التعريفي
      </button>
    </div>
  )
}

export default ManufacturerCardWeb
