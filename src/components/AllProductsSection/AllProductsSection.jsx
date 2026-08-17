import { useEffect, useRef, useState } from 'react'
import ProductCardWeb from '../ProductCardWeb/ProductCardWeb'
import droneImage from '../../assets/web-photos/trending-drone.jpg'
import scooterImage from '../../assets/web-photos/mobility-scooter.jpg'
import robotArmImage from '../../assets/web-photos/products/robot-arm.jpg'
import electricMotorImage from '../../assets/web-photos/products/electric-motor.jpg'
import conveyorBeltImage from '../../assets/web-photos/products/conveyor-belt.jpg'
import vibrationSensorImage from '../../assets/web-photos/products/vibration-sensor.jpg'
import hydraulicPumpImage from '../../assets/web-photos/products/hydraulic-pump.jpg'
import storageTankImage from '../../assets/web-photos/products/storage-tank.jpg'
import coolingUnitImage from '../../assets/web-photos/products/cooling-unit.jpg'
import barcodeScannerImage from '../../assets/web-photos/products/barcode-scanner.jpg'
import waterPumpImage from '../../assets/web-photos/products/water-pump.jpg'
import plcPanelImage from '../../assets/web-photos/products/plc-panel.png'
import dieselGeneratorImage from '../../assets/web-photos/products/diesel-generator.jpg'
import forkliftImage from '../../assets/web-photos/products/forklift.jpg'
import tigWeldingImage from '../../assets/web-photos/products/tig-welding.png'
import airCompressorImage from '../../assets/web-photos/products/air-compressor.jpg'
import thermalCameraImage from '../../assets/web-photos/products/thermal-camera.png'
import pressureSensorImage from '../../assets/web-photos/products/pressure-sensor.jpg'
import './AllProductsSection.css'

const PRODUCT_POOL = [
  { name: 'طائرة درون للمسح الحراري', description: 'أحدث تقنيات المسح الحراري الصناعي بدقة 4K ومدى طيران يصل إلى 45 كم', price: '150 – 180 ج.م', image: droneImage },
  { name: 'دراجة توصيل كهربائية', description: 'حل تنقل مستدام للتوصيل داخل المدن بشحنة تدوم طويلاً', price: '1,800 – 2,300 ج.م', image: scooterImage },
  { name: 'روبوت ذراع صناعي 6 محاور', description: 'دقة تكرار عالية لخطوط التجميع واللحام والتعبئة الآلية', price: '3,200 – 3,900 ج.م', image: robotArmImage },
  { name: 'محرك كهربائي صناعي 3 فاز', description: 'كفاءة طاقة عالية لتشغيل المعدات الثقيلة بشكل مستمر', price: '540 – 690 ج.م', image: electricMotorImage },
  { name: 'سير ناقل صناعي معدني', description: 'نقل المواد والمنتجات داخل خطوط الإنتاج بحمولة عالية', price: '1,050 – 1,400 ج.م', image: conveyorBeltImage },
  { name: 'جهاز قياس اهتزاز صناعي', description: 'مراقبة اهتزاز المعدات الدوارة للكشف المبكر عن الأعطال', price: '480 – 620 ج.م', image: vibrationSensorImage },
  { name: 'مضخة هيدروليكية صناعية', description: 'ضغط تشغيل ثابت للمعدات والآلات الثقيلة', price: '760 – 980 ج.م', image: hydraulicPumpImage },
  { name: 'خزان تخزين صناعي معدني', description: 'تخزين آمن للمواد الخام والسوائل الصناعية', price: '2,300 – 2,750 ج.م', image: storageTankImage },
  { name: 'وحدة تبريد صناعية', description: 'تحكم بدرجة حرارة خطوط الإنتاج والمستودعات الباردة', price: '1,800 – 2,200 ج.م', image: coolingUnitImage },
  { name: 'ماسح باركود صناعي', description: 'قراءة سريعة ودقيقة لتتبع المخزون في خطوط الإنتاج', price: '190 – 260 ج.م', image: barcodeScannerImage },
  { name: 'ضخ مياه صناعي عالي الضغط', description: 'مضخة صناعية عالية الكفاءة لمعالجة المياه والصرف الصناعي', price: '320 – 450 ج.م', image: waterPumpImage },
  { name: 'لوحة تحكم كهربائي PLC', description: 'وحدة تحكم برمجية لأتمتة خطوط الإنتاج الصناعية', price: '890 – 1,200 ج.م', image: plcPanelImage },
  { name: 'مولد كهربائي ديزل 50 كيلوواط', description: 'مصدر طاقة احتياطي موثوق للمصانع والورش الكبيرة', price: '2,100 – 2,600 ج.م', image: dieselGeneratorImage },
  { name: 'رافعة شوكية كهربائية', description: 'رفع ونقل الأحمال الثقيلة داخل المستودعات بكفاءة عالية', price: '4,500 – 5,200 ج.م', image: forkliftImage },
  { name: 'ماكينة لحام أرجون احترافية', description: 'لحام دقيق للمعادن بجودة صناعية عالية', price: '610 – 780 ج.م', image: tigWeldingImage },
  { name: 'ضاغط هواء صناعي', description: 'إمداد هواء مضغوط مستمر لخطوط الإنتاج', price: '950 – 1,150 ج.م', image: airCompressorImage },
  { name: 'كاميرا مراقبة حرارية صناعية', description: 'كشف الأعطال الحرارية المبكر في المعدات الصناعية', price: '720 – 890 ج.م', image: thermalCameraImage },
  { name: 'حساس ضغط رقمي دقيق', description: 'قياس ومراقبة الضغط بدقة عالية في الأنظمة الصناعية', price: '210 – 340 ج.م', image: pressureSensorImage },
]

const PAGE_SIZE = 8
const MAX_ITEMS = 64

const buildPage = (page) => {
  const start = page * PAGE_SIZE
  return Array.from({ length: PAGE_SIZE }, (_, i) => {
    const globalIndex = start + i
    const base = PRODUCT_POOL[globalIndex % PRODUCT_POOL.length]
    return { ...base, id: globalIndex }
  })
}

const AllProductsSection = () => {
  const [items, setItems] = useState(() => buildPage(0))
  const [loading, setLoading] = useState(false)
  const sentinelRef = useRef(null)
  const pageRef = useRef(1)

  const hasMore = items.length < MAX_ITEMS

  useEffect(() => {
    if (!hasMore) return undefined

    const node = sentinelRef.current
    if (!node) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setLoading(true)
          window.setTimeout(() => {
            setItems((prev) => [...prev, ...buildPage(pageRef.current)])
            pageRef.current += 1
            setLoading(false)
          }, 500)
        }
      },
      { rootMargin: '400px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMore, items.length])

  return (
    <section className="all-products" dir="rtl">
      <div className="all-products__header">
        <h2 className="all-products__title">المنتجات</h2>
      </div>

      <div className="all-products__grid">
        {items.map((item) => (
          <ProductCardWeb key={item.id} product={item} />
        ))}
      </div>

      {hasMore ? (
        <div ref={sentinelRef} className="all-products__sentinel">
          {loading && (
            <>
              <span className="all-products__spinner" aria-hidden="true" />
              <span>جاري تحميل المزيد من المنتجات...</span>
            </>
          )}
        </div>
      ) : (
        <div className="all-products__end">وصلت إلى نهاية المنتجات</div>
      )}
    </section>
  )
}

export default AllProductsSection
