import ProductCardWeb from '../ProductCardWeb/ProductCardWeb'
import './BestOffersSection.css'

const OFFERS = [
  { name: 'طائرة درون للمسح الحراري', price: '150 – 180 ج.م' },
  { name: 'ضخ مياه صناعي عالي الضغط', price: '320 – 450 ج.م' },
  { name: 'لوحة تحكم كهربائي PLC', price: '890 – 1,200 ج.م' },
]

const BestOffersSection = () => (
  <section className="best-offers" dir="rtl">
    <div className="best-offers__header">
      <h2 className="best-offers__title">أفضل العروض</h2>
      <a href="#" className="best-offers__more">عرض الكل</a>
    </div>
    <div className="best-offers__grid">
      {OFFERS.map((offer) => (
        <ProductCardWeb key={offer.name} product={offer} />
      ))}
    </div>
  </section>
)

export default BestOffersSection
