import { useRef, useState } from 'react'
import ProductCardWeb from '../ProductCardWeb/ProductCardWeb'
import droneImage from '../../assets/web-photos/trending-drone.jpg'
import waterPumpImage from '../../assets/web-photos/products/water-pump.jpg'
import plcPanelImage from '../../assets/web-photos/products/plc-panel.png'
import dieselGeneratorImage from '../../assets/web-photos/products/diesel-generator.jpg'
import forkliftImage from '../../assets/web-photos/products/forklift.jpg'
import tigWeldingImage from '../../assets/web-photos/products/tig-welding.png'
import airCompressorImage from '../../assets/web-photos/products/air-compressor.jpg'
import thermalCameraImage from '../../assets/web-photos/products/thermal-camera.png'
import pressureSensorImage from '../../assets/web-photos/products/pressure-sensor.jpg'
import './BestOffersSection.css'

const OFFERS = [
  {
    name: 'طائرة درون للمسح الحراري',
    description: 'أحدث تقنيات المسح الحراري الصناعي بدقة 4K ومدى طيران يصل إلى 45 كم',
    price: '150 – 180 ج.م',
    image: droneImage,
  },
  {
    name: 'ضخ مياه صناعي عالي الضغط',
    description: 'مضخة صناعية عالية الكفاءة لمعالجة المياه والصرف الصناعي',
    price: '320 – 450 ج.م',
    image: waterPumpImage,
  },
  {
    name: 'لوحة تحكم كهربائي PLC',
    description: 'وحدة تحكم برمجية لأتمتة خطوط الإنتاج الصناعية',
    price: '890 – 1,200 ج.م',
    image: plcPanelImage,
  },
  {
    name: 'مولد كهربائي ديزل 50 كيلوواط',
    description: 'مصدر طاقة احتياطي موثوق للمصانع والورش الكبيرة',
    price: '2,100 – 2,600 ج.م',
    image: dieselGeneratorImage,
  },
  {
    name: 'رافعة شوكية كهربائية',
    description: 'رفع ونقل الأحمال الثقيلة داخل المستودعات بكفاءة عالية',
    price: '4,500 – 5,200 ج.م',
    image: forkliftImage,
  },
  {
    name: 'ماكينة لحام أرجون احترافية',
    description: 'لحام دقيق للمعادن بجودة صناعية عالية',
    price: '610 – 780 ج.م',
    image: tigWeldingImage,
  },
  {
    name: 'ضاغط هواء صناعي',
    description: 'إمداد هواء مضغوط مستمر لخطوط الإنتاج',
    price: '950 – 1,150 ج.م',
    image: airCompressorImage,
  },
  {
    name: 'كاميرا مراقبة حرارية صناعية',
    description: 'كشف الأعطال الحرارية المبكر في المعدات الصناعية',
    price: '720 – 890 ج.م',
    image: thermalCameraImage,
  },
  {
    name: 'حساس ضغط رقمي دقيق',
    description: 'قياس ومراقبة الضغط بدقة عالية في الأنظمة الصناعية',
    price: '210 – 340 ج.م',
    image: pressureSensorImage,
  },
]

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
            <div className="best-offers__item" key={offer.name} ref={(el) => (cardRefs.current[i] = el)}>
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
