import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import { useImageSearch } from '../../hooks/useImageSearch'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import HomeProductCard from '../../components/HomeProductCard/HomeProductCard'
import ManufacturerCardWeb from '../../components/ManufacturerCardWeb/ManufacturerCardWeb'
import waterPumpImage from '../../assets/web-photos/products/water-pump.jpg'
import robotArmImage from '../../assets/web-photos/products/robot-arm.jpg'
import electricMotorImage from '../../assets/web-photos/products/electric-motor.jpg'
import airCompressorImage from '../../assets/web-photos/products/air-compressor.jpg'
import forkliftImage from '../../assets/web-photos/products/forklift.jpg'
import dieselGeneratorImage from '../../assets/web-photos/products/diesel-generator.jpg'
import hydraulicPumpImage from '../../assets/web-photos/products/hydraulic-pump.jpg'
import conveyorBeltImage from '../../assets/web-photos/products/conveyor-belt.jpg'
import coolingUnitImage from '../../assets/web-photos/products/cooling-unit.jpg'
import './Search.css'

// Figma node 96:10453 "Frame 1123" (صفحة Search Results — Products Tab، 96:10407) —
// نفس ترتيب الـ DOM الخام تماماً (جديد، مورد موثوق، معتمد، خبرة +5، التسليم خلال 20
// يوماً) بيطلع صح بصرياً تحت dir="rtl" الموروث من search-results (أول عنصر بالمصفوفة
// = أقصى اليمين)
const FILTER_CHIPS = ['جديد', 'مورد موثوق', 'معتمد', 'خبرة +5 سنوات', 'التسليم خلال 20 يوماً']
const MANUFACTURER_FILTER_CHIPS = ['خبرة +5 سنوات', 'الشهادات (CE, ISO)', 'مورد موثوق', 'جديد']

// Figma node 96:10411 "Product Card" (صفحة Search Results — Products Tab، 96:10407)
// — نفس كومبوننت HomeProductCard المستخدم بصفحة Home (134:6965)، شكل الكرت متطابق
// حرفياً (نفس الديفولت props: مضخة طرد مركزي، 4.6، 112 تقييم...الخ)
const MOCK_PRODUCTS = [
  {
    id: 1,
    name: 'مضخة طرد مركزي صناعية',
    category: 'معدات السوائل',
    description: 'مضخة عالية الكفاءة مخصصة للمصانع ومعالجة المياه الشاقة بمواصفات مطابقة للمواصفة القياسية المصرية.',
    price: '4,200  ج.م / قطعة',
    moq: 'الحد الأدنى: 5 قطع',
    rating: 4.6,
    reviewCount: 112,
    experience: '10+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'أقل سعر',
    image: waterPumpImage,
    tags: ['مورد موثوق', 'التسليم خلال 20 يوماً'],
  },
  {
    id: 2,
    name: 'روبوت ذراع صناعي 6 محاور',
    category: 'الأتمتة الصناعية',
    description: 'دقة تكرار عالية لخطوط التجميع واللحام والتعبئة الآلية مع تحكم برمجي كامل.',
    price: '3,200  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
    rating: 4.8,
    reviewCount: 76,
    experience: '8+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'الأكثر مبيعاً',
    image: robotArmImage,
    tags: ['جديد', 'معتمد'],
  },
  {
    id: 3,
    name: 'محرك كهربائي صناعي 3 فاز',
    category: 'المحركات الكهربائية',
    description: 'كفاءة طاقة عالية لتشغيل المعدات الثقيلة بشكل مستمر مع ضمان 3 سنوات.',
    price: '540  دولار / قطعة',
    moq: 'الحد الأدنى: 2 قطعة',
    rating: 4.5,
    reviewCount: 98,
    experience: '12+ سنة',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'عرض خاص',
    image: electricMotorImage,
    tags: ['خبرة +5 سنوات', 'معتمد'],
  },
  {
    id: 4,
    name: 'ضاغط هواء صناعي',
    category: 'معدات الضغط',
    description: 'ضغط تشغيل ثابت وموثوق للورش والخطوط الإنتاجية متوسطة وكبيرة الحجم.',
    price: '780  دولار / قطعة',
    moq: 'الحد الأدنى: 3 قطع',
    rating: 4.4,
    reviewCount: 54,
    experience: '6+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'أقل سعر',
    image: airCompressorImage,
    tags: ['مورد موثوق', 'خبرة +5 سنوات'],
  },
  {
    id: 5,
    name: 'رافعة شوكية كهربائية',
    category: 'معدات المناولة',
    description: 'حمولة تشغيل عالية وبطارية طويلة العمر لمناولة البضائع داخل المستودعات.',
    price: '11,500  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
    rating: 4.9,
    reviewCount: 67,
    experience: '9+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'الأعلى تقييماً',
    image: forkliftImage,
    tags: ['جديد', 'التسليم خلال 20 يوماً'],
  },
  {
    id: 6,
    name: 'مولد كهربائي صناعي ديزل',
    category: 'أنظمة الطاقة الاحتياطية',
    description: 'يوفر طاقة احتياطية موثوقة للمصانع والمنشآت الكبرى عند انقطاع الكهرباء.',
    price: '6,900  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
    rating: 4.7,
    reviewCount: 81,
    experience: '11+ سنة',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'موصى به',
    image: dieselGeneratorImage,
    tags: ['خبرة +5 سنوات', 'مورد موثوق'],
  },
]

