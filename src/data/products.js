// مصدر بيانات واحد مشترك للمنتجات — تستخدمه شبكة كل المنتجات (AllProductsSection)
// وأفضل العروض (BestOffersSection) وصفحة تفاصيل المنتج (Product) بحيث لما تدوس على
// أي كرت منتج، المعلومات اللي بتفتح بصفحة التفاصيل هي نفسا معلومات الكرت بالضبط —
// مش أرقام عشوائية جديدة. كل منتج معلوماته (السعر، الحد الأدنى، المنشأ، الضمان،
// المواصفات...) مختلفة عن غيره.
import droneImage from '../assets/web-photos/trending-drone.jpg'
import scooterImage from '../assets/web-photos/mobility-scooter.jpg'
import robotArmImage from '../assets/web-photos/products/robot-arm.jpg'
import electricMotorImage from '../assets/web-photos/products/electric-motor.jpg'
import conveyorBeltImage from '../assets/web-photos/products/conveyor-belt.jpg'
import vibrationSensorImage from '../assets/web-photos/products/vibration-sensor.jpg'
import hydraulicPumpImage from '../assets/web-photos/products/hydraulic-pump.jpg'
import storageTankImage from '../assets/web-photos/products/storage-tank.jpg'
import coolingUnitImage from '../assets/web-photos/products/cooling-unit.jpg'
import barcodeScannerImage from '../assets/web-photos/products/barcode-scanner.jpg'
import waterPumpImage from '../assets/web-photos/products/water-pump.jpg'
import plcPanelImage from '../assets/web-photos/products/plc-panel.png'
import dieselGeneratorImage from '../assets/web-photos/products/diesel-generator.jpg'
import forkliftImage from '../assets/web-photos/products/forklift.jpg'
import tigWeldingImage from '../assets/web-photos/products/tig-welding.png'
import airCompressorImage from '../assets/web-photos/products/air-compressor.jpg'
import thermalCameraImage from '../assets/web-photos/products/thermal-camera.png'
import pressureSensorImage from '../assets/web-photos/products/pressure-sensor.jpg'

const ORIGINS = [
  { country: 'الصين', flag: '🇨🇳' },
  { country: 'مصر', flag: '🇪🇬' },
  { country: 'تركيا', flag: '🇹🇷' },
  { country: 'ألمانيا', flag: '🇩🇪' },
  { country: 'الإمارات', flag: '🇦🇪' },
]

const SUPPLIER_NAMES = [
  'مصنع الأمل الصناعي',
  'شركة النخبة للصناعات',
  'مجموعة الاتحاد الصناعية',
  'مصنع الرواد المتطور',
  'شركة الابتكار الصناعي',
  'مصنع الجودة الذهبية',
  'مجموعة المستقبل للتصنيع',
  'شركة الشرق الصناعية',
]

// بيسحب أول رقمين من نص السعر ("150 – 180 ج.م" ← [150, 180]) والعملة، حتى نقدر
// نبني جدول أسعار حسب الكمية (تعرفة بالجملة) متل موديل علي بابا بالضبط
const parsePriceRange = (priceText) => {
  const numbers = (priceText.match(/[\d,.]+/g) || ['0']).map((n) => Number(n.replace(/,/g, '')))
  const currency = priceText.replace(/[\d,.\s–-]/g, '') || 'ج.م'
  const low = numbers[0] || 0
  const high = numbers[numbers.length - 1] || low
  return { low, high, currency }
}

