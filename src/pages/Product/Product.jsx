import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PRODUCTS, getProductById } from '../../data/products'
import AppLoader from '../../components/AppLoader/AppLoader'
import './Product.css'

const TRANSITION_MS = 260

const StarIcon = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="#fbbf24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
)

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const BackIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ShieldIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z" stroke="#174b59" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M9 12l2 2 4-4" stroke="#174b59" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const TruckIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <path d="M3 7h11v9H3z" stroke="#174b59" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M14 10h4l3 3v3h-7z" stroke="#174b59" strokeWidth="1.6" strokeLinejoin="round" />
    <circle cx="7" cy="18" r="1.6" stroke="#174b59" strokeWidth="1.6" />
    <circle cx="17.5" cy="18" r="1.6" stroke="#174b59" strokeWidth="1.6" />
  </svg>
)

const ReturnIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <path d="M4 9a8 8 0 1 1 1.6 6.4" stroke="#174b59" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M4 4v5h5" stroke="#174b59" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CheckIcon = () => (
  <svg viewBox="0 0 10 10" width="10" height="10" fill="none">
    <path d="M2 5l2 2 4-4" stroke="#115f2e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M4 4h16v12H8l-4 4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
)

const TABS = [
  { key: 'overview', label: 'نظرة عامة' },
  { key: 'specs', label: 'المواصفات الفنية' },
  { key: 'shipping', label: 'الشحن والتغليف' },
  { key: 'reviews', label: 'التقييمات' },
]

// توزيع تقريبي لنجوم التقييم (5 نجوم أكثرية، وهيك نزولاً) — مبني على متوسط
// تقييم المنتج نفسه، حتى الرسم البياني يختلف من منتج لمنتج مش رقم ثابت
const buildRatingBreakdown = (rating, reviewCount) => {
  const r = Number(rating)
  const weights = [
    Math.max(0, r - 3.6),
    Math.max(0, r - 3.0) * 0.6,
    0.5,
    0.3,
    0.15,
  ]
  const total = weights.reduce((a, b) => a + b, 0) || 1
  return [5, 4, 3, 2, 1].map((stars, i) => ({
    stars,
    pct: Math.round((weights[i] / total) * 100),
  }))
}