// Figma node 96:10092/93/95/96/98/99 — بيانات تمثيلية بنفس نمط الكروت الست الظاهرة بالتصميم
const MOCK_MANUFACTURERS = [
  {
    id: 1,
    name: 'مصنع الخليج للمعدات والآلات',
    matchCount: 8,
    rating: 4.8,
    reviewCount: 96,
    verified: true,
    category: 'فئة معتمدة في توريد المضخات',
    countryName: 'السعودية',
    countryCode: 'SA',
    description: 'توفير الحلول الهيدروليكية المتكاملة ومضخات غاطسة شاقة لقطاعات النفط والمياه.',
    certs: ['ISO 9001', 'ISO 14001'],
    tags: ['مورد موثوق', 'الشهادات (CE, ISO)'],
  },
  {
    id: 2,
    name: 'مصنع الخليج للمعدات والآلات',
    matchCount: 8,
    rating: 4.8,
    reviewCount: 96,
    verified: true,
    category: 'فئة معتمدة في توريد المضخات',
    countryName: 'السعودية',
    countryCode: 'SA',
    description: 'توفير الحلول الهيدروليكية المتكاملة ومضخات غاطسة شاقة لقطاعات النفط والمياه.',
    certs: ['ISO 9001', 'ISO 14001'],
    tags: ['مورد موثوق', 'خبرة +5 سنوات'],
  },
  {
    id: 3,
    name: 'مصنع الخليج للمعدات والآلات',
    matchCount: 8,
    rating: 4.8,
    reviewCount: 96,
    verified: true,
    category: 'فئة معتمدة في توريد المضخات',
    countryName: 'السعودية',
    countryCode: 'SA',
    description: 'توفير الحلول الهيدروليكية المتكاملة ومضخات غاطسة شاقة لقطاعات النفط والمياه.',
    certs: ['ISO 9001', 'ISO 14001'],
    tags: ['جديد'],
  },
  {
    id: 4,
    name: 'مصنع الخليج للمعدات والآلات',
    matchCount: 8,
    rating: 4.8,
    reviewCount: 96,
    verified: true,
    category: 'فئة معتمدة في توريد المضخات',
    countryName: 'السعودية',
    countryCode: 'SA',
    description: 'توفير الحلول الهيدروليكية المتكاملة ومضخات غاطسة شاقة لقطاعات النفط والمياه.',
    certs: ['TUV', 'ISO 14001'],
    tags: ['خبرة +5 سنوات', 'الشهادات (CE, ISO)'],
  },
  {
    id: 5,
    name: 'مصنع الخليج للمعدات والآلات',
    matchCount: 8,
    rating: 4.8,
    reviewCount: 96,
    verified: true,
    category: 'فئة معتمدة في توريد المضخات',
    countryName: 'السعودية',
    countryCode: 'SA',
    description: 'توفير الحلول الهيدروليكية المتكاملة ومضخات غاطسة شاقة لقطاعات النفط والمياه.',
    certs: ['ISO 9001', 'ISO 14001'],
    tags: ['مورد موثوق'],
  },
  {
    id: 6,
    name: 'مصنع الخليج للمعدات والآلات',
    matchCount: 8,
    rating: 4.8,
    reviewCount: 96,
    verified: true,
    category: 'فئة معتمدة في توريد المضخات',
    countryName: 'السعودية',
    countryCode: 'SA',
    description: 'توفير الحلول الهيدروليكية المتكاملة ومضخات غاطسة شاقة لقطاعات النفط والمياه.',
    certs: ['TUV', 'ISO 14001'],
    tags: ['جديد', 'خبرة +5 سنوات'],
  },
]

