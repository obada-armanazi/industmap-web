import { Link } from 'react-router-dom'
import './ProductCardWeb.css'

const StarIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="#fbbf24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
)

const VisualSearchIcon = () => (
  <svg viewBox="0 0 44 44" width="44" height="44" fill="none">
    <rect width="44" height="44" rx="8" fill="rgba(255,255,255,0.9)" />
    <circle cx="20" cy="20" r="7" stroke="#174b59" strokeWidth="1.5" />
    <path d="M26 26l4 4" stroke="#174b59" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M17 20h6M20 17v6" stroke="#174b59" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

const RANK_STYLES = {
  gold: { badge: '#977547', label: 'ذهبي' },
  silver: { badge: '#6b7280', label: 'فضي' },
  bronze: { badge: '#b45309', label: 'برونزي' },
}

// الكرت كله صار رابط لصفحة تفاصيل المنتج (/product/:id) بدل زر "طلب عرض سعر" اللي
// كان مش رابط بشي أصلاً — طلب عرض السعر الفعلي صار جوا صفحة تفاصيل المنتج نفسها
const ProductCardWeb = ({ rank, product }) => {
  const rankStyle = rank ? RANK_STYLES[rank] : null
  const certs = product?.certs?.length ? product.certs : ['CE', 'EX', 'IE', 'RoHS']

  return (
    <Link
      to={product?.id ? `/product/${product.id}` : '#'}
      className={`product-card-web ${rank ? `product-card-web--${rank}` : ''}`}
      dir="rtl"
    >
      <div className={`product-card-web__image${product?.image ? ' product-card-web__image--photo' : ''}`}>
        {product?.image && <img src={product.image} alt={product?.name ?? ''} />}
        {rankStyle && (
          <span
            className="product-card-web__rank-badge"
            style={{ background: rankStyle.badge }}
          >
            {rankStyle.label}
          </span>
        )}
        <div className="product-card-web__visual-search">
          <VisualSearchIcon />
        </div>
      </div>

      <div className="product-card-web__body">
        <div className="product-card-web__certs">
          <span className="product-card-web__cert-label">معتمد</span>
          {certs.map((cert) => (
            <span className="product-card-web__cert-badge" key={cert}>{cert}</span>
          ))}
        </div>

        <h3 className="product-card-web__name">
          {product?.name ?? 'طائرة درون للمسح الحراري'}
        </h3>
        <p className="product-card-web__desc">
          {product?.description ?? 'أحدث تقنيات المسح الحراري الصناعي بدقة 4K ومدى طيران يصل إلى 45 كم'}
        </p>

        <div className="product-card-web__rating">
          <StarIcon />
          <span className="product-card-web__rating-value">{product?.rating ?? '4.4'}</span>
          <span className="product-card-web__rating-count">({product?.reviewCount ?? 124})</span>
        </div>

        <div className="product-card-web__price-row">
          <span className="product-card-web__moq">MOQ: {product?.moq ?? 10}</span>
          <span className="product-card-web__price">
            {product?.price ?? '150 – 180 ج.م'}
          </span>
        </div>

        <div className="product-card-web__origin">
          <span>{product?.originFlag ?? '🇨🇳'}</span>
          <span>({product?.warrantyYears ?? 5} سنوات) · {product?.originCountry ?? 'الصين'}</span>
        </div>

        <div className="product-card-web__lowest">
          <span>السعر الأقل بين المنتجات المتماثلة ↙</span>
        </div>
      </div>
    </Link>
  )
}

export default ProductCardWeb
