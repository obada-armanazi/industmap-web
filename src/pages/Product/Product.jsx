import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProductThunk, fetchSimilarProductsThunk } from '../../store/thunks/productThunk'
import { selectCurrentProduct, selectProductDetailLoading, selectProductDetailError, selectSimilarProducts } from '../../store/selectors/productSelector'
import { addCartItemThunk } from '../../store/thunks/cartThunk'
import { toggleFavoriteThunk } from '../../store/thunks/favoritesThunk'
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

const HeartIcon = ({ filled }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path
      d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8Z"
      fill={filled ? '#d93636' : 'none'}
      stroke={filled ? '#d93636' : 'currentColor'}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const CartIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const TABS = [
  { key: 'overview', label: 'نظرة عامة' },
  { key: 'specs', label: 'المواصفات الفنية' },
  { key: 'shipping', label: 'الشحن والتغليف' },
  { key: 'reviews', label: 'التقييمات' },
]

// صفحة تفاصيل منتج واحد بأسلوب علي بابا (Alibaba product page): معرض صور +
// تعرفة أسعار حسب الكمية + بطاقة مورّد + ضمانات + تبويبات (نظرة عامة/مواصفات/
// شحن/تقييمات) + منتجات مشابهة. البيانات هلق حقيقية من GET /v1/products/{id}.
// ⚠️ عناصر مو موجودة بالـ API الحقيقي إطلاقاً (تقييم/عدد مراجعات/عدد مبيعات/
// شهادات/سنوات ضمان/إحصائيات مورّد تفصيلية/سياسة تغليف) بتنخفى تلقائياً بدل ما
// نعرض رقم مختلق — شوف mapApiProduct بـ productThunk.js للتفاصيل.
const Product = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const product = useSelector(selectCurrentProduct)
  const loading = useSelector(selectProductDetailLoading)
  const detailError = useSelector(selectProductDetailError)
  const similar = useSelector(selectSimilarProducts)

  const [activeTab, setActiveTab] = useState('overview')
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [addingToCart, setAddingToCart] = useState(false)
  const [cartMessage, setCartMessage] = useState('')
  const [favorited, setFavorited] = useState(false)
  const [favoriteBusy, setFavoriteBusy] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    setActiveTab('overview')
    setActiveImage(0)
    setCartMessage('')
    setFavorited(false)
    dispatch(fetchProductThunk(id))
  }, [id, dispatch])

  useEffect(() => {
    if (product?.id) setQuantity(product.moq || 1)
  }, [product?.id, product?.moq])

  useEffect(() => {
    if (product?.categoryId) {
      dispatch(fetchSimilarProductsThunk({ categoryId: product.categoryId, excludeId: product.id }))
    }
  }, [product?.categoryId, product?.id, dispatch])

  const goTo = (path) => {
    setLeaving(true)
    window.setTimeout(() => navigate(path), TRANSITION_MS)
  }

  const handleAddToCart = async () => {
    if (!product) return
    setAddingToCart(true)
    setCartMessage('')
    try {
      await dispatch(addCartItemThunk({ productId: product.id, quantity })).unwrap()
      setCartMessage('تمت الإضافة للسلة بنجاح')
    } catch (message) {
      setCartMessage(typeof message === 'string' ? message : 'تعذّر إضافة المنتج للسلة')
    } finally {
      setAddingToCart(false)
    }
  }

  const handleToggleFavorite = async () => {
    if (!product || favoriteBusy) return
    setFavoriteBusy(true)
    const previous = favorited
    setFavorited(!previous)
    try {
      await dispatch(toggleFavoriteThunk({ type: 'product', id: product.id })).unwrap()
    } catch {
      setFavorited(previous)
    } finally {
      setFavoriteBusy(false)
    }
  }

  if (loading) {
    return (
      <main className="product-page product-page__loader-wrap" dir="rtl">
        <AppLoader label="جاري تحميل تفاصيل المنتج..." />
      </main>
    )
  }

  if (detailError || !product) {
    return (
      <main className="product-page product-page--missing" dir="rtl">
        <p>{detailError || 'هذا المنتج غير موجود أو تم إزالته.'}</p>
        <button type="button" className="product-page__back-link" onClick={() => goTo('/home')}>
          <BackIcon /> العودة للرئيسية
        </button>
      </main>
    )
  }

  const gallery = product.images.length ? product.images : []
  const hasRatings = product.rating != null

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
          {product.category && (<><span>/</span><span>{product.category}</span></>)}
          <span>/</span>
          <span className="product-page__breadcrumb-current">{product.name}</span>
        </nav>
      </div>

      <div className="product-page__top">
        {/* ===== معرض الصور ===== */}
        <div className="product-page__gallery">
          <div className="product-page__main-image">
            {gallery.length ? <img src={gallery[activeImage] || gallery[0]} alt={product.name} /> : <div style={{ width: '100%', height: '100%', background: '#f0f0f0' }} />}
          </div>
          {gallery.length > 1 && (
            <div className="product-page__thumbs">
              {gallery.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  className={`product-page__thumb ${i === activeImage ? 'is-active' : ''}`}
                  onClick={() => setActiveImage(i)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ===== معلومات المنتج + السعر + الطلب ===== */}
        <div className="product-page__info">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            {product.category && <span className="product-page__category">{product.category}</span>}
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label={favorited ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
            >
              <HeartIcon filled={favorited} />
            </button>
          </div>
          <h1 className="product-page__title">{product.name}</h1>
          <p className="product-page__desc">{product.description}</p>

          {hasRatings && (
            <div className="product-page__rating-row">
              <span className="product-page__rating">
                <StarIcon />
                <b>{product.rating}</b>
              </span>
              <span className="product-page__rating-count">({product.reviewCount} تقييم)</span>
              {product.soldCount != null && <span className="product-page__sold">{product.soldCount.toLocaleString('ar')} عملية بيع</span>}
            </div>
          )}

          {product.certs.length > 0 && (
            <div className="product-page__certs">
              <span className="product-page__certs-label">معتمد</span>
              {product.certs.map((cert) => (
                <span className="product-page__cert-badge" key={cert}>{cert}</span>
              ))}
            </div>
          )}

          <div className="product-page__price-card">
            {product.priceTiers.length > 0 ? (
              <>
                <h2>السعر حسب الكمية</h2>
                <div className="product-page__tiers">
                  {product.priceTiers.map((tier) => (
                    <div className="product-page__tier" key={tier.range}>
                      <span className="product-page__tier-price">{Number(tier.price).toLocaleString('en-US')} $</span>
                      <span className="product-page__tier-range">{tier.range}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              product.price != null && (
                <div className="product-page__tier">
                  <span className="product-page__tier-price">{product.price.toLocaleString('en-US')} $</span>
                  {product.oldPrice != null && (
                    <span className="product-page__tier-range" style={{ textDecoration: 'line-through' }}>
                      {product.oldPrice.toLocaleString('en-US')} $
                    </span>
                  )}
                </div>
              )
            )}
            <div className="product-page__origin-row">
              {product.originCountry && <span>{product.originCountry}</span>}
              {product.leadTimeDays != null && (
                <>
                  {product.originCountry && <span className="product-page__origin-sep">·</span>}
                  <span>مدة التجهيز {product.leadTimeDays} يوم</span>
                </>
              )}
              {product.stockQty != null && (
                <>
                  <span className="product-page__origin-sep">·</span>
                  <span>{product.stockQty > 0 ? `متوفر: ${product.stockQty} ${product.unit}` : 'غير متوفر حالياً'}</span>
                </>
              )}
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
              <span className="product-page__qty-moq">الحد الأدنى للطلب: {product.moq} {product.unit}</span>
            </label>
          </div>

          {cartMessage && (
            <p style={{ margin: 0, fontSize: 13, color: cartMessage.includes('نجاح') ? '#115f2e' : '#d93636' }}>{cartMessage}</p>
          )}

          <div className="product-page__actions">
            <button type="button" className="product-page__cta" onClick={() => navigate('/rfq')}>
              <span>طلب عرض سعر</span>
              <ArrowIcon />
            </button>
            <button type="button" className="product-page__cta product-page__cta--outline" disabled={addingToCart} onClick={handleAddToCart}>
              <CartIcon />
              <span>{addingToCart ? 'جارِ الإضافة...' : 'أضف للسلة'}</span>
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
                <b>الشحن</b>
                <span>{product.shippingOptions.length ? `${product.shippingOptions.length} طرق شحن متاحة` : 'يُحدَّد مع المورّد'}</span>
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
      {product.supplier?.name && (
        <section className="product-page__supplier">
          <div className="product-page__supplier-id">
            <div className="product-page__supplier-avatar">{product.supplier.name.charAt(0)}</div>
            <div>
              <div className="product-page__supplier-name">
                {product.supplier.name}
                {product.supplier.isVerified && <span className="product-page__supplier-verified"><CheckIcon /> موثّق</span>}
              </div>
              {product.originCountry && <div className="product-page__supplier-meta">{product.originCountry}</div>}
            </div>
          </div>
          <button type="button" className="product-page__supplier-btn" onClick={() => goTo(`/messages/${product.id}`)}>
            <ChatIcon /> محادثة الآن
          </button>
        </section>
      )}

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
              {(product.overviewFeatures.length ? product.overviewFeatures : product.specs.slice(0, 4).map((s) => `${s.label}: ${s.value}`)).length > 0 && (
                <ul className="product-page__highlights">
                  {(product.overviewFeatures.length ? product.overviewFeatures : product.specs.slice(0, 4).map((s) => `${s.label}: ${s.value}`)).map((feature) => (
                    <li key={feature}><CheckIcon /> {feature}</li>
                  ))}
                </ul>
              )}
              {gallery[0] && (
                <div className="product-page__overview-image">
                  <img src={gallery[0]} alt={product.name} />
                </div>
              )}
            </div>
          )}

          {activeTab === 'specs' && (
            <dl className="product-page__specs-table">
              {product.specs.map((spec) => (
                <div className="product-page__spec-row" key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
              {product.originCountry && (
                <div className="product-page__spec-row">
                  <dt>بلد المنشأ</dt>
                  <dd>{product.originCountry}</dd>
                </div>
              )}
              {product.sku && (
                <div className="product-page__spec-row">
                  <dt>رمز المنتج (SKU)</dt>
                  <dd dir="ltr">{product.sku}</dd>
                </div>
              )}
              {!product.specs.length && !product.originCountry && !product.sku && <p>لا توجد مواصفات فنية مضافة لهذا المنتج بعد.</p>}
            </dl>
          )}

          {activeTab === 'shipping' && (
            <div className="product-page__shipping">
              {product.leadTimeRules.length ? (
                product.leadTimeRules.map((rule) => (
                  <div className="product-page__shipping-row" key={rule.range}>
                    <TruckIcon />
                    <div>
                      <b>{rule.range}</b>
                      <span>مدة التجهيز {rule.days} يوم عمل</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="product-page__shipping-row">
                  <TruckIcon />
                  <div>
                    <b>مدة التجهيز</b>
                    <span>تُحدَّد مع المورّد حسب الكمية</span>
                  </div>
                </div>
              )}
              {product.shippingOptions.map((option) => (
                <div className="product-page__shipping-row" key={option.method}>
                  <ShieldIcon />
                  <div>
                    <b>الشحن {option.method}</b>
                    <span>{Number(option.cost).toLocaleString('en-US')} $</span>
                  </div>
                </div>
              ))}
              <div className="product-page__shipping-row">
                <ReturnIcon />
                <div>
                  <b>الحد الأدنى للشحنة</b>
                  <span>{product.moq} {product.unit} لكل طلب</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="product-page__reviews">
              {hasRatings ? (
                <div className="product-page__reviews-summary">
                  <div className="product-page__reviews-score">
                    <span className="product-page__reviews-score-value">{product.rating}</span>
                    <div className="product-page__reviews-stars">
                      <StarIcon /><StarIcon /><StarIcon /><StarIcon /><StarIcon />
                    </div>
                    <span>{product.reviewCount} تقييم</span>
                  </div>
                </div>
              ) : (
                <p>لا توجد تقييمات لهذا المنتج بعد.</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ===== منتجات مشابهة ===== */}
      {similar.length > 0 && (
        <section className="product-page__similar">
          <h2>منتجات مشابهة</h2>
          <div className="product-page__similar-grid">
            {similar.map((p) => (
              <button
                type="button"
                className="product-page__similar-card"
                key={p.id}
                onClick={() => goTo(`/product/${p.slug || p.id}`)}
              >
                {p.images[0] && <img src={p.images[0]} alt={p.name} />}
                <span className="product-page__similar-name">{p.name}</span>
                {p.price != null && <span className="product-page__similar-price">{p.price.toLocaleString('en-US')} $</span>}
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

export default Product