// Keep the broad discovery state representative of the marketplace design:
// 34 products displayed across five pages and 8 matching manufacturers.
// The first page still uses the real product records above; the remaining
// entries let the tabs and pagination behave like a populated catalogue.
const DISCOVERY_PRODUCTS = Array.from({ length: 34 }, (_, index) => ({
  ...MOCK_PRODUCTS[index % MOCK_PRODUCTS.length],
  id: `discovery-product-${index + 1}`,
}))

const DISCOVERY_MANUFACTURERS = Array.from({ length: 8 }, (_, index) => ({
  ...MOCK_MANUFACTURERS[index % MOCK_MANUFACTURERS.length],
  id: `discovery-manufacturer-${index + 1}`,
}))

const SUGGESTED_CATEGORIES = [
  { name: 'الكهرباء والطاقة', sub: 'المولدات الصناعية', suppliers: '+40 مورد معتمد', image: coolingUnitImage },
  { name: 'البناء والتشييد', sub: 'معدات الحفر والرفع', suppliers: '+10 مورد معتمد', image: conveyorBeltImage },
  { name: 'النفط والغاز', sub: 'أنابيب صلب', suppliers: '+10 مورد معتمد', image: hydraulicPumpImage },
  { name: 'النفط والغاز', sub: 'أنابيب صلب', suppliers: '+10 مورد معتمد', image: waterPumpImage },
]

const NoResultIllustration = () => (
  <svg viewBox="0 0 200 180" width="200" height="180" fill="none" className="search-no-result__illustration">
    <circle cx="100" cy="90" r="60" fill="#f0f9fb" />
    <circle cx="100" cy="90" r="40" stroke="#174b59" strokeWidth="3" fill="none" />
    <path d="M130 120l20 20" stroke="#174b59" strokeWidth="4" strokeLinecap="round" />
    <path d="M85 80l30 20M115 80l-30 20" stroke="#977547" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="100" cy="90" r="8" fill="#977547" opacity="0.4" />
  </svg>
)

const CategoryCard = ({ name, sub, suppliers, image }) => (
  <div className="search-category-card" dir="rtl">
    <img className="search-category-card__image" src={image} alt="" />
    <div className="search-category-card__body">
      <span className="search-category-card__tag">{name}</span>
      <p className="search-category-card__sub">{sub}</p>
      <div className="search-category-card__footer">
        <span className="search-category-card__suppliers">{suppliers}</span>
        <span className="search-category-card__arrow">‹</span>
      </div>
    </div>
  </div>
)

const SearchErrorIcon = () => (
  <svg viewBox="0 0 48 48" width="38" height="38" fill="none" aria-hidden="true">
    <path d="M24 8l17 30H7L24 8z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M24 18v9M24 32h.01" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
)

const SearchSkeleton = () => (
  <div className="search-skeleton" aria-busy="true" aria-label="جاري تحميل نتائج البحث" dir="rtl">
    <div className="search-skeleton__summary">
      <span /><span />
    </div>
    <div className="search-skeleton__filters">
      {[96, 116, 92, 146, 120].map((width) => <span key={width} style={{ width }} />)}
    </div>
    <div className="search-skeleton__grid">
      {Array.from({ length: 8 }, (_, index) => (
        <div className="search-skeleton__card" key={index}>
          <span className="search-skeleton__image" />
          <div className="search-skeleton__body"><span /><span /><span /><span /></div>
          <span className="search-skeleton__button" />
        </div>
      ))}
    </div>
  </div>
)

