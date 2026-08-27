import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import HomeProductCard from '../../components/HomeProductCard/HomeProductCard'
import heroImage from '../../assets/web-photos/new-hero.png'
import robotArmImage from '../../assets/web-photos/products/robot-arm.jpg'
import electricMotorImage from '../../assets/web-photos/products/electric-motor.jpg'
import hydraulicPumpImage from '../../assets/web-photos/products/hydraulic-pump.jpg'
import storageTankImage from '../../assets/web-photos/products/storage-tank.jpg'
import waterPumpImage from '../../assets/web-photos/products/water-pump.jpg'
import airCompressorImage from '../../assets/web-photos/products/air-compressor.jpg'
import forkliftImage from '../../assets/web-photos/products/forklift.jpg'
import dieselGeneratorImage from '../../assets/web-photos/products/diesel-generator.jpg'
import plcPanelImage from '../../assets/web-photos/products/plc-panel.png'
import thermalCameraImage from '../../assets/web-photos/products/thermal-camera.png'
import tigWeldingImage from '../../assets/web-photos/products/tig-welding.png'
import pressureSensorImage from '../../assets/web-photos/products/pressure-sensor.jpg'
import './Home.css'
import { selectToken, selectUser } from '../../store/selectors/authSelector'

// Figma file: INDUSTMAP - PROJECT (E6vp995uUvIHIGlUje2TNl) — قسم "search"، شاشة "Home Desktop" (134:6858)
// نفس القاعدة المتبعة بباقي كومبوننتس Figma بهاد المشروع: أي جزء منسوخ حرفياً عن
// ترتيب DOM اللي رجعه get_design_context بيضل من غير dir="rtl" (الصفحة أصلاً dir="ltr"
// افتراضياً من html)، والنصوص العربية وحدها عليها dir="auto".

const StarIcon = () => (
  <svg viewBox="0 0 14 14" width="13" height="13" fill="none">
    <path d="M7 1l1.8 3.7 4 .6-2.9 2.8.7 4L7 10.2 3.4 12.1l.7-4L1.2 5.3l4-.6L7 1z" fill="#d6c748" />
  </svg>
)

const RfqIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="20" fill="none">
    <path d="M6 2h9l5 5v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M9 12h6M9 16h6M9 8h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const ShieldIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
    <path d="M12 2 4 5v6c0 5 3.4 8.7 8 11 4.6-2.3 8-6 8-11V5l-8-3Z" stroke="#174b59" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
)

const AwardIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
    <circle cx="12" cy="8" r="5.5" stroke="#174b59" strokeWidth="1.6" />
    <path d="M8.5 13 7 21l5-2.5L17 21l-1.5-8" stroke="#174b59" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
)

const ZapIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="#174b59">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
)

const BriefcaseIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
    <rect x="2.5" y="7" width="19" height="13" rx="2" stroke="#174b59" strokeWidth="1.6" />
    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="#174b59" strokeWidth="1.6" />
    <path d="M2.5 12h19" stroke="#174b59" strokeWidth="1.6" />
  </svg>
)

const TRUST_ITEMS = [
  { title: 'موردون معتمدون', sub: 'شركات ومصانع موثقة ومفحوصة بالكامل', Icon: ShieldIcon },
  { title: 'منتجات مُعتمدة', sub: 'مطابقة للمعايير والمواصفات الصناعية الدولية', Icon: AwardIcon },
  { title: 'طلبات أسعار سريعة', sub: 'احصل على عروض أسعار منافسة خلال ساعات', Icon: ZapIcon },
  { title: 'موثوق من الشركات', sub: 'شريك التوريد المفضل لكبرى الكيانات الصناعية', Icon: BriefcaseIcon },
]

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
    <path d="M4 11 12 4l8 7" stroke="#1c5d70" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6 10v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-9" stroke="#1c5d70" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
)

const DropletIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
    <path d="M12 3s6.5 7.2 6.5 11.5A6.5 6.5 0 1 1 5.5 14.5C5.5 10.2 12 3 12 3Z" stroke="#1c5d70" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
)

const FlaskIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
    <path d="M9 2h6M10 2v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-3.5L14 8V2" stroke="#1c5d70" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
)

const RefreshIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
    <path d="M3 12a9 9 0 0 1 15.4-6.4L21 8M21 3v5h-5" stroke="#1c5d70" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M21 12a9 9 0 0 1-15.4 6.4L3 16M3 21v-5h5" stroke="#1c5d70" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ActivityIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
    <path d="M2 12h4l2.5-7 5 14L16 12h6" stroke="#1c5d70" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CpuIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
    <rect x="6" y="6" width="12" height="12" rx="1.5" stroke="#1c5d70" strokeWidth="1.6" />
    <rect x="9" y="9" width="6" height="6" stroke="#1c5d70" strokeWidth="1.6" />
    <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" stroke="#1c5d70" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const ToolboxIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
    <rect x="2.5" y="8" width="19" height="12" rx="2" stroke="#1c5d70" strokeWidth="1.6" />
    <path d="M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="#1c5d70" strokeWidth="1.6" />
    <path d="M2.5 13h19M10 13v2.5M14 13v2.5" stroke="#1c5d70" strokeWidth="1.6" />
  </svg>
)

const CoffeeIcon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
    <path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z" stroke="#1c5d70" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17" stroke="#1c5d70" strokeWidth="1.6" />
    <path d="M8 2c-1 1-1 2 0 3M12 2c-1 1-1 2 0 3" stroke="#1c5d70" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
)

const CATEGORIES = [
  { name: 'البناء والتشييد', Icon: HomeIcon },
  { name: 'النفط والغاز', Icon: DropletIcon },
  { name: 'الكيماويات', Icon: FlaskIcon },
  { name: 'المياه ومعالجتها', Icon: RefreshIcon },
  { name: 'الطاقة', Icon: ActivityIcon },
  { name: 'الكهرباء', Icon: CpuIcon },
  { name: 'التصنيع', Icon: ToolboxIcon },
  { name: 'الصناعات الغذائية', Icon: CoffeeIcon },
]

const CompassIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
    <circle cx="12" cy="12" r="9.5" stroke="#977547" strokeWidth="1.6" />
    <path d="M15.5 8.5 13 13l-4.5 2.5L11 11l4.5-2.5Z" stroke="#977547" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
)

const BoxesIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <path d="M3 9 12 4l9 5-9 5-9-5Z" stroke="#977547" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M3 9v6l9 5 9-5V9M12 14v6" stroke="#977547" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
)

const UsersIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
    <circle cx="9" cy="8" r="3.2" stroke="#977547" strokeWidth="1.6" />
    <path d="M2.5 20c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5" stroke="#977547" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M16 8.3a3 3 0 1 1 2 5.5M21 20c0-2.5-1.8-4.4-4.3-5.2" stroke="#977547" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const ChevronLeftIcon = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
    <path d="M10 3 5 8l5 5" stroke="#8c8c8c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const QUICK_ACTIONS = [
  { title: 'تتبع الطلبات', sub: 'تابع حالة طلباتك وعروض الأسعار المرسلة', Icon: CompassIcon },
  { title: 'تصفح المنتجات', sub: 'استعرض المنتجات الصناعية بالبلد والشركة', Icon: BoxesIcon },
  { title: 'تصفح الموردين', sub: 'تواصل مع كبار المصنعين الموثقين', Icon: UsersIcon },
  { title: 'طلب عرض سعر', sub: 'أرسل مواصفاتك الفنية واحصل على تسعير', Icon: RfqIcon },
]

