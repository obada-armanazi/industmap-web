import { Link } from 'react-router-dom'
import './HomeProductCard.css'

// Figma node 134:6965 "Product Card" (Home Desktop، file INDUSTMAP - PROJECT)
// نفس ملاحظة باقي كومبوننتس Figma: ما منحط dir="rtl" ع الجذر — النصوص وحدها dir="auto"
const CameraIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1Z" stroke="#174b59" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="12" cy="14" r="3.2" stroke="#174b59" strokeWidth="1.5" />
  </svg>
)

const StarIcon = () => (
  <svg viewBox="0 0 14 14" width="14" height="14" fill="none">
    <path d="M7 1l1.8 3.7 4 .6-2.9 2.8.7 4L7 10.2 3.4 12.1l.7-4L1.2 5.3l4-.6L7 1z" fill="#fbbf24" />
  </svg>
)

const CheckIcon = () => (
  <svg viewBox="0 0 10 10" width="10" height="10" fill="none">
    <path d="M2 5l2 2 4-4" stroke="#115f2e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const COUNTRY_FLAG_EMOJI = { EG: '🇪🇬', SA: '🇸🇦', AE: '🇦🇪', TR: '🇹🇷' }

// زر "طلب عرض سعر" مش هون — صار حصراً جوا صفحة تفاصيل المنتج (single product page).
// الكرت كله صار رابط لهاي الصفحة (/product/:id) بدل زر بيفتح صفحة تسجيل الدخول.
const HomeProductCard = ({ product }) => {
  const p = product || {}

  return (
    <Link to={p.id ? `/product/${p.id}` : '#'} className="hpc" dir="ltr">
      <div className="hpc__image-wrap">
        {p.image && <img src={p.image} alt="" className="hpc__image" />}
        <div className="hpc__image-overlay">
          <button
            type="button"
            className="hpc__visual-search"
            aria-label="بحث بالصورة"
            onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
          >
            <CameraIcon />
          </button>
          <div className="hpc__badge-stack">
            {p.highlight && <span className="hpc__highlight-badge">{p.highlight}</span>}
            {typeof p.matchScore === 'number' && (
              <span className="hpc__match-badge" dir="auto">تطابق {p.matchScore}%</span>
            )}
          </div>
        </div>
      </div>

      <div className="hpc__body">
        <div className="hpc__badges-row">
          <div className="hpc__badges">
            {p.verified !== false && (
              <span className="hpc__verified-badge">
                <span dir="auto">مؤثق</span>
                <CheckIcon />
              </span>
            )}
            {p.certified !== false && <span className="hpc__certified-badge" dir="auto">معتمد</span>}
          </div>
          <span className="hpc__category" dir="auto">{p.category ?? 'معدات السوائل'}</span>
        </div>

        <p className="hpc__name" dir="auto">{p.name ?? 'مضخة طرد مركزي صناعية'}</p>
        <p className="hpc__desc" dir="auto">
          {p.description ?? 'مضخة عالية الكفاءة مخصصة للمصانع ومعالجة المياه الشاقة بمواصفات مطابقة للمواصفة القياسية المصرية.'}
        </p>

        <div className="hpc__meta-row">
          <div className="hpc__meta">
            <span dir="auto">{p.experience ?? '10+ سنوات'}</span>
            <span className="hpc__meta-divider">|</span>
            <span className="hpc__meta-country">
              <span dir="auto">{p.countryName ?? 'مصر'}</span>
              <span className="hpc__meta-flag">{p.countryFlag || COUNTRY_FLAG_EMOJI[p.countryCode ?? 'EG']}</span>
            </span>
          </div>
          <div className="hpc__rating">
            <span dir="auto">({p.reviewCount ?? 112} تقييم)</span>
            <span className="hpc__rating-value">{p.rating ?? 4.6}</span>
            <StarIcon />
          </div>
        </div>

        <div className="hpc__divider" />

        <div className="hpc__price-row">
          <span className="hpc__price" dir="auto">{p.price ?? '4,200  ج.م / قطعة'}</span>
          <span className="hpc__moq" dir="auto">{p.moq ?? 'الحد الأدنى: 5 قطع'}</span>
        </div>
      </div>
    </Link>
  )
}

export default HomeProductCard