const SearchError = ({ onRetry, onHome }) => (
  <div className="search-state" dir="rtl">
    <div className="search-state__panel search-state__panel--error">
      <span className="search-state__icon"><SearchErrorIcon /></span>
      <h2>حدث خطأ غير متوقع</h2>
      <p>نعتذر، حدث خطأ أثناء تحميل النتائج. يرجى المحاولة مرة أخرى.</p>
      <div className="search-state__actions">
        <button type="button" className="search-state__primary" onClick={onRetry}>إعادة المحاولة</button>
        <button type="button" className="search-state__secondary" onClick={onHome}>العودة إلى الصفحة الرئيسية</button>
      </div>
    </div>
  </div>
)

// Figma node 96:10072 "Summary Text Stack" — نتائج البحث عن "..." + تم العثور على N نتيجة
const ResultsSummary = ({ query, count }) => (
  <div className="search-results__summary" dir="rtl">
    <h2 className="search-results__summary-title" dir="auto">{`نتائج البحث عن "${query}"`}</h2>
    <p className="search-results__summary-sub" dir="auto">
      تم العثور على {count} نتيجة مطابقة لمعاييرك الصناعية
    </p>
  </div>
)

// Figma node 96:10075 "Tabs Row" — نفس ترتيب الـ DOM متل ما طلع من Figma بالضبط (بدون
// dir="rtl") لأنه التصميم رتّب التابين بشكل مقصود: تاب "جهات التصنيع" أول العنصرين
// و"المنتجات" تاني عنصر، مع justify-content: flex-end يلزقهم مع بعض عالحافة اليمين.
const TabsRow = ({ activeTab, onChange, manufacturersCount, productsCount }) => (
  <div className="search-tabs" dir="ltr">
    <button
      type="button"
      className={`search-tabs__tab ${activeTab === 'manufacturers' ? 'search-tabs__tab--active' : 'search-tabs__tab--inactive'}`}
      onClick={() => onChange('manufacturers')}
    >
      <span dir="auto">{`جهات التصنيع (${manufacturersCount})`}</span>
    </button>
    <button
      type="button"
      className={`search-tabs__tab ${activeTab === 'products' ? 'search-tabs__tab--active' : 'search-tabs__tab--inactive'}`}
      onClick={() => onChange('products')}
    >
      <span dir="auto">{`المنتجات (${productsCount})`}</span>
    </button>
  </div>
)

const ChevronLeftIcon = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
    <path d="M10 3l-5 5 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ChevronRightIcon = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
    <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const PAGE_SIZE = 8

// حساب قائمة الأرقام المعروضة، بنفس ترتيب Figma الأصلي بالضبط: تنازلي بالـ DOM
// (آخر صفحة ... صفحتين بعد الحالية، الحالية) بحيث الصفحة الحالية تطلع دايماً أقصى
// اليمين ملاصقة لزر "التالي" (زي المثال الثابت 5 ... 3 2 1 بالتصميم)
const getPageList = (current, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => total - i)
  const keep = new Set(
    [current, current + 1, current + 2, total].filter((p) => p >= 1 && p <= total)
  )
  const sorted = [...keep].sort((a, b) => a - b)
  const withDots = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) withDots.push(`dots-${p}`)
    withDots.push(p)
  })
  return withDots.reverse()
}

// Figma node 96:10051 "Pagination Inner" — صارت شغالة فعلياً (مش شكل ثابت): كبسة
// رقم أو السابق/التالي بتغيّر الصفحة الحالية وتحدّث المنتجات/الجهات المعروضة
const Pagination = ({ currentPage, totalPages, onChange }) => {
  if (totalPages <= 1) return null
  const pages = getPageList(currentPage, totalPages)

  return (
    <div className="search-pagination" dir="ltr">
      <button
        type="button"
        className="search-pagination__nav"
        aria-label="السابق"
        disabled={currentPage === 1}
        onClick={() => onChange(currentPage - 1)}
      >
        <ChevronLeftIcon />
      </button>
      <div className="search-pagination__numbers">
        {pages.map((p) =>
          typeof p === 'string' ? (
            <span key={p} className="search-pagination__dots">...</span>
          ) : (
            <button
              key={p}
              type="button"
              className={`search-pagination__num ${p === currentPage ? 'search-pagination__num--active' : ''}`}
              onClick={() => onChange(p)}
            >
              {p}
            </button>
          )
        )}
      </div>
      <button
        type="button"
        className="search-pagination__nav"
        aria-label="التالي"
        disabled={currentPage === totalPages}
        onClick={() => onChange(currentPage + 1)}
      >
        <ChevronRightIcon />
      </button>
    </div>
  )
}

