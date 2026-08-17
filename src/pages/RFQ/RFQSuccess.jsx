import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { showAppLoader } from '../../utils/appLoader'
import './RFQSuccess.css'

const Check = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 5 5L19 7" /></svg>
const Grid = () => <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
const Arrow = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 6-6m-6 6 6 6m-6-6h12" /></svg>
const Sparkle = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c.6 3.2 1.9 5 5.5 5.6-3.6.6-4.9 2.4-5.5 5.6-.6-3.2-1.9-5-5.5-5.6C10.1 8 11.4 6.2 12 3Z" /><path d="M19 15c.3 1.6.9 2.4 2.5 2.7-1.6.3-2.2 1.1-2.5 2.7-.3-1.6-.9-2.4-2.5-2.7 1.6-.3 2.2-1.1 2.5-2.7Z" /></svg>
const Refresh = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" /><path d="M18 3v4h-4M6 21v-4h4" /></svg>
const Building = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V6a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v15M12 21v-8a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v8M4 21h16M8 9h.01M8 13h.01M8 17h.01" /></svg>
const Clock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>
const Target = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></svg>
const Shield = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6Z" /><path d="m9 12 2 2 4-4" /></svg>
const Lock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
const Headset = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><rect x="3" y="13" width="4" height="6" rx="1.5" /><rect x="17" y="13" width="4" height="6" rx="1.5" /><path d="M19 19a4 4 0 0 1-4 3h-2" /></svg>

const scanning = [
  { text: 'تم التحقق من الموردين...', Icon: Building },
  { text: 'تحليل القدرة الإنتاجية...', Icon: Clock },
  { text: 'مطابقة الموقع الجغرافي...', Icon: Target },
]
const trust = [
  { Icon: Shield, title: 'موردون موثوقون', text: 'جميع الموردين معتمدون من قبلنا' },
  { Icon: Lock, title: 'بيانات آمنة', text: 'طلباتك مشفرة ومحمية بالكامل' },
  { Icon: Headset, title: 'دعم على مدار الساعة', text: 'فريقنا متاح لمساعدتك دائماً' },
]

function RFQSuccess() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [progress, setProgress] = useState(17)
  useEffect(() => { const t = window.setInterval(() => setProgress((p) => Math.min(100, p + 1)), 85); return () => clearInterval(t) }, [])

  return <main className="rfqs-page" dir="rtl">
    <section className="rfqs">
      <span className="rfqs__tick"><Check /></span>
      <h1>تم استلام طلبك بنجاح</h1>
      <p>شكرًا لاختيارك INDUSTMAP{state?.name ? ` — «${state.name}»` : ''}. طلب التوريد الخاص بك قيد المعالجة الآن وسوف نتواصل معك قريبًا.</p>
      <span className="rfqs__ref">رقم الطلب: <b>RFQ-2024-8821</b></span>

      <section className="rfqs-ai">
        <div className="rfqs-ai__head">
          <span className="rfqs-ai__badge"><Sparkle /></span>
          <div><h2>جاري مطابقة الموردين باستخدام الذكاء الاصطناعي</h2><p>نقوم بتحليل المتطلبات للعثور على أفضل تطابق صناعي...</p></div>
          <b><Refresh /> تحليل ذكي نشط</b>
        </div>
        <div className="rfqs-ai__cards">
          {scanning.map(({ text, Icon }) => <div key={text}><span className="rfqs-ai__icon"><Icon /></span><strong>{text}</strong><i /></div>)}
        </div>
        <div className="rfqs-ai__meter">
          <span><i style={{ width: `${progress}%` }} /></span>
          <b>اكتمال المطابقة: {progress}%</b>
          <small>4 موردين محتملين في النطاق</small>
        </div>
      </section>

      <div className="rfqs__actions">
        <button type="button" className="rfqs-button ghost"><Grid /> عرض تفاصيل الطلب</button>
        <button type="button" className="rfqs-button primary" onClick={() => { showAppLoader(); navigate('/rfq/offers', { state }) }}>الانتقال إلى لوحة التحكم <Arrow /></button>
      </div>

      <div className="rfqs-trust">
        {trust.map(({ Icon, title, text }) => <div key={title}><span className="rfqs-trust__icon"><Icon /></span><b>{title}</b><span className="rfqs-trust__text">{text}</span></div>)}
      </div>
    </section>
  </main>
}
export default RFQSuccess
