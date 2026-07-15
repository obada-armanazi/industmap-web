import { useState } from 'react'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import SearchBarDesktop from '../../components/SearchBarDesktop/SearchBarDesktop'
import ProductCardWeb from '../../components/ProductCardWeb/ProductCardWeb'
import BestOffersSection from '../../components/BestOffersSection/BestOffersSection'
import './Home.css'

const CATEGORIES = ['الكل', 'معدات صناعية', 'معدات كهربائية', 'معدات زراعية', 'مساكات', 'قطع غيار']

const ASIDE_CATEGORIES = [
  'معدات ثقيلة',
  'أدوات كهربائية',
  'مضخات وصمامات',
  'معدات السلامة',
  'قطع غيار صناعية',
  'مواد خام',
  'معدات تعبئة وتغليف',
  'أنظمة تبريد',
]

const QUICK_ACTIONS = [
  { title: 'انضم كمورد', desc: 'اعرض منتجاتك لآلاف المشترين', color: '#174b59' },
  { title: 'اطلب عرض سعر', desc: 'احصل على أفضل الأسعار من الموردين', color: '#1c5d70' },
  { title: 'تحقق من مورد', desc: 'تأكد من موثوقية أي مورد قبل التعامل', color: '#977547' },
]

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
    <path d="M5 12l5 5L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/**
 * Homepage. Figma: "Home Desktop products" (4:5292). Composes the header,
 * hero, category/search bar, trending products section (feature card +
 * promo card + carousel + categories aside), quick actions, a ranked
 * products grid, best offers, and the site footer.
 */
const Home = () => {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0])

  return (
    <div className="home">
      <SiteHeader />

      <section className="home__hero">
        <div className="home__hero-content">
          <h1 className="home__hero-title">منصة التجارة الصناعية والموردين المعتمدين</h1>
          <p className="home__hero-subtitle">
            اطلب عروض أسعار، تواصل مع الموردين، واستورد بثقة من أكثر من 15,000 موردين موثوقين حول العالم
          </p>
          <div className="home__hero-trust">
            <span className="home__hero-trust-item">
              <span className="home__hero-trust-icon">
                <CheckIcon />
              </span>
              دفع آمن
            </span>
            <span className="home__hero-trust-item">
              <span className="home__hero-trust-icon">
                <CheckIcon />
              </span>
              ضمان الجودة
            </span>
            <span className="home__hero-trust-item">
              <span className="home__hero-trust-icon">
                <CheckIcon />
              </span>
              موردين معتمدين
            </span>
          </div>
          <div className="home__hero-actions">
            <a href="#products" className="home__hero-btn-secondary">
              تصفح المنتجات
            </a>
            <a href="/auth" className="home__hero-btn-primary">
              ابدأ الآن
            </a>
          </div>
        </div>
      </section>

      <section className="home__section home__category-row">
        <div className="home__category-chips">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`home__category-chip ${cat === activeCategory ? 'home__category-chip--active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <SearchBarDesktop />
      </section>

      <section className="home__section home__trending" id="products">
        <div>
          <div className="home__trending-card">
            <div className="home__trending-card-header">
              <div className="home__trending-card-nav">
                <button type="button" aria-label="السابق">
                  ‹
                </button>
                <button type="button" aria-label="التالي">
                  ›
                </button>
              </div>
              <h3 className="home__trending-card-title">منتجات رائجة</h3>
            </div>
            <div className="home__trending-image" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="40" height="40" fill="none">
                <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.4" />
                <circle cx="8.5" cy="9.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
                <path d="M3 16l5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="home__trending-body">
              <h3>طائرة درون للمسح الحراري</h3>
              <p>أحدث تقنيات المسح الحراري الصناعي بدقة 4K ومدى طيران يصل إلى 45 كم</p>
            </div>
            <div className="home__trending-footer">
              <div>
                <div className="home__trending-price-label">تبدأ من</div>
                <div className="home__trending-price">$4,250.00</div>
              </div>
            </div>
          </div>

          <div className="home__promo-card">
            <span className="home__promo-card-icon">🏭</span>
            <div className="home__promo-card-text">
              <h4>عروض المصنع</h4>
              <p>خصم يصل إلى 15% للطلبات الكبيرة</p>
            </div>
          </div>
        </div>

        <div className="home__carousel">
          <ProductCardWeb rank="gold" />
        </div>

        <div className="home__aside">
          <div className="home__aside-header">
            <h3 className="home__aside-title">تصنيفات</h3>
          </div>
          <ul className="home__aside-list">
            {ASIDE_CATEGORIES.map((cat) => (
              <li key={cat}>
                <a href="#">{cat}</a>
              </li>
            ))}
          </ul>
          <button type="button" className="home__aside-more">
            عرض المزيد
          </button>
        </div>
      </section>

      <section className="home__section home__quick-actions">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action.title}
            type="button"
            className="home__quick-action"
            style={{ background: action.color }}
          >
            <h3>{action.title}</h3>
            <p>{action.desc}</p>
          </button>
        ))}
      </section>

      <section className="home__section">
        <div className="home__products-header">
          <h2 className="home__products-title">الأعلى تصنيفاً</h2>
        </div>
        <div className="home__products-grid">
          <ProductCardWeb rank="gold" />
          <ProductCardWeb rank="silver" />
          <ProductCardWeb rank="bronze" />
        </div>
      </section>

      <section className="home__section">
        <BestOffersSection />
      </section>

      <SiteFooter />
    </div>
  )
}

export default Home