const SearchResults = ({
  tab,
  onTabChange,
  products,
  manufacturers,
  pagedProducts,
  pagedManufacturers,
  totalCount,
  query,
  activeFilters,
  chipOptions,
  onToggleFilter,
  onClear,
  filtersExpanded,
  onToggleFilters,
  onQuote,
  currentPage,
  totalPages,
  onPageChange,
}) => (
  <div className="search-results" dir="rtl">
    <ResultsSummary query={query} count={totalCount} />

    <div className="search-results__topbar">
      <TabsRow
        activeTab={tab}
        onChange={onTabChange}
        manufacturersCount={manufacturers.length}
        productsCount={products.length}
      />
      <div className="search-results__filter-row">
        {/* Figma: كل الفلاتر (منتجات وجهات تصنيع) صارت بنفس شكل الـ pill الدائري
            الأبيض (96:10453 "Frame 1123")، مش بس تاب جهات التصنيع متل قبل */}
        <div className="search-results__chips search-results__chips--pill">
          {chipOptions.map((chip) => (
            <button
              key={chip}
              type="button"
              className={`search-results__chip search-results__chip--pill ${activeFilters.includes(chip) ? 'search-results__chip--active' : ''}`}
              onClick={() => onToggleFilter(chip)}
              aria-pressed={activeFilters.includes(chip)}
            >
              {chip}
            </button>
          ))}
        </div>
        <div className="search-results__actions">
          <button type="button" className="search-results__show-more" onClick={onToggleFilters}>
            <span>{filtersExpanded ? 'عرض أقل' : 'عرض المزيد'}</span>
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            className="search-results__clear"
            onClick={onClear}
            disabled={!activeFilters.length}
          >
            إزالة الكل{activeFilters.length ? ` (${activeFilters.length})` : ''}
          </button>
        </div>
      </div>
    </div>

    {tab === 'manufacturers' ? (
      <div className="search-results__manufacturers-grid">
        {pagedManufacturers.map((m) => (
          <ManufacturerCardWeb key={m.id} manufacturer={m} />
        ))}
      </div>
    ) : (
      <div className="search-results__grid">
        {pagedProducts.map((p) => (
          <HomeProductCard key={p.id} product={p} onQuote={() => onQuote?.(p)} />
        ))}
      </div>
    )}

    <Pagination currentPage={currentPage} totalPages={totalPages} onChange={onPageChange} />

    <button
      type="button"
      className="search-results__scroll-top"
      aria-label="العودة للأعلى"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      ↑
    </button>
  </div>
)

const SearchNoResult = ({ query, onRequestProduct, onBrowseCategories }) => (
  <div className="search-no-result" dir="rtl">
    <div className="search-no-result__center">
      <NoResultIllustration />
      <p className="search-no-result__msg">
        عفواً لم نجد نتائج لـ &quot;{query}&quot;
        <br />
        تأكد من كتابة الاسم بشكل صحيح.
      </p>
      <div className="search-no-result__actions">
        <button type="button" className="search-no-result__cta" onClick={onBrowseCategories}>تصفح الفئات</button>
        <button type="button" className="search-no-result__request" onClick={onRequestProduct}>طلب توفير منتج خاص</button>
      </div>
    </div>

    <section className="search-no-result__suggestions">
      <div className="search-no-result__suggestions-header">
        <h2>فئات قد تهمك</h2>
        <button type="button" className="search-no-result__suggestions-all" onClick={onBrowseCategories}>عرض كافة الفئات</button>
      </div>
      <div className="search-no-result__suggestions-grid">
        {SUGGESTED_CATEGORIES.map((cat) => (
          <CategoryCard key={cat.name} {...cat} />
        ))}
      </div>
    </section>
  </div>
)

