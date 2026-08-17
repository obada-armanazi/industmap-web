import { useLocation, useNavigate } from 'react-router-dom'
import { showAppLoader } from '../../utils/appLoader'
import './RFQOffers.css'

const Download = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4" /><path d="M4 19h16" /></svg>
const Share = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="2.3" /><circle cx="18" cy="6" r="2.3" /><circle cx="18" cy="18" r="2.3" /><path d="m8 10.8 8-3.6M8 13.2l8 3.6" /></svg>
const Star = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9Z" /></svg>
const Grid = () => <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
const Pin = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.5s7-6.4 7-12A7 7 0 0 0 5 9.5c0 5.6 7 12 7 12Z" /><circle cx="12" cy="9.5" r="2.4" /></svg>
const Clock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>
const Shield = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6Z" /><path d="m9 12 2 2 4-4" /></svg>
const Sparkle = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c.6 3.2 1.9 5 5.5 5.6-3.6.6-4.9 2.4-5.5 5.6-.6-3.2-1.9-5-5.5-5.6C10.1 8 11.4 6.2 12 3Z" /><path d="M19 15c.3 1.6.9 2.4 2.5 2.7-1.6.3-2.2 1.1-2.5 2.7-.3-1.6-.9-2.4-2.5-2.7 1.6-.3 2.2-1.1 2.5-2.7Z" /></svg>
const Lock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>

const offers = [
  { name: 'العالمية للصناعات', unit: '450 ريال', total: '67,500', duration: '14 يوم عمل', certs: ['ISO 9001', 'SASO'], rating: '4.2' },
  { name: 'تقنيات المعادن', unit: '410 ريال', total: '61,500', duration: '10 أيام عمل', certs: ['ISO 9001', 'API 6D', 'SASO'], rating: '4.8', best: true },
  { name: 'الشرق للخدمات الفنية', unit: '485 ريال', total: '72,750', duration: '7 أيام عمل', certs: ['ISO 9001', 'TUV'], rating: '4.5' },
]
const bottom = [
  { Icon: Shield, title: 'ضمان التوريد', text: 'جميع الموردين خضعوا لعملية فحص دقيقة.' },
  { Icon: Sparkle, title: 'تحليل الذكاء الاصطناعي', text: 'نوصي بـ «تقنيات المعادن» لدقة مواعيدهم ومطابقة منتجاتهم للمواصفات.', highlight: true },
  { Icon: Lock, title: 'خيارات الدفع', text: 'دفع آجل 30-60-90 يوم وخطابات اعتماد ذكية.' },
]

function RFQOffers() {
  const navigate = useNavigate()
  const { state } = useLocation()

  return <main className="rfqo-page" dir="rtl">
    <section className="rfqo">
      <div className="rfqo__head">
        <div>
          <p>لوحة التحكم &nbsp;/&nbsp; طلبات عروض الأسعار &nbsp;/&nbsp; <b>RFQ-2024-8821</b></p>
          <h1>مقارنة عروض الموردين</h1>
          <span>طلب توريد {state?.name || 'صمامات ضغط صناعية'} - الفئة ({state?.quantity || 150} وحدة)</span>
        </div>
        <div>
          <button type="button"><Download /> تحميل التقرير</button>
          <button type="button"><Share /> مشاركة المقارنة</button>
        </div>
      </div>

      <div className="rfqo-grid">
        {offers.map((offer) => (
          <article className={`rfqo-card ${offer.best ? 'best' : ''}`} key={offer.name}>
            {offer.best && <em><Star /> أفضل قيمة</em>}
            <header>
              <span className="rfqo-card__avatar">{offer.name.slice(0, 1)}</span>
              <h2>{offer.name}</h2>
              <small><Pin /> الرياض، السعودية</small>
            </header>
            <div className="rfqo-card__row">
              <strong>{offer.unit}</strong>
              <b>الإجمالي: {offer.total} ريال</b>
            </div>
            <div className="rfqo-card__row"><Clock /> {offer.duration}</div>
            <div className="rfqo-card__certs">{offer.certs.map((c) => <i key={c}>{c}</i>)}</div>
            <div className="rfqo-card__rating"><Star /> {offer.rating}<small>85 تقييم</small></div>
            <footer>
              <button type="button" className="rfqo-button primary" onClick={() => { showAppLoader(); navigate('/rfq/checkout', { state: { ...state, supplier: offer.name, unitPrice: offer.unit, total: offer.total } }) }}>قبول العرض</button>
              <button type="button" className="rfqo-button ghost" onClick={() => { showAppLoader(); navigate('/rfq/chat', { state: { ...state, supplier: offer.name } }) }}><Grid /> تفاوض</button>
            </footer>
          </article>
        ))}
      </div>

      <div className="rfqo-bottom">
        {bottom.map(({ Icon, title, text, highlight }) => (
          <div className={highlight ? 'highlight' : ''} key={title}>
            <span><Icon /></span>
            <b>{title}</b>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  </main>
}
export default RFQOffers
