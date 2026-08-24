import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Logo from '../../components/Logo/Logo'
import heroImage from '../../assets/web-photos/hero.png'
import robotArmImage from '../../assets/web-photos/products/robot-arm.jpg'
import plcImage from '../../assets/web-photos/products/plc-panel.png'
import './Welcome.css'

const TOUR_KEY = 'industmap-platform-tour-completed'

const SearchIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.2" /><path d="m16 16 4.2 4.2" /></svg>
const QuoteIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11L7 20v-4H6.5A2.5 2.5 0 0 1 4 13.5Z" /><path d="M8 9h8M8 12h5" /></svg>
const SparkIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.7 14.5 9l6.8 3-6.8 3-2.5 6.3L9.5 15l-6.8-3 6.8-3Z" /></svg>

const slides = [
  { Icon: SearchIcon, image: robotArmImage, kicker: 'دليل صناعي موثوق', title: 'اعثر على المورد المناسب بثقة', text: 'استكشف منتجات ومصانع موثوقة، وقارن بين الخيارات الأنسب لاحتياجك الصناعي في مكان واحد.', metric: 'آلاف المنتجات والموردين' },
  { Icon: QuoteIcon, image: plcImage, kicker: 'عروض واضحة وسريعة', title: 'اطلب عرض سعر مخصص', text: 'أرسل متطلباتك الفنية إلى الموردين المعتمدين وتابع عروضك ومناقشاتك من مكان واحد.', metric: 'طلبات عروض منظمة' },
  { Icon: SparkIcon, image: heroImage, kicker: 'ذكاء صناعي عملي', title: 'قرارات صناعية أذكى', text: 'استخدم خبير الذكاء الاصطناعي لتحليل احتياجاتك ومساعدتك على اتخاذ قرار أكثر دقة.', metric: 'تحليلات مدعومة بالذكاء الاصطناعي' },
]

const Welcome = () => {
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const finish = () => {
    window.localStorage.setItem(TOUR_KEY, '1')
    const redirect = params.get('redirect')
    navigate(redirect ? `/signup?redirect=${encodeURIComponent(redirect)}` : '/signup', { replace: true })
  }
  const slide = slides[active]
  const SlideIcon = slide.Icon

  return (
    <main className={`welcome welcome--slide-${active + 1}`} dir="rtl">
      <span className="welcome__grid" />
      <span className="welcome__glow welcome__glow--one" />
      <span className="welcome__glow welcome__glow--two" />
      <header className="welcome__header">
        <Logo size={38} />
        <button type="button" onClick={finish}>تخطي التعريف</button>
      </header>

      <section className="welcome__stage" aria-live="polite">
        <div className="welcome__visual" key={`visual-${active}`}>
          <span className="welcome__orbit welcome__orbit--one" />
          <span className="welcome__orbit welcome__orbit--two" />
          <span className="welcome__spark welcome__spark--one">✦</span>
          <span className="welcome__spark welcome__spark--two">✦</span>
          <div className="welcome__photo-main"><img src={slide.image} alt="" /></div>
          <div className="welcome__photo-side"><img src={active === 0 ? plcImage : robotArmImage} alt="" /></div>
          <div className="welcome__visual-chip"><SlideIcon /><span>{slide.metric}</span></div>
        </div>

        <section className="welcome__card" key={`card-${active}`}>
          <span className="welcome__icon"><SlideIcon /></span>
          <span className="welcome__eyebrow">{slide.kicker}</span>
          <h1>{slide.title}</h1>
          <p>{slide.text}</p>
          <div className="welcome__dots" aria-label={`الخطوة ${active + 1} من ${slides.length}`}>
            {slides.map((_, index) => <i key={index} className={index === active ? 'is-active' : ''} />)}
          </div>
          <div className="welcome__actions">
            {active > 0 && <button type="button" className="welcome__back" onClick={() => setActive((step) => step - 1)}>السابق</button>}
            <button type="button" className="welcome__next" onClick={() => active === slides.length - 1 ? finish() : setActive((step) => step + 1)}>
              {active === slides.length - 1 ? 'ابدأ الآن' : 'التالي'} <span>←</span>
            </button>
          </div>
        </section>
      </section>
      <p className="welcome__signin">لديك حساب بالفعل؟ <button type="button" onClick={finish}>تسجيل الدخول</button></p>
    </main>
  )
}

export default Welcome