// نتائج البحث بالصورة — بديل كامل للـ tabs/pagination العادية، لأنه البحث
// بالصورة بيرجع منتجات حقيقية من الكتالوج المشترك (src/data/products.js) عن
// طريق workflow n8n، مرتّبة حسب نسبة التشابه (matchScore على كل كرت)
const ImageSearchResults = ({ previewSrc, loading, error, products, onClear, onRetry }) => (
  <div className="search-results" dir="rtl">
    <div className="image-search-banner">
      {previewSrc && <img src={previewSrc} alt="الصورة المرفوعة" className="image-search-banner__thumb" />}
      <div className="image-search-banner__text">
        <h2>نتائج البحث بالصورة</h2>
        <p>
          {loading
            ? 'جاري تحليل الصورة وإيجاد أقرب المنتجات...'
            : error
              ? error
              : `تم العثور على ${products?.length ?? 0} منتج مشابه`}
        </p>
      </div>
      <button type="button" className="image-search-banner__clear" onClick={onClear}>
        العودة للبحث النصي
      </button>
    </div>

    {loading ? (
      <SearchSkeleton />
    ) : error ? (
      <div className="search-state" dir="rtl">
        <div className="search-state__panel search-state__panel--error">
          <span className="search-state__icon"><SearchErrorIcon /></span>
          <h2>حدث خطأ أثناء البحث بالصورة</h2>
          <p>{error}</p>
          <div className="search-state__actions">
            <button type="button" className="search-state__primary" onClick={onRetry}>إعادة المحاولة</button>
          </div>
        </div>
      </div>
    ) : products && products.length ? (
      <div className="search-results__grid">
        {products.map((p) => (
          <HomeProductCard key={p.id} product={p} />
        ))}
      </div>
    ) : (
      <div className="search-no-result" dir="rtl">
        <div className="search-no-result__center">
          <NoResultIllustration />
          <p className="search-no-result__msg">
            ما لقينا منتجات مشابهة لهاي الصورة.
            <br />
            جرّب صورة تانية أو تصفح الفئات.
          </p>
          <div className="search-no-result__actions">
            <button type="button" className="search-no-result__cta" onClick={onClear}>العودة للبحث النصي</button>
          </div>
        </div>
      </div>
    )}
  </div>
)

