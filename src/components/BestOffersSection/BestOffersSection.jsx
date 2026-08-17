import { useRef, useState } from 'react'
import ProductCardWeb from '../ProductCardWeb/ProductCardWeb'
import { BEST_OFFERS as OFFERS } from '../../data/products'
import './BestOffersSection.css'

const BestOffersSection = () => {
  const cardRefs = useRef([])
  const [index, setIndex] = useState(0)

  const goTo = (next) => {
    const clamped = Math.max(0, Math.min(OFFERS.length - 1, next))
    setIndex(clamped)
    cardRefs.current[clamped]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })
  }

  return (
    <section className="best-offers" dir="rtl">
      <div className="best-offers__header">
        <h2 className="best-offers__title">أفضل العروض</h2>
        <a href="#" className="best-offers__more">عرض الكل</a>
      </div>
      <div className="best-offers__carousel">
        <button
          type="button"
          className="best-offers__nav best-offers__nav--prev"
          aria-label="السابق"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
        >
          ‹
        </button>
        <div className="best-offers__grid">
          {OFFERS.map((offer, i) => (
            <div className="best-offers__item" key={offer.id} ref={(el) => (cardRefs.current[i] = el)}>
              <ProductCardWeb product={offer} />
            </div>
          ))}
        </div>
        <button
          type="button"
          className="best-offers__nav best-offers__nav--next"
          aria-label="التالي"
          onClick={() => goTo(index + 1)}
          disabled={index === OFFERS.length - 1}
        >
          ›
        </button>
      </div>
    </section>
  )
}

export default BestOffersSection