const ArrowLeftIcon = ({ color = '#174b59', size = 16 }) => (
  <svg viewBox="0 0 16 16" width={size} height={size} fill="none">
    <path d="M13 8H3M7 4 3 8l4 4" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// صور فوتوغرافية حقيقية للصناعات الست ما كانت متوفرة عنا محلياً، فمستبدلين خلفياتها
// بتدرّج لوني (نفس أسلوب بطاقات الفئات المستخدم أصلاً بصفحة البحث) بدل صورة مفقودة
const INDUSTRIES = [
  { name: 'البناء والتشييد', gradient: 'linear-gradient(160deg, #4a5a63 0%, #1c2b31 100%)' },
  { name: 'النفط والغاز', gradient: 'linear-gradient(160deg, #2e4a52 0%, #0f1f24 100%)' },
  { name: 'الكيماويات', gradient: 'linear-gradient(160deg, #3a6b6f 0%, #14282a 100%)' },
  { name: 'المياه ومعالجتها', gradient: 'linear-gradient(160deg, #2a6b8a 0%, #0e2733 100%)' },
  { name: 'الطاقة والكهرباء', gradient: 'linear-gradient(160deg, #6b5a2a 0%, #2a2210 100%)' },
  { name: 'التصنيع والآلات', gradient: 'linear-gradient(160deg, #5a4a63 0%, #221c2c 100%)' },
]

const BEST_OFFERS = [
  {
    id: 'industrial-water-pump',
    name: 'مضخة طرد مركزي صناعية عالية الكفاءة مخصصة للمصانع الثقيلة ومعالجة المياه والصرف الصناعي بمواصفات قياسية دولية معتمدة وضمان شامل لمدة عام',
    category: 'معدات السوائل',
    description: 'مضخة عالية الكفاءة مخصصة للمصانع ومعالجة المياه الشاقة بمواصفات مطابقة للمواصفة القياسية المصرية.',
    price: '3,800 - 4,600  ج.م / قطعة',
    moq: 'الحد الأدنى: 5 قطع',
    moqCount: 5,
    soldCount: 412,
    rating: 4.6,
    reviewCount: 112,
    experience: '10+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'أقل سعر',
    image: waterPumpImage,
  },
  {
    id: 'robot-arm',
    name: 'روبوت ذراع صناعي بست محاور دقة تكرار عالية لخطوط التجميع واللحام والتعبئة الآلية مع تحكم برمجي كامل وشاشة لمس ذكية ومقاومة للاهتزاز',
    category: 'الأتمتة الصناعية',
    description: 'دقة تكرار عالية لخطوط التجميع واللحام والتعبئة الآلية مع تحكم برمجي كامل.',
    price: '2,900 - 3,600  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
    moqCount: 1,
    soldCount: 266,
    rating: 4.8,
    reviewCount: 76,
    experience: '8+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'الأكثر مبيعاً',
    image: robotArmImage,
  },
  {
    id: 'electric-motor',
    name: 'محرك كهربائي صناعي ثلاثي الفاز كفاءة طاقة عالية لتشغيل المعدات الثقيلة بشكل مستمر مع ضمان ثلاث سنوات ومقاومة عالية للحرارة والرطوبة',
    category: 'المحركات الكهربائية',
    description: 'كفاءة طاقة عالية لتشغيل المعدات الثقيلة بشكل مستمر مع ضمان 3 سنوات.',
    price: '490 - 620  دولار / قطعة',
    moq: 'الحد الأدنى: 2 قطعة',
    moqCount: 2,
    soldCount: 343,
    rating: 4.5,
    reviewCount: 98,
    experience: '12+ سنة',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'عرض خاص',
    image: electricMotorImage,
  },
  {
    id: 'air-compressor',
    name: 'ضاغط هواء صناعي عالي الأداء ضغط تشغيل ثابت وموثوق للورش والخطوط الإنتاجية متوسطة وكبيرة الحجم مع خزان تخزين كبير وصيانة منخفضة',
    category: 'معدات الضغط',
    description: 'ضغط تشغيل ثابت وموثوق للورش والخطوط الإنتاجية متوسطة وكبيرة الحجم.',
    price: '710 - 850  دولار / قطعة',
    moq: 'الحد الأدنى: 3 قطع',
    moqCount: 3,
    soldCount: 189,
    rating: 4.4,
    reviewCount: 54,
    experience: '6+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'أقل سعر',
    image: airCompressorImage,
  },
  {
    id: 'plc-panel',
    name: 'لوحة تحكم كهربائي PLC وحدة تحكم برمجية متطورة لأتمتة خطوط الإنتاج الصناعية بمداخل ومخارج قابلة للتوسعة وواجهة برمجة سهلة الاستخدام',
    category: 'الأتمتة الصناعية',
    description: 'وحدة تحكم برمجية لأتمتة خطوط الإنتاج الصناعية بمداخل ومخارج قابلة للتوسعة.',
    price: '810 - 970  دولار / قطعة',
    moq: 'الحد الأدنى: 2 قطعة',
    moqCount: 2,
    soldCount: 308,
    rating: 4.7,
    reviewCount: 88,
    experience: '9+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'الأكثر مبيعاً',
    image: plcPanelImage,
  },
  {
    id: 'thermal-camera',
    name: 'كاميرا مراقبة حرارية صناعية عالية الدقة لكشف الأعطال الحرارية المبكر في المعدات الصناعية بدقة استشعار عالية ومدى قياس واسع النطاق',
    category: 'أجهزة قياس واستشعار',
    description: 'كشف الأعطال الحرارية المبكر في المعدات الصناعية بدقة استشعار عالية.',
    price: '650 - 790  دولار / قطعة',
    moq: 'الحد الأدنى: 4 قطع',
    moqCount: 4,
    soldCount: 213,
    rating: 4.5,
    reviewCount: 61,
    experience: '5+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'عرض خاص',
    image: thermalCameraImage,
  },
]

const TOP_RATED = [
  {
    id: 'storage-tank',
    name: 'خزان تخزين صناعي معدني تخزين آمن للمواد الخام والسوائل الصناعية بمعايير سلامة معتمدة دولياً ومقاومة عالية للصدأ والتآكل الكيميائي',
    category: 'التخزين الصناعي',
    description: 'تخزين آمن للمواد الخام والسوائل الصناعية بمعايير سلامة معتمدة دولياً.',
    price: '2,100 - 2,550  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
    moqCount: 1,
    soldCount: 500,
    rating: 4.9,
    reviewCount: 143,
    experience: '15+ سنة',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'الأعلى تقييماً',
    image: storageTankImage,
  },
  {
    id: 'electric-forklift',
    name: 'رافعة شوكية كهربائية حمولة تشغيل عالية وبطارية ليثيوم طويلة العمر لمناولة البضائع داخل المستودعات بكفاءة عالية وتحكم دقيق بالسرعة',
    category: 'معدات المناولة',
    description: 'حمولة تشغيل عالية وبطارية طويلة العمر لمناولة البضائع داخل المستودعات.',
    price: '10,800 - 12,400  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
    moqCount: 1,
    soldCount: 234,
    rating: 4.9,
    reviewCount: 67,
    experience: '9+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'الأعلى تقييماً',
    image: forkliftImage,
  },
  {
    id: 'diesel-generator',
    name: 'مولد كهربائي صناعي ديزل يوفر طاقة احتياطية موثوقة للمصانع والمنشآت الكبرى عند انقطاع الكهرباء بمستوى ضجيج منخفض وكفاءة وقود عالية',
    category: 'أنظمة الطاقة الاحتياطية',
    description: 'يوفر طاقة احتياطية موثوقة للمصانع والمنشآت الكبرى عند انقطاع الكهرباء.',
    price: '6,400 - 7,600  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
    moqCount: 1,
    soldCount: 283,
    rating: 4.7,
    reviewCount: 81,
    experience: '11+ سنة',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'موصى به',
    image: dieselGeneratorImage,
  },
  {
    id: 'hydraulic-pump',
    name: 'مضخة هيدروليكية صناعية ضغط تشغيل ثابت للمعدات والآلات الثقيلة بكفاءة عالية وصيانة منخفضة ومقاومة ممتازة للتآكل والضغط العالي المستمر',
    category: 'الأنظمة الهيدروليكية',
    description: 'ضغط تشغيل ثابت للمعدات والآلات الثقيلة بكفاءة عالية وصيانة منخفضة.',
    price: '690 - 840  دولار / قطعة',
    moq: 'الحد الأدنى: 4 قطع',
    moqCount: 4,
    soldCount: 206,
    rating: 4.6,
    reviewCount: 59,
    experience: '7+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'أقل سعر',
    image: hydraulicPumpImage,
  },
  {
    id: 'tig-welder',
    name: 'ماكينة لحام أرجون احترافية لحام دقيق للمعادن بجودة صناعية عالية وتحكم كامل بتيار اللحام مع دورة تشغيل طويلة وتبريد فعال للماكينة',
    category: 'معدات لحام',
    description: 'لحام دقيق للمعادن بجودة صناعية عالية وتحكم كامل بتيار اللحام.',
    price: '560 - 670  دولار / قطعة',
    moq: 'الحد الأدنى: 2 قطعة',
    moqCount: 2,
    soldCount: 252,
    rating: 4.8,
    reviewCount: 72,
    experience: '10+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'الأعلى تقييماً',
    image: tigWeldingImage,
  },
  {
    id: 'pressure-sensor',
    name: 'حساس ضغط رقمي دقيق قياس ومراقبة الضغط بدقة عالية في الأنظمة الصناعية مع خرج إشارة قياسي وتوافق كامل مع أنظمة التحكم الصناعية الحديثة',
    category: 'أجهزة قياس واستشعار',
    description: 'قياس ومراقبة الضغط بدقة عالية في الأنظمة الصناعية مع خرج إشارة قياسي.',
    price: '190 - 240  دولار / قطعة',
    moq: 'الحد الأدنى: 5 قطع',
    moqCount: 5,
    soldCount: 168,
    rating: 4.7,
    reviewCount: 48,
    experience: '6+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'موصى به',
    image: pressureSensorImage,
  },
]

/**
 * الصفحة الرئيسية — مبنية بالكامل حسب تصميم Figma "Home Desktop" (node 134:6858،
 * ملف INDUSTMAP - PROJECT E6vp995uUvIHIGlUje2TNl)، جزء section "search".
 */
const Home = () => {
  const navigate = useNavigate()
  const user = useSelector(selectUser)
  const token = useSelector(selectToken)
  const isAuthenticated = Boolean(user || token)

  // حقل "اطلب عرض سعر" بالهيرو صار input حقيقي (مش نص ثابت جنب الزر) — بالضغط
  // ع بحث بيروح المستخدم لصفحة طلب عرض السعر (أو التسجيل لو مش مسجّل دخول)،
  // نفس منطق زر الـ RFQ القديم بالضبط
  const [rfqQuery, setRfqQuery] = useState('')
  const handleRfqSubmit = (e) => {
    e.preventDefault()
    navigate(isAuthenticated ? '/rfq' : '/signup')
  }

  return (
    <div className="home">
      <SiteHeader />

      {/* هيرو — صورة مصنع full-bleed (new-hero.jpg، فيها تدرّج أبيض مدمج
          بجهتها اليسرى) والنص عائم فوقها، مع بطاقتي إثبات عائمتين فوق الصورة.
          حقل "اطلب عرض سعر" input حقيقي (مش نص ثابت). البحث صار بالكامل
          بالهيدر، فمابعاد جوا الهيرو شريط بحث عام. */}
      <section className="home-hero" dir="ltr">
        <img src={heroImage} alt="" className="home-hero__bg" />

        <div className="home-hero__content">
          <div className="home-hero__text-col">
            <p className="home-hero__overline" dir="auto">— منصّة B2B صناعية · منذ 2024</p>

            <div className="home-hero__badge">
              <span className="home-hero__badge-dot" aria-hidden="true" />
              <span dir="auto">أكثر من 12,500 مورد موثّق حول العالم</span>
            </div>

            <h1>
              <span className="home-hero__title-dark" dir="auto">اربط مصنعك</span>
              <span className="home-hero__title-gold" dir="auto">مباشرة بالعالم</span>
            </h1>

            <p className="home-hero__desc" dir="auto">
              إندست ماب يجمع المصنّعين والموردين والمشترين الصناعيين في مكان واحد —
              طلبات أسعار موثّقة، تفاوض مباشر، وتتبّع كامل من عرض السعر حتى التسليم،
              بدون عمولة على المبيعات.
            </p>

            <form className="home-hero__rfq" onSubmit={handleRfqSubmit} dir="ltr">
              <button type="submit" className="home-hero__btn home-hero__btn--dark">
                <ArrowLeftIcon color="#ffffff" size={16} />
                <span dir="auto">اطلب عرض سعر</span>
              </button>
              <input
                className="home-hero__rfq-input"
                value={rfqQuery}
                onChange={(e) => setRfqQuery(e.target.value)}
                placeholder="ما الذي تحتاج توريده؟ مثال: مضخات هيدروليكية"
                dir="rtl"
              />
            </form>

            <div className="home-hero__cta-row">
              <a href="#products" className="home-hero__btn home-hero__btn--gold">
                <span dir="auto">استكشف المنتجات</span>
              </a>
              <a href="/search?q=%20" className="home-hero__link">
                <ArrowLeftIcon size={14} />
                <span dir="auto">استعرض الموردين الموثّقين</span>
              </a>
            </div>

            <span className="home-hero__divider" aria-hidden="true" />

            <div className="home-hero__stats">
              <div className="home-hero__stat">
                <strong dir="auto">+12,500</strong>
                <span dir="auto">مورد موثّق</span>
              </div>
              <div className="home-hero__stat">
                <strong dir="auto">45 دولة</strong>
                <span dir="auto">تغطية عالمية</span>
              </div>
              <div className="home-hero__stat home-hero__stat--gold">
                <strong dir="auto">2.4$ مليار</strong>
                <span dir="auto">حجم صفقات سنوي</span>
              </div>
            </div>
          </div>
        </div>

        <div className="home-hero__proof home-hero__proof--verified" dir="rtl">
          <span className="home-hero__proof-icon"><ShieldIcon /></span>
          <span className="home-hero__proof-text">
            <span dir="auto">حالة التحقق</span>
            <strong dir="auto">موثّق ✓</strong>
          </span>
        </div>

        <div className="home-hero__proof home-hero__proof--rating">
          <span className="home-hero__proof-stars" aria-hidden="true">
            <StarIcon /><StarIcon /><StarIcon /><StarIcon /><StarIcon />
          </span>
          <strong dir="auto">4.9/5.0</strong>
          <span dir="auto">2,847+ تقييم</span>
        </div>
      </section>

      <div className="home__container home__container--top">
        {/* Figma node 134:6877 "Frame 1109" — Trust Items */}
        <section className="home-trust">
          {TRUST_ITEMS.map(({ title, sub, Icon }) => (
            <div className="home-trust__card" key={title}>
              <div className="home-trust__text">
                <p className="home-trust__title" dir="auto">{title}</p>
                <p className="home-trust__sub" dir="auto">{sub}</p>
              </div>
              <span className="home-trust__icon">
                <Icon />
              </span>
            </div>
          ))}
        </section>

        {/* Figma node 134:6910 "Frame 1110" — Browse by category */}
        <section className="home-section" id="products">
          <div className="home-section__header home-section__header--lh48">
            <a href="/search?q=%20" className="home-section__link" dir="auto">عرض جميع الفئات الصناعية</a>
            <h2 dir="auto">تصفح حسب الفئة الصناعية</h2>
          </div>
          <div className="home-categories-grid">
            {CATEGORIES.map(({ name, Icon }) => (
              <button
                type="button"
                className="home-category-card"
                key={name}
                onClick={() => navigate(`/search?q=${encodeURIComponent(name)}`)}
              >
                <span className="home-category-card__icon">
                  <Icon />
                </span>
                <p dir="auto">{name}</p>
              </button>
            ))}
          </div>
        </section>

      </div>

      {/* Figma node 134:6925 "Promo Section Wrapper" — x=0 width=1440 بـ Figma (يعني
          full-bleed زي الـ Hero والفوتر، مو جوّا الحاوية المحصورة بـ 60px متل باقي
          الأقسام) — لهيك طلعناها بره home__container بالكامل. */}
      <section className="home-promo">
        <div className="home-promo__inner">
          <a href="/signup" className="home-promo__btn">
            <ArrowLeftIcon color="#ffffff" size={20} />
            <span dir="auto">سجل مصنعك الآن مجاناً</span>
          </a>
          <div className="home-promo__text" dir="rtl">
            <h3 dir="auto">هل أنت مصنّع أو مورد معتمد؟ انضم إلى اندست ماب اليوم</h3>
            <p dir="auto">ضاعف مبيعاتك الصناعية وتواصل مع كبرى الشركات والمشترين في سوريا والشرق الأوسط مجاناً وبلا رسوم خفية</p>
          </div>
        </div>
      </section>

      <div className="home__container home__container--bottom">
        {/* Figma node 134:7116 "Frame 1113" — Quick Actions */}
        <section className="home-section">
          <h2 className="home-section__title-only" dir="auto">إجراءات سريعة ومباشرة</h2>
          <div className="home-quick-actions">
            {QUICK_ACTIONS.map(({ title, sub, Icon }) => (
              <button type="button" className="home-quick-action" key={title}>
                <span className="home-quick-action__chevron">
                  <ChevronLeftIcon />
                </span>
                <span className="home-quick-action__body">
                  <span className="home-quick-action__text">
                    <p className="home-quick-action__title" dir="auto">{title}</p>
                    <p className="home-quick-action__sub" dir="auto">{sub}</p>
                  </span>
                  <span className="home-quick-action__icon">
                    <Icon />
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Figma node 134:6931 "Frame 1115" — Browse by industry */}
        <section className="home-section">
          <div className="home-section__header">
            <a href="/search?q=%20" className="home-section__link home-section__link--with-icon" dir="auto">
              <ArrowLeftIcon />
              <span dir="auto">عرض جميع الفئات</span>
            </a>
            <h2 dir="auto">تصفح حسب الصناعة</h2>
          </div>
          <div className="home-industries-grid">
            {INDUSTRIES.map(({ name, gradient }) => (
              <button
                type="button"
                className="home-industry-card"
                key={name}
                style={{ backgroundImage: gradient }}
                onClick={() => navigate(`/search?q=${encodeURIComponent(name)}`)}
              >
                <span className="home-industry-card__tint" aria-hidden="true" />
                <span className="home-industry-card__label" dir="auto">{name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Figma node 134:6957 "best offers" */}
        <section className="home-section">
          <div className="home-section__header">
            <a href="/search?q=%20" className="home-section__link" dir="auto">عرض الكل</a>
            <h2 dir="auto">أفضل العروض</h2>
          </div>
          <div className="home-products-grid">
            {BEST_OFFERS.map((product) => (
              <HomeProductCard key={product.name} product={product} />
            ))}
          </div>
        </section>

        {/* Figma node 134:6969 "top rated" */}
        <section className="home-section">
          <div className="home-section__header">
            <a href="/search?q=%20" className="home-section__link" dir="auto">عرض الكل</a>
            <h2 dir="auto">المنتجات الأعلى تقييماً</h2>
          </div>
          <div className="home-products-grid">
            {TOP_RATED.map((product) => (
              <HomeProductCard key={product.name} product={product} />
            ))}
          </div>
        </section>
      </div>

      <SiteFooter />
    </div>
  )
}

export default Home