const Search = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { runSearch, loading: imageLoading, error: imageError } = useImageSearch()
  const [imageQuery, setImageQuery] = useState(null)
  const [imageResults, setImageResults] = useState(null)

  // لو المستخدم اجى من زر "بحث بالصورة" (بالهيدر أو هيرو الرئيسية)، الصورة
  // بتوصل عبر location.state — منمسحها من الـ history فوراً حتى الرجوع/الريفرش
  // ما يعيد تشغيل البحث من جديد، ومنشغّل البحث الفعلي على workflow n8n
  useEffect(() => {
    const incoming = location.state?.imageQuery
    if (!incoming) return
    setImageQuery(incoming)
    navigate(location.pathname + location.search, { replace: true, state: {} })
    runSearch(incoming.dataUri, incoming.mimeType).then(setImageResults)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const clearImageSearch = () => {
    setImageQuery(null)
    setImageResults(null)
  }

  const retryImageSearch = () => {
    if (!imageQuery) return
    runSearch(imageQuery.dataUri, imageQuery.mimeType).then(setImageResults)
  }

  const query = searchParams.get('q') ?? ''
  const [activeTab, setActiveTab] = useState('products')
  const [activeFilters, setActiveFilters] = useState([])
  const [filtersExpanded, setFiltersExpanded] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const isError = searchParams.get('state') === 'error'

  // Figma node 96:10532 "Search Bar Card" — شريط بحث بالهيدر يعكس نفس استعلام
  // الصفحة الحالي، وبيسمح بالبحث من جديد بدون رجوع للـ Home
  const [headerSearchValue, setHeaderSearchValue] = useState(query)
  useEffect(() => setHeaderSearchValue(query), [query])
  const handleHeaderSearch = () => {
    navigate(`/search?q=${encodeURIComponent(headerSearchValue.trim() || ' ')}`)
  }

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab)
    setActiveFilters([])
    setFiltersExpanded(false)
    setCurrentPage(1)
  }

  const toggleFilter = (chip) => {
    setActiveFilters((prev) =>
      prev.includes(chip) ? prev.filter((f) => f !== chip) : [...prev, chip]
    )
    setCurrentPage(1)
  }

  // البحث من جديد أو تغيير الفلاتر/التاب لازم يرجّع المستخدم لأول صفحة نتائج
  useEffect(() => {
    setCurrentPage(1)
    setFiltersExpanded(false)
  }, [query])

  useEffect(() => {
    setIsLoading(true)
    const timer = window.setTimeout(() => setIsLoading(false), 520)
    return () => window.clearTimeout(timer)
  }, [query, activeTab])

  const normalizedQuery = query.trim().toLocaleLowerCase('ar')
  const genericQuery = ['طلبات بالجملة', 'استيراد وتصدير', 'مورد', 'عروض'].includes(normalizedQuery)
  const isBroadMatch = genericQuery || normalizedQuery === 'صناعي' || normalizedQuery === 'مضخات'

  const queryProducts = isBroadMatch
    ? DISCOVERY_PRODUCTS
    : MOCK_PRODUCTS.filter((product) => product.name.toLocaleLowerCase('ar').includes(normalizedQuery))
  const filteredProducts = activeTab === 'products' && activeFilters.length
    ? queryProducts.filter((product) => activeFilters.every((filter) => product.tags.includes(filter)))
    : queryProducts

  const queryManufacturers = isBroadMatch
    ? DISCOVERY_MANUFACTURERS
    : MOCK_MANUFACTURERS.filter((m) => m.name.toLocaleLowerCase('ar').includes(normalizedQuery) || m.category.toLocaleLowerCase('ar').includes(normalizedQuery))
  const filteredManufacturers = activeTab === 'manufacturers' && activeFilters.length
    ? queryManufacturers.filter((m) => activeFilters.every((filter) => m.tags.includes(filter)))
    : queryManufacturers

  const hasResults = activeTab === 'manufacturers' ? filteredManufacturers.length > 0 : filteredProducts.length > 0
  const allChipOptions = activeTab === 'manufacturers' ? MANUFACTURER_FILTER_CHIPS : FILTER_CHIPS
  const chipOptions = filtersExpanded
    ? allChipOptions
    : allChipOptions.filter((chip, index) => index < 3 || activeFilters.includes(chip))
  const totalCount = activeTab === 'manufacturers' ? filteredManufacturers.length : filteredProducts.length

  // ترقيم صفحات فعلي — 12 نتيجة بكل صفحة، وكبسة أي رقم أو السابق/التالي بتحدّث
  // الشبكة المعروضة فعلياً (مش شكل ثابت متل قبل)
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const pageStart = (safePage - 1) * PAGE_SIZE
  const pagedProducts = filteredProducts.slice(pageStart, pageStart + PAGE_SIZE)
  const pagedManufacturers = filteredManufacturers.slice(pageStart, pageStart + PAGE_SIZE)

  const handlePageChange = (nextPage) => {
    setCurrentPage(Math.min(Math.max(nextPage, 1), totalPages))
    document.querySelector('.search-results__topbar')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="search-page">
      <SiteHeader
        showSearch
        searchValue={headerSearchValue}
        onSearchChange={setHeaderSearchValue}
        onSearchSubmit={handleHeaderSearch}
      />
      {imageQuery
        ? (
          <ImageSearchResults
            previewSrc={imageQuery.dataUri}
            loading={imageLoading}
            error={imageError}
            products={imageResults}
            onClear={clearImageSearch}
            onRetry={retryImageSearch}
          />
        )
        : isLoading
        ? <SearchSkeleton />
        : isError
          ? <SearchError onRetry={() => navigate(`/search?q=${encodeURIComponent(query)}`)} onHome={() => navigate('/home')} />
          : hasResults
        ? (
          <SearchResults
            tab={activeTab}
            onTabChange={handleTabChange}
            products={filteredProducts}
            manufacturers={filteredManufacturers}
            pagedProducts={pagedProducts}
            pagedManufacturers={pagedManufacturers}
            totalCount={totalCount}
            query={query}
            activeFilters={activeFilters}
            chipOptions={chipOptions}
            onToggleFilter={toggleFilter}
            onClear={() => { setActiveFilters([]); setCurrentPage(1) }}
            filtersExpanded={filtersExpanded}
            onToggleFilters={() => setFiltersExpanded((expanded) => !expanded)}
            onQuote={(product) => navigate(`/rfq?product=${encodeURIComponent(product.name)}`)}
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )
          : <SearchNoResult query={query} onRequestProduct={() => navigate(`/rfq?product=${encodeURIComponent(query)}`)} onBrowseCategories={() => navigate('/home')} />
      }
      <SiteFooter />
    </div>
  )
}

export default Search
