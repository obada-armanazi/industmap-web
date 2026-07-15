import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import ProductCardWeb from '../../components/ProductCardWeb/ProductCardWeb'
import './Search.css'

const FILTER_CHIPS = ['الشهادات', 'مورد موثوق', 'التسليم لمدة 20 يوما', 'خبرة +5 سنوات', 'جديد']

const MOCK_PRODUCTS = [
  { id: 1, name: 'طائرة درون للمسح الحراري', price: '150 – 180 ج.م' },
  { id: 2, name: 'مضخة مياه صناعية عالية الضغط', price: '320 – 450 ج.م' },
  { id: 3, name: 'لوحة تحكم كهربائي PLC', price: '890 – 1,200 ج.م' },
  { id: 4, name: 'رافعة شوكية كهربائية', price: '2,500 – 3,800 ج.م' },
  { id: 5, name: 'مولد كهربائي صناعي', price: '4,200 – 6,500 ج.م' },
  { id: 6, name: 'ضاغط هواء صناعي', price: '780 – 1,100 ج.م' },
]

const SUGGESTED_CATEGORIES = [
  { name: 'حلول الأتمتة', sub: 'الأنظمة الروبوتية', suppliers: '+120 مورد معتمد' },
  { name: 'الطاقة المستدامة', sub: 'حلول الطاقة الشمسية', suppliers: '+44 مورد معتمد' },
  { name: 'قطع الغيار', sub: 'المكونات الهيدروليكية', suppliers: '+200 مورد معتمد' },
  { name: 'الخدمات اللوجستية', sub: 'معدات التخزين', suppliers: '+85 مورد معتمد' },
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

const CategoryCard = ({ name, sub, suppliers }) => (
  <div className="search-category-card" dir="rtl">
    <div className="search-category-card__image" />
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

const SearchResults = ({ query, activeFilters, onToggleFilter }) => (
  <div className="search-results" dir="rtl">
    <div className="search-results__topbar">
      <div className="search-results__tabs">
        <button type="button" className="search-results__tab search-results__tab--active">المنتجات</button>
        <button type="button" className="search-results__tab">جهات التصنيع</button>
      </div>
      <div className="search-results__filter-row">
        <div className="search-results__chips">
          {FILTER_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              className={`search-results__chip ${activeFilters.includes(chip) ? 'search-results__chip--active' : ''}`}
              onClick={() => onToggleFilter(chip)}
            >
              {chip}
            </button>
          ))}
        </div>
        <div className="search-results__actions">
          <button type="button" className="search-results__show-more">
            <span>عرض المزيد</span>
            <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor">
              <path d="M10 3a7 7 0 100 14A7 7 0 0010 3zM2 10a8 8 0 1116 0A8 8 0 012 10z" />
            </svg>
          </button>
          <button type="button" className="search-results__clear">إزالة الكل</button>
        </div>
      </div>
    </div>

    <div className="search-results__grid">
      {MOCK_PRODUCTS.map((p) => (
        <ProductCardWeb key={p.id} product={p} />
      ))}
    </div>

    <button type="button" className="search-results__scroll-top" aria-label="العودة للأعلى">↑</button>
  </div>
)

const SearchNoResult = ({ query }) => (
  <div className="search-no-result" dir="rtl">
    <div className="search-no-result__center">
      <NoResultIllustration />
      <p className="search-no-result__msg">
        عفواً لم نجد نتائج لـ &quot;{query}&quot;
        <br />
        تأكد من كتابة الاسم بشكل صحيح.
      </p>
      <button type="button" className="search-no-result__cta">
        اطلب توفير منتج خاص
      </button>
    </div>

    <section className="search-no-result__suggestions">
      <div className="search-no-result__suggestions-header">
        <h2>فئات قد تهمك</h2>
        <a href="#" className="search-no-result__suggestions-all">عرض كافة الفئات</a>
      </div>
      <div className="search-no-result__suggestions-grid">
        {SUGGESTED_CATEGORIES.map((cat) => (
          <CategoryCard key={cat.name} {...cat} />
        ))}
      </div>
    </section>
  </div>
)

const Search = () => {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const [activeFilters, setActiveFilters] = useState([])

  const toggleFilter = (chip) =>
    setActiveFilters((prev) =>
      prev.includes(chip) ? prev.filter((f) => f !== chip) : [...prev, chip]
    )

  const hasResults = query.trim().length > 0 && query.trim() !== 'لا يوجد'

  return (
    <div className="search-page">
      <SiteHeader />
      {hasResults
        ? <SearchResults query={query} activeFilters={activeFilters} onToggleFilter={toggleFilter} />
        : <SearchNoResult query={query} />
      }
    </div>
  )
}

export default Search
