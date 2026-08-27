import { Link } from 'react-router-dom'
import './HomeProductCard.css'

// Figma node 134:6965 "Product Card" (Home Desktop، file INDUSTMAP - PROJECT)
// إعادة تصميم الشكل ليطابق نمط كروت Alibaba: صورة مربعة + أيقونة بحث بالصورة
// بزاوية الصورة، عنوان مقتضب سطرين، سعر بارز، MOQ، وسطر ميتاداتا مضغوط بالأسفل
// (سنوات الخبرة + مؤثّق من جهة، وكود الدولة من الجهة التانية) — بدون كل الشارات
// وسطر الوصف والتقييم يلي كانوا موجودين قبل.
const CameraIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
    <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1Z" stroke="#174b59" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="12" cy="14" r="3.2" stroke="#174b59" strokeWidth="1.5" />
  </svg>
)

const CheckIcon = () => (
  <svg viewBox="0 0 10 10" width="9" height="9" fill="none">
    <path d="M2 5l2 2 4-4" stroke="#115f2e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// زر "طلب عرض سعر" مش هون — صار حصراً جوا صفحة تفاصيل المنتج (single product page).
// الكرت كله صار رابط لهاي الصفحة (/product/:id) بدل زر بيفتح صفحة تسجيل الدخول.
const HomeProductCard = ({ product }) => {
  const p = product || {}

  return (
    <Link to={p.id ? `/product/${p.id}` : '#'} className="hpc" dir="ltr">
      <div className="hpc__image-wrap">
        {p.image && <img src={p.image} alt="" className="hpc__image" />}
        <button
          type="button"
          className="hpc__visual-search"
          aria-label="بحث بالصورة"
          onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
        >
          <CameraIcon />
        </button>
      </div>

      <div className="hpc__body">
        <p className="hpc__name" dir="auto">{p.name ?? 'مضخة طرد مركزي صناعية'}</p>

        <div className="hpc__price-row">
          <span className="hpc__price" dir="auto">{p.price ?? '4,200  ج.م / قطعة'}</span>
        </div>
        <p className="hpc__moq" dir="auto">{p.moq ?? 'الحد الأدنى: 5 قطع'}</p>

        <div className="hpc__footer-row">
          <span className="hpc__footer-meta">
            <span dir="auto">{p.experience ?? '10+ سنوات'}</span>
            {p.verified !== false && (
              <span className="hpc__verified-badge">
                <CheckIcon />
                <span dir="auto">موثّق</span>
              </span>
            )}
          </span>
          <span className="hpc__footer-country" dir="auto">{p.countryCode ?? 'EG'}</span>
        </div>
      </div>
    </Link>
  )
}

export default HomeProductCard