// بيانات ثابتة (مش عشوائية بكل مرة) لكل منتج — معتمدة على ترتيبه بالقائمة، حتى
// تبقى نفس القيم بكل مرة تفتح فيها الصفحة (بدل ما تتغير مع كل reload)
export const PRODUCTS = [
  { id: 'thermal-drone', name: 'طائرة درون للمسح الحراري', description: 'أحدث تقنيات المسح الحراري الصناعي بدقة 4K ومدى طيران يصل إلى 45 كم', price: '150 – 180 ج.م', image: droneImage, category: 'طيران ومسح صناعي', specs: [{ label: 'دقة الكاميرا الحرارية', value: '4K' }, { label: 'مدى الطيران', value: '45 كم' }, { label: 'مدة البطارية', value: '55 دقيقة' }, { label: 'وزن الجهاز', value: '1.8 كغ' }] },
  { id: 'electric-scooter', name: 'دراجة توصيل كهربائية', description: 'حل تنقل مستدام للتوصيل داخل المدن بشحنة تدوم طويلاً', price: '1,800 – 2,300 ج.م', image: scooterImage, category: 'تنقل ونقل خفيف', specs: [{ label: 'مدى القيادة', value: '90 كم/شحنة' }, { label: 'السرعة القصوى', value: '45 كم/س' }, { label: 'الحمولة القصوى', value: '150 كغ' }, { label: 'زمن الشحن', value: '4 ساعات' }] },
  { id: 'robot-arm', name: 'روبوت ذراع صناعي 6 محاور', description: 'دقة تكرار عالية لخطوط التجميع واللحام والتعبئة الآلية', price: '3,200 – 3,900 ج.م', image: robotArmImage, category: 'أتمتة صناعية', specs: [{ label: 'عدد المحاور', value: '6' }, { label: 'الحمولة القصوى', value: '20 كغ' }, { label: 'دقة التكرار', value: '±0.02 مم' }, { label: 'مدى الوصول', value: '1.8 متر' }] },
  { id: 'electric-motor', name: 'محرك كهربائي صناعي 3 فاز', description: 'كفاءة طاقة عالية لتشغيل المعدات الثقيلة بشكل مستمر', price: '540 – 690 ج.م', image: electricMotorImage, category: 'محركات وطاقة', specs: [{ label: 'القدرة', value: '15 كيلوواط' }, { label: 'الجهد', value: '380 فولت' }, { label: 'سرعة الدوران', value: '1450 لفة/د' }, { label: 'درجة الحماية', value: 'IP55' }] },
  { id: 'conveyor-belt', name: 'سير ناقل صناعي معدني', description: 'نقل المواد والمنتجات داخل خطوط الإنتاج بحمولة عالية', price: '1,050 – 1,400 ج.م', image: conveyorBeltImage, category: 'خطوط إنتاج', specs: [{ label: 'الطول', value: '6 أمتار' }, { label: 'عرض الحزام', value: '80 سم' }, { label: 'الحمولة القصوى', value: '500 كغ/م' }, { label: 'سرعة النقل', value: '0.5 م/ث' }] },
  { id: 'vibration-sensor', name: 'جهاز قياس اهتزاز صناعي', description: 'مراقبة اهتزاز المعدات الدوارة للكشف المبكر عن الأعطال', price: '480 – 620 ج.م', image: vibrationSensorImage, category: 'أجهزة قياس واستشعار', specs: [{ label: 'مدى القياس', value: '0–50 مم/ث' }, { label: 'الدقة', value: '±1%' }, { label: 'واجهة الاتصال', value: '4-20mA' }, { label: 'درجة الحماية', value: 'IP67' }] },
  { id: 'hydraulic-pump', name: 'مضخة هيدروليكية صناعية', description: 'ضغط تشغيل ثابت للمعدات والآلات الثقيلة', price: '760 – 980 ج.م', image: hydraulicPumpImage, category: 'أنظمة هيدروليكية', specs: [{ label: 'أقصى ضغط', value: '250 بار' }, { label: 'معدل التدفق', value: '45 لتر/د' }, { label: 'نوع المضخة', value: 'تروس مسننة' }, { label: 'درجة حرارة التشغيل', value: '-10° إلى 90°' }] },
  { id: 'storage-tank', name: 'خزان تخزين صناعي معدني', description: 'تخزين آمن للمواد الخام والسوائل الصناعية', price: '2,300 – 2,750 ج.م', image: storageTankImage, category: 'تخزين ولوجستيات', specs: [{ label: 'السعة', value: '5000 لتر' }, { label: 'المادة', value: 'ستانلس ستيل 304' }, { label: 'أقصى ضغط تشغيل', value: '3 بار' }, { label: 'العزل الحراري', value: 'مزدوج الجدار' }] },
  { id: 'cooling-unit', name: 'وحدة تبريد صناعية', description: 'تحكم بدرجة حرارة خطوط الإنتاج والمستودعات الباردة', price: '1,800 – 2,200 ج.م', image: coolingUnitImage, category: 'تبريد وتكييف صناعي', specs: [{ label: 'القدرة التبريدية', value: '18 كيلوواط' }, { label: 'مدى التحكم', value: '-5° إلى 15°' }, { label: 'نوع الغاز', value: 'R410A' }, { label: 'مستوى الضجيج', value: '58 dB' }] },
  { id: 'barcode-scanner', name: 'ماسح باركود صناعي', description: 'قراءة سريعة ودقيقة لتتبع المخزون في خطوط الإنتاج', price: '190 – 260 ج.م', image: barcodeScannerImage, category: 'تتبع وجرد', specs: [{ label: 'نوع القراءة', value: '1D / 2D' }, { label: 'مدى القراءة', value: 'حتى 40 سم' }, { label: 'الاتصال', value: 'USB / Bluetooth' }, { label: 'مقاومة الصدمات', value: 'سقوط 1.5 م' }] },
  { id: 'industrial-water-pump', name: 'ضخ مياه صناعي عالي الضغط', description: 'مضخة صناعية عالية الكفاءة لمعالجة المياه والصرف الصناعي', price: '320 – 450 ج.م', image: waterPumpImage, category: 'أنظمة مياه وصرف', specs: [{ label: 'أقصى ضغط', value: '10 بار' }, { label: 'معدل التدفق', value: '120 لتر/د' }, { label: 'القدرة', value: '3 كيلوواط' }, { label: 'مادة الجسم', value: 'حديد زهر' }] },
  { id: 'plc-panel', name: 'لوحة تحكم كهربائي PLC', description: 'وحدة تحكم برمجية لأتمتة خطوط الإنتاج الصناعية', price: '890 – 1,200 ج.م', image: plcPanelImage, category: 'أتمتة صناعية', specs: [{ label: 'عدد المداخل/المخارج', value: '32/32' }, { label: 'واجهة البرمجة', value: 'Ladder / FBD' }, { label: 'الاتصال', value: 'Ethernet / RS485' }, { label: 'ذاكرة البرنامج', value: '256 كيلوبايت' }] },
  { id: 'diesel-generator', name: 'مولد كهربائي ديزل 50 كيلوواط', description: 'مصدر طاقة احتياطي موثوق للمصانع والورش الكبيرة', price: '2,100 – 2,600 ج.م', image: dieselGeneratorImage, category: 'محركات وطاقة', specs: [{ label: 'القدرة القصوى', value: '50 كيلوواط' }, { label: 'سعة خزان الوقود', value: '120 لتر' }, { label: 'زمن التشغيل المتواصل', value: '10 ساعات' }, { label: 'مستوى الضجيج', value: '72 dB' }] },
  { id: 'electric-forklift', name: 'رافعة شوكية كهربائية', description: 'رفع ونقل الأحمال الثقيلة داخل المستودعات بكفاءة عالية', price: '4,500 – 5,200 ج.م', image: forkliftImage, category: 'تخزين ولوجستيات', specs: [{ label: 'الحمولة القصوى', value: '2500 كغ' }, { label: 'ارتفاع الرفع', value: '4.5 متر' }, { label: 'نوع البطارية', value: 'ليثيوم أيون' }, { label: 'سرعة القيادة', value: '16 كم/س' }] },
  { id: 'tig-welder', name: 'ماكينة لحام أرجون احترافية', description: 'لحام دقيق للمعادن بجودة صناعية عالية', price: '610 – 780 ج.م', image: tigWeldingImage, category: 'معدات لحام', specs: [{ label: 'تيار اللحام', value: '10–200 أمبير' }, { label: 'مصدر الطاقة', value: '220 فولت' }, { label: 'نوع التشغيل', value: 'AC/DC' }, { label: 'دورة التشغيل', value: '60% @ 200A' }] },
  { id: 'air-compressor', name: 'ضاغط هواء صناعي', description: 'إمداد هواء مضغوط مستمر لخطوط الإنتاج', price: '950 – 1,150 ج.م', image: airCompressorImage, category: 'أنظمة هواء مضغوط', specs: [{ label: 'سعة الخزان', value: '500 لتر' }, { label: 'أقصى ضغط', value: '12 بار' }, { label: 'معدل الشفط', value: '850 لتر/د' }, { label: 'القدرة', value: '7.5 كيلوواط' }] },
  { id: 'thermal-camera', name: 'كاميرا مراقبة حرارية صناعية', description: 'كشف الأعطال الحرارية المبكر في المعدات الصناعية', price: '720 – 890 ج.م', image: thermalCameraImage, category: 'أجهزة قياس واستشعار', specs: [{ label: 'دقة الاستشعار', value: '384×288' }, { label: 'مدى الحرارة', value: '-20° إلى 650°' }, { label: 'دقة القياس', value: '±2°' }, { label: 'معدل الإطارات', value: '30 Hz' }] },
  { id: 'pressure-sensor', name: 'حساس ضغط رقمي دقيق', description: 'قياس ومراقبة الضغط بدقة عالية في الأنظمة الصناعية', price: '210 – 340 ج.م', image: pressureSensorImage, category: 'أجهزة قياس واستشعار', specs: [{ label: 'مدى القياس', value: '0–60 بار' }, { label: 'دقة القياس', value: '±0.25%' }, { label: 'خرج الإشارة', value: '4-20mA' }, { label: 'درجة الحماية', value: 'IP65' }] },
].map((item, index) => {
  const origin = ORIGINS[index % ORIGINS.length]
  const moq = 5 + ((index * 3) % 8) * 5
  const { low, high, currency } = parsePriceRange(item.price)
  const reviewCount = 40 + ((index * 53) % 460)

  return {
    ...item,
    // MOQ (الحد الأدنى للطلب)، التقييم، عدد المراجعات، سنوات الضمان والمنشأ —
    // كلها بتختلف من منتج لمنتج بدل ما تكون قيمة موحّدة ثابتة بكل الكروت
    moq,
    rating: (4 + (((index * 7) % 10) / 10)).toFixed(1),
    reviewCount,
    warrantyYears: 1 + (index % 5),
    originCountry: origin.country,
    originFlag: origin.flag,
    certs: ['CE', 'EX', 'IE', 'RoHS'].filter((_, i) => (index + i) % 4 !== 3 || i === 0),
    currency,
    // معلومات إضافية بأسلوب علي بابا: تعرفة أسعار حسب الكمية، عدد المبيعات،
    // بيانات المورّد (اسم، سنوات خبرة، معدل استجابة، معدل تسليم بالوقت)، مدة
    // التجهيز، وسياسة التغليف والشحن — كلها مختلفة حسب المنتج (index)
    priceTiers: [
      { range: `${moq} – ${moq * 3 - 1} قطعة`, price: `${high.toLocaleString('ar')} ${currency}` },
      { range: `${moq * 3} – ${moq * 10 - 1} قطعة`, price: `${Math.round((low + high) / 2).toLocaleString('ar')} ${currency}` },
      { range: `${moq * 10}+ قطعة`, price: `${low.toLocaleString('ar')} ${currency}` },
    ],
    soldCount: reviewCount * (7 + (index % 5)),
    supplierName: SUPPLIER_NAMES[index % SUPPLIER_NAMES.length],
    supplierYears: 3 + (index % 15),
    responseRate: 90 + (index % 9),
    onTimeRate: 94 + (index % 6),
    leadTimeDays: 7 + (index % 20),
    packaging: index % 2 === 0 ? 'صندوق كرتوني مقوّى + تغليف حماية داخلي' : 'صندوق خشبي للشحن الثقيل + تغليف بالفوم',
  }
})

export const getProductById = (id) => PRODUCTS.find((p) => p.id === id) || null

// أفضل العروض — مجموعة فرعية مختارة من نفس القائمة (نفس الـ id ونفس البيانات
// بالضبط)، بدل مصفوفة منفصلة بمعلومات مكررة يدوياً ممكن تختلف عن الأصل بالغلط
export const BEST_OFFER_IDS = [
  'thermal-drone',
  'industrial-water-pump',
  'plc-panel',
  'diesel-generator',
  'electric-forklift',
  'tig-welder',
  'air-compressor',
  'thermal-camera',
  'pressure-sensor',
]
export const BEST_OFFERS = BEST_OFFER_IDS.map(getProductById).filter(Boolean)
