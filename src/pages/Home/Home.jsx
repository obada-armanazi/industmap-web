import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import HomeProductCard from '../../components/HomeProductCard/HomeProductCard'
import heroImage from '../../assets/web-photos/hero.png'
import robotArmImage from '../../assets/web-photos/products/robot-arm.jpg'
import electricMotorImage from '../../assets/web-photos/products/electric-motor.jpg'
import hydraulicPumpImage from '../../assets/web-photos/products/hydraulic-pump.jpg'
import storageTankImage from '../../assets/web-photos/products/storage-tank.jpg'
import waterPumpImage from '../../assets/web-photos/products/water-pump.jpg'
import airCompressorImage from '../../assets/web-photos/products/air-compressor.jpg'
import forkliftImage from '../../assets/web-photos/products/forklift.jpg'
import dieselGeneratorImage from '../../assets/web-photos/products/diesel-generator.jpg'
import conveyorBeltImage from '../../assets/web-photos/products/conveyor-belt.jpg'
import coolingUnitImage from '../../assets/web-photos/products/cooling-unit.jpg'
import plcPanelImage from '../../assets/web-photos/products/plc-panel.png'
import barcodeScannerImage from '../../assets/web-photos/products/barcode-scanner.jpg'
import './Home.css'
import { selectToken, selectUser } from '../../store/selectors/authSelector'
import { fileToDataUri } from '../../hooks/useImageSearch'

// Figma file: INDUSTMAP - PROJECT (E6vp995uUvIHIGlUje2TNl) — قسم "search"، شاشة "Home Desktop" (134:6858)
// نفس القاعدة المتبعة بباقي كومبوننتس Figma بهاد المشروع: أي جزء منسوخ حرفياً عن
// ترتيب DOM اللي رجعه get_design_context بيضل من غير dir="rtl" (الصفحة أصلاً dir="ltr"
// افتراضياً من html)، والنصوص العربية وحدها عليها dir="auto".

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
    <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const CameraIcon = () => (
  <svg viewBox="0 0 24 24" width="19" height="19" fill="none">
    <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <circle cx="12" cy="14" r="3.2" stroke="currentColor" strokeWidth="1.6" />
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
    name: 'مضخة طرد مركزي صناعية',
    category: 'معدات السوائل',
    description: 'مضخة عالية الكفاءة مخصصة للمصانع ومعالجة المياه الشاقة بمواصفات مطابقة للمواصفة القياسية المصرية.',
    price: '4,200  ج.م / قطعة',
    moq: 'الحد الأدنى: 5 قطع',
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
    name: 'روبوت ذراع صناعي 6 محاور',
    category: 'الأتمتة الصناعية',
    description: 'دقة تكرار عالية لخطوط التجميع واللحام والتعبئة الآلية مع تحكم برمجي كامل.',
    price: '3,200  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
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
    name: 'محرك كهربائي صناعي 3 فاز',
    category: 'المحركات الكهربائية',
    description: 'كفاءة طاقة عالية لتشغيل المعدات الثقيلة بشكل مستمر مع ضمان 3 سنوات.',
    price: '540  دولار / قطعة',
    moq: 'الحد الأدنى: 2 قطعة',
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
    name: 'ضاغط هواء صناعي',
    category: 'معدات الضغط',
    description: 'ضغط تشغيل ثابت وموثوق للورش والخطوط الإنتاجية متوسطة وكبيرة الحجم.',
    price: '780  دولار / قطعة',
    moq: 'الحد الأدنى: 3 قطع',
    rating: 4.4,
    reviewCount: 54,
    experience: '6+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'أقل سعر',
    image: airCompressorImage,
  },
  {
    id: 'conveyor-belt',
    name: 'سير ناقل صناعي',
    category: 'معدات النقل والمناولة',
    description: 'نقل مستمر وموثوق للمواد الخام والمنتجات داخل خطوط الإنتاج بسرعات قابلة للتعديل.',
    price: '2,100  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
    rating: 4.5,
    reviewCount: 63,
    experience: '9+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'عرض خاص',
    image: conveyorBeltImage,
  },
  {
    id: 'cooling-unit',
    name: 'وحدة تبريد صناعية',
    category: 'أنظمة التبريد',
    description: 'تبريد فعّال للخطوط الإنتاجية والمعدات الثقيلة مع استهلاك طاقة منخفض.',
    price: '3,450  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
    rating: 4.7,
    reviewCount: 41,
    experience: '8+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'الأكثر مبيعاً',
    image: coolingUnitImage,
  },
]