// صفحة تفاصيل منتج واحد بأسلوب علي بابا (Alibaba product page): معرض صور +
// تعرفة أسعار حسب الكمية + بطاقة مورّد + ضمانات + تبويبات (نظرة عامة/مواصفات/
// شحن/تقييمات) + منتجات مشابهة. كل المعلومات جايّة من بيانات المنتج نفسه
// (product.id بالرابط)، فبتختلف بالكامل من منتج لمنتج.
const Product = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const product = getProductById(id)
  const [activeTab, setActiveTab] = useState('overview')
  const [quantity, setQuantity] = useState(product?.moq ?? 1)
  const [activeImage, setActiveImage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    setLoading(true)
    setActiveTab('overview')
    setActiveImage(0)
    const timer = window.setTimeout(() => setLoading(false), 480)
    return () => window.clearTimeout(timer)
  }, [id])

  const goTo = (path) => {
    setLeaving(true)
    window.setTimeout(() => navigate(path), TRANSITION_MS)
  }

  if (!product) {
    return (
      <main className="product-page product-page--missing" dir="rtl">
        <p>هذا المنتج غير موجود أو تم إزالته.</p>
        <button type="button" className="product-page__back-link" onClick={() => goTo('/home')}>
          <BackIcon /> العودة للرئيسية
        </button>
      </main>
    )
  }

  if (loading) {
    return (
      <main className="product-page product-page__loader-wrap" dir="rtl">
        <AppLoader label="جاري تحميل تفاصيل المنتج..." />
      </main>
    )
  }

  const certs = product.certs?.length ? product.certs : ['CE', 'EX', 'IE', 'RoHS']
  const gallery = [product.image, product.image, product.image, product.image]
  const ratingBreakdown = buildRatingBreakdown(product.rating, product.reviewCount)
  const similar = PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4)
  const fallbackSimilar = similar.length ? similar : PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4)

  return (
    <main className={`product-page ${leaving ? 'product-page--leaving' : 'product-page--entering'}`} dir="rtl">
      <div className="product-page__topbar">
        <button
          type="button"
          className="product-page__back-link"
          onClick={() => { setLeaving(true); window.setTimeout(() => navigate(-1), TRANSITION_MS) }}
        >
          <BackIcon /> رجوع
        </button>
        <nav className="product-page__breadcrumb" aria-label="مسار التصفح">
          <button type="button" className="product-page__breadcrumb-home" onClick={() => goTo('/home')}>الرئيسية</button>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <span className="product-page__breadcrumb-current">{product.name}</span>
        </nav>
      </div>

      <div className="product-page__top">
        {/* ===== معرض الصور ===== */}
        <div className="product-page__gallery">
          <div className="product-page__main-image">
            <img src={gallery[activeImage]} alt={product.name} />
          </div>
          <div className="product-page__thumbs">
            {gallery.map((src, i) => (
              <button
                key={i}
                type="button"
                className={`product-page__thumb ${i === activeImage ? 'is-active' : ''}`}
                onClick={() => setActiveImage(i)}
              >
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        </div>

        {/* ===== معلومات المنتج + السعر + الطلب ===== */}
        <div className="product-page__info">
          <span className="product-page__category">{product.category}</span>
          <h1 className="product-page__title">{product.name}</h1>
          <p className="product-page__desc">{product.description}</p>

          <div className="product-page__rating-row">
            <span className="product-page__rating">
              <StarIcon />
              <b>{product.rating}</b>
            </span>
            <span className="product-page__rating-count">({product.reviewCount} تقييم)</span>
            <span className="product-page__sold">{product.soldCount.toLocaleString('ar')} عملية بيع</span>
          </div>

          <div className="product-page__certs">
            <span className="product-page__certs-label">معتمد</span>
            {certs.map((cert) => (
              <span className="product-page__cert-badge" key={cert}>{cert}</span>
            ))}
          </div>

          <div className="product-page__price-card">
            <h2>السعر حسب الكمية</h2>
            <div className="product-page__tiers">
              {product.priceTiers.map((tier) => (
                <div className="product-page__tier" key={tier.range}>
                  <span className="product-page__tier-price">{tier.price}</span>
                  <span className="product-page__tier-range">{tier.range}</span>
                </div>
              ))}
            </div>
            <div className="product-page__origin-row">
              <span>{product.originFlag}</span>
              <span>{product.originCountry} · ضمان {product.warrantyYears} {product.warrantyYears === 1 ? 'سنة' : 'سنوات'}</span>
              <span className="product-page__origin-sep">·</span>
              <span>مدة التجهيز {product.leadTimeDays} يوم</span>
            </div>
          </div>

          <div className="product-page__order-row">
            <label className="product-page__qty">
              <span>الكمية</span>
              <div className="product-page__qty-control">
                <button type="button" onClick={() => setQuantity((q) => Math.max(product.moq, q - product.moq))}>−</button>
                <input
                  type="number"
                  value={quantity}
                  min={product.moq}
                  onChange={(e) => setQuantity(Math.max(product.moq, Number(e.target.value) || product.moq))}
                />
                <button type="button" onClick={() => setQuantity((q) => q + product.moq)}>+</button>
              </div>
              <span className="product-page__qty-moq">الحد الأدنى للطلب: {product.moq} قطعة</span>
            </label>
          </div>

          <div className="product-page__actions">
            <button type="button" className="product-page__cta" onClick={() => navigate('/rfq')}>
              <span>طلب عرض سعر</span>
              <ArrowIcon />
            </button>
            <button type="button" className="product-page__cta product-page__cta--outline" onClick={() => goTo(`/messages/${product.id}`)}>
              <ChatIcon />
              <span>تواصل مع المورّد</span>
            </button>
          </div>

          <div className="product-page__protections">
            <div className="product-page__protection">
              <ShieldIcon />
              <div>
                <b>ضمان التجارة</b>
                <span>حماية كاملة لطلبك حتى الاستلام</span>
              </div>
            </div>
            <div className="product-page__protection">
              <TruckIcon />
              <div>
                <b>تسليم بالوقت</b>
                <span>{product.onTimeRate}% من الطلبات وصلت بالموعد</span>
              </div>
            </div>
            <div className="product-page__protection">
              <ReturnIcon />
              <div>
                <b>سياسة إرجاع</b>
                <span>استرداد كامل عند وجود عيب مصنعي</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== بطاقة المورّد ===== */}
      <section className="product-page__supplier">
        <div className="product-page__supplier-id">
          <div className="product-page__supplier-avatar">{product.supplierName.charAt(0)}</div>
          <div>
            <div className="product-page__supplier-name">
              {product.supplierName}
              <span className="product-page__supplier-verified"><CheckIcon /> موثّق</span>
            </div>
            <div className="product-page__supplier-meta">
              {product.supplierYears} سنوات على المنصة · {product.originCountry} {product.originFlag}
            </div>
          </div>
        </div>
        <div className="product-page__supplier-stats">
          <div>
            <b>{product.responseRate}%</b>
            <span>معدل الاستجابة</span>
          </div>
          <div>
            <b>{product.onTimeRate}%</b>
            <span>تسليم بالوقت</span>
          </div>
          <div>
            <b>{product.reviewCount}</b>
            <span>تقييم من العملاء</span>
          </div>
        </div>
        <button type="button" className="product-page__supplier-btn" onClick={() => goTo(`/messages/${product.id}`)}>
          <ChatIcon /> محادثة الآن
        </button>
      </section>

      {/* ===== التبويبات ===== */}
      <section className="product-page__tabs-section">
        <div className="product-page__tabs" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              className={`product-page__tab ${activeTab === tab.key ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="product-page__tab-panel">
          {activeTab === 'overview' && (
            <div className="product-page__overview">
              <p>{product.description}</p>
              <ul className="product-page__highlights">
                {product.specs?.slice(0, 4).map((spec) => (
                  <li key={spec.label}><CheckIcon /> {spec.label}: {spec.value}</li>
                ))}
              </ul>
              <div className="product-page__overview-image">
                <img src={product.image} alt={product.name} />
              </div>
            </div>
          )}

          {activeTab === 'specs' && (
            <dl className="product-page__specs-table">
              {product.specs?.map((spec) => (
                <div className="product-page__spec-row" key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
              <div className="product-page__spec-row">
                <dt>بلد المنشأ</dt>
                <dd>{product.originCountry}</dd>
              </div>
              <div className="product-page__spec-row">
                <dt>الضمان</dt>
                <dd>{product.warrantyYears} {product.warrantyYears === 1 ? 'سنة' : 'سنوات'}</dd>
              </div>
              <div className="product-page__spec-row">
                <dt>الشهادات</dt>
                <dd>{certs.join(' · ')}</dd>
              </div>
            </dl>
          )}

          {activeTab === 'shipping' && (
            <div className="product-page__shipping">
              <div className="product-page__shipping-row">
                <TruckIcon />
                <div>
                  <b>مدة التجهيز</b>
                  <span>{product.leadTimeDays} يوم عمل بعد تأكيد الطلب</span>
                </div>
              </div>
              <div className="product-page__shipping-row">
                <ShieldIcon />
                <div>
                  <b>التغليف</b>
                  <span>{product.packaging}</span>
                </div>
              </div>
              <div className="product-page__shipping-row">
                <ReturnIcon />
                <div>
                  <b>الحد الأدنى للشحنة</b>
                  <span>{product.moq} قطعة لكل طلب</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="product-page__reviews">
              <div className="product-page__reviews-summary">
                <div className="product-page__reviews-score">
                  <span className="product-page__reviews-score-value">{product.rating}</span>
                  <div className="product-page__reviews-stars">
                    <StarIcon /><StarIcon /><StarIcon /><StarIcon /><StarIcon />
                  </div>
                  <span>{product.reviewCount} تقييم</span>
                </div>
                <div className="product-page__reviews-bars">
                  {ratingBreakdown.map((row) => (
                    <div className="product-page__reviews-bar-row" key={row.stars}>
                      <span>{row.stars} <StarIcon size={12} /></span>
                      <div className="product-page__reviews-bar">
                        <div className="product-page__reviews-bar-fill" style={{ width: `${row.pct}%` }} />
                      </div>
                      <span>{row.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===== منتجات مشابهة ===== */}
      {fallbackSimilar.length > 0 && (
        <section className="product-page__similar">
          <h2>منتجات مشابهة</h2>
          <div className="product-page__similar-grid">
            {fallbackSimilar.map((p) => (
              <button
                type="button"
                className="product-page__similar-card"
                key={p.id}
                onClick={() => goTo(`/product/${p.id}`)}
              >
                <img src={p.image} alt={p.name} />
                <span className="product-page__similar-name">{p.name}</span>
                <span className="product-page__similar-price">{p.price}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

export default Product
