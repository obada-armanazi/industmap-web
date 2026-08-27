import { Link } from 'react-router-dom'
import './HomeProductCard.css'

// Figma node 134:6965 "Product Card" (Home Desktop، file INDUSTMAP - PROJECT)
// نفس ملاحظة باقي كومبوننتس Figma: ما منحط dir="rtl" ع الجذر — النصوص وحدها dir="auto"
// ريديزاين بصري ليطابق كروت منتجات Alibaba.com (نفس الهيكلية/الأبعاد/الكثافة) —
// البروبس والـ routing زي ما هي، بس شكل الكرت اتغيّر بالكامل.
const CameraIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none">
    <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1Z" stroke="#4a5560" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="12" cy="14" r="3.2" stroke="#4a5560" strokeWidth="1.5" />
  </svg>
)

const CheckIcon = () => (
  <svg viewBox="0 0 10 10" width="9" height="9" fill="none">
    <path d="M2 5l2 2 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// تقسيم نص السعر لرقم كبير + وحدة/عملة أصغر وأخف، زي كروت Alibaba
// (مثال: "4,200  ج.م / قطعة" => رقم "4,200" ووحدة "ج.م / قطعة")
const splitPrice = (priceStr = '') => {
  const match = String(priceStr).match(/^([\d.,]+(?:\s*-\s*[\d.,]+)?)\s*(.*)$/)
  if (match && match[1]) return { main: match[1], unit: match[2] }
  return { main: priceStr, unit: '' }
}

// عنوان المنتج ماكس 105 حرف بدون احتساب الفراغات (طلب صريح) — بنقص الزيادة
// وبنضيف "…" لو قص فعلاً، بدون ما نأثر على الفراغات نفسها بالعد
const MAX_TITLE_CHARS = 80
const truncateTitle = (name = '') => {
  const str = String(name)
  let nonSpaceCount = 0
  for (let i = 0; i < str.length; i += 1) {
    if (str[i] !== ' ') nonSpaceCount += 1
    if (nonSpaceCount > MAX_TITLE_CHARS) return `${str.slice(0, i)}…`
  }
  return str
}

// زر "طلب عرض سعر" مش هون — صار حصراً جوا صفحة تفاصيل المنتج (single product page).
// الكرت كله صار رابط لهاي الصفحة (/product/:id) بدل زر بيفتح صفحة تسجيل الدخول.
const HomeProductCard = ({ product }) => {
  const p = product || {}
  const { main: priceMain, unit: priceUnit } = splitPrice(p.price ?? '4,200  ج.م / قطعة')
  // سعر "قبل" اختياري (خصم) — نفس نمط fobPriceTmp/fobPrice المؤكد بكروت Alibaba
  // الحقيقية (docs/alibaba-design-system.md §2): سعر أعلى يُعرض جنب السعر الحالي
  // الأقل بخط مشطوب. بروب اختياري بالكامل، ما بيأثر على أي استدعاء حالي ما بيمررها.
  const oldPriceMain = p.oldPrice ? splitPrice(p.oldPrice).main : null

  return (
    <Link to={p.id ? `/product/${p.id}` : '#'} className="hpc" dir="ltr">
      <div className="hpc__image-wrap">
        {p.image && <img src={p.image} alt="" className="hpc__image" />}

        {(p.certified !== false || typeof p.matchScore === 'number') && (
          <div className="hpc__badge-stack">
            {p.certified !== false && <span className="hpc__cert-chip" dir="auto">معتمد</span>}
            {typeof p.matchScore === 'number' && (
              <span className="hpc__match-chip" dir="auto">تطابق {p.matchScore}%</span>
            )}
          </div>
        )}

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
        <p className="hpc__name" dir="auto">{truncateTitle(p.name ?? 'مضخة طرد مركزي صناعية')}</p>

        <div className="hpc__price-row">
          <span className="hpc__price" dir="auto">
            {priceMain}
            {priceUnit && <span className="hpc__price-unit"> {priceUnit}</span>}
          </span>
          {oldPriceMain && (
            <span className="hpc__price-old" dir="auto">{oldPriceMain}</span>
          )}
        </div>

        {/* MOQ + عدد مرات البيع بسطر واحد — نفس نمط MOQ: {n} المؤكد بـ
            docs/alibaba-design-system.md §2. لو ما انمرر moqCount/soldCount
            (استدعاءات قديمة) منرجع لنص p.moq الجاهز كـ fallback بدون ما نكسرها. */}
        <p className="hpc__moq" dir="auto">
          {typeof p.moqCount === 'number'
            ? <>MOQ : {p.moqCount.toLocaleString('ar')} قطعة{typeof p.soldCount === 'number' ? ` , ${p.soldCount.toLocaleString('ar')} مرة تم بيعها` : ''}</>
            : (p.moq ?? 'الحد الأدنى: 5 قطع')}
        </p>

        {/* سطر معلومات المصنع: موثّق (اختياري) · سنوات وجوده بالمنصة · رمز
            الدولة (SY/AE/CN...) فقط بدون علم أو اسم كامل — متل Alibaba بالضبط */}
        <div className="hpc__trust-row" dir="auto">
          {p.verified !== false && (
            <>
              <span className="hpc__verified">
                <CheckIcon />
                <span dir="auto">موثّق</span>
              </span>
              <span className="hpc__trust-dot">·</span>
            </>
          )}
          <span dir="auto">{p.experience ?? '10+ سنوات'}</span>
          <span className="hpc__trust-dot">·</span>
          <span dir="auto">{p.countryCode ?? 'EG'}</span>
        </div>
      </div>
    </Link>
  )
}

export default HomeProductCard