const TOP_RATED = [
  {
    id: 'storage-tank',
    name: 'خزان تخزين صناعي معدني',
    category: 'التخزين الصناعي',
    description: 'تخزين آمن للمواد الخام والسوائل الصناعية بمعايير سلامة معتمدة دولياً.',
    price: '2,300  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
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
    name: 'رافعة شوكية كهربائية',
    category: 'معدات المناولة',
    description: 'حمولة تشغيل عالية وبطارية طويلة العمر لمناولة البضائع داخل المستودعات.',
    price: '11,500  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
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
    name: 'مولد كهربائي صناعي ديزل',
    category: 'أنظمة الطاقة الاحتياطية',
    description: 'يوفر طاقة احتياطية موثوقة للمصانع والمنشآت الكبرى عند انقطاع الكهرباء.',
    price: '6,900  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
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
    name: 'مضخة هيدروليكية صناعية',
    category: 'الأنظمة الهيدروليكية',
    description: 'ضغط تشغيل ثابت للمعدات والآلات الثقيلة بكفاءة عالية وصيانة منخفضة.',
    price: '760  دولار / قطعة',
    moq: 'الحد الأدنى: 4 قطع',
    rating: 4.6,
    reviewCount: 59,
    experience: '7+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'أقل سعر',
    image: hydraulicPumpImage,
  },
  {
    id: 'plc-panel',
    name: 'لوحة تحكم PLC صناعية',
    category: 'أنظمة التحكم والأتمتة',
    description: 'تحكم دقيق وموثوق بخطوط الإنتاج الآلية مع إمكانية البرمجة حسب احتياج المصنع.',
    price: '1,850  دولار / قطعة',
    moq: 'الحد الأدنى: 1 قطعة',
    rating: 4.8,
    reviewCount: 52,
    experience: '10+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'الأعلى تقييماً',
    image: plcPanelImage,
  },
  {
    id: 'barcode-scanner',
    name: 'ماسح باركود صناعي',
    category: 'معدات الجرد والمستودعات',
    description: 'قراءة سريعة ودقيقة للباركود بأجواء العمل الصناعية القاسية والمستودعات الكبيرة.',
    price: '190  دولار / قطعة',
    moq: 'الحد الأدنى: 5 قطع',
    rating: 4.6,
    reviewCount: 38,
    experience: '6+ سنوات',
    countryName: 'مصر',
    countryCode: 'EG',
    highlight: 'موصى به',
    image: barcodeScannerImage,
  },
]

const QUICK_TAGS = ['مضخات صناعية', 'ماكينات CNC', 'أنابيب صلب', 'كيماويات', 'محركات كهربائية']

/**
 * الصفحة الرئيسية — مبنية بالكامل حسب تصميم Figma "Home Desktop" (node 134:6858،
 * ملف INDUSTMAP - PROJECT E6vp995uUvIHIGlUje2TNl)، جزء section "search".
 */
const Home = () => {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const user = useSelector(selectUser)
  const token = useSelector(selectToken)
  const isAuthenticated = Boolean(user || token)

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/search?q=${encodeURIComponent(query.trim() || ' ')}`)
  }

  // اختيار صورة للبحث بالصورة من شريط البحث الرئيسي بالهيرو — نفس فكرة الزر
  // بالهيدر المضغوط، بس هون هي نقطة الدخول الأساسية للمستخدم
  const imageSearchInputRef = useRef(null)
  const handleImageSearchFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const dataUri = await fileToDataUri(file)
    navigate('/search', { state: { imageQuery: { dataUri, mimeType: file.type || 'image/jpeg' } } })
  }

  return (
    <div className="home">
      <SiteHeader />

      {/* Figma node 134:6861 "Hero Section" */}
      <section className="home-hero" style={{ backgroundImage: `linear-gradient(180deg, rgba(16,56,68,0.55), rgba(16,56,68,0.75)), url(${heroImage})` }}>
        <div className="home-hero__text" dir="rtl">
          <h1 dir="auto">منصة الصناعات والموردين الأكثر احترافية في سوريا والشرق الأوسط</h1>
          <p dir="auto">ساعد الشركات في العثور على أفضل الموردين والمنتجات الصناعية بسهولة وضمان الجودة الكاملة</p>
        </div>

        <div className="home-hero__ctas" dir="ltr">
          <a href="#products" className="home-hero__btn home-hero__btn--outline">
            <span dir="auto">تصفح المنتجات</span>
          </a>
          <button type="button" onClick={() => navigate(isAuthenticated ? '/rfq' : '/signup')} className="home-hero__btn home-hero__btn--gold">
            <RfqIcon />
            <span dir="auto">ابدأ طلب عرض سعر</span>
          </button>
        </div>

        <form className="home-hero__search" onSubmit={handleSearch} dir="ltr">
          <button type="submit" className="home-hero__search-btn">
            <SearchIcon />
            <span dir="auto">بحث</span>
          </button>
          <input
            className="home-hero__search-input"
            placeholder="ابحث عن منتج، مورد، مصنع..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            dir="rtl"
          />
          <input
            type="file"
            accept="image/*"
            ref={imageSearchInputRef}
            onChange={handleImageSearchFile}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="home-hero__search-camera"
            aria-label="بحث بالصورة"
            title="بحث بالصورة"
            onClick={() => imageSearchInputRef.current?.click()}
          >
            <CameraIcon />
          </button>
        </form>

        <div className="home-hero__tags" dir="ltr">
          {QUICK_TAGS.map((tag) => (
            <button key={tag} type="button" className="home-hero__tag" onClick={() => navigate(`/search?q=${encodeURIComponent(tag)}`)}>
              <span dir="auto">{tag}</span>
            </button>
          ))}
          <span className="home-hero__tags-label" dir="auto">الوصول السريع:</span>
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
