import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Progress } from './RFQ'
import { showAppLoader } from '../../utils/appLoader'
import '../RFQ/RFQ.css'
import './RFQLogistics.css'

const unitOptions = ['وحدة', 'قطعة', 'طن', 'متر']
const currencyOptions = ['دولار أمريكي', 'ريال سعودي', 'جنيه مصري']
const incoterms = ['FOB', 'CIF', 'EXW', 'DDP']

const ChevronDown = () => <svg className="rfq2-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" /></svg>
const Check = () => <span className="rfq2-check">✓</span>
const Send = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 3-8.5 18-2.7-7.8L3 10.5 21 3Z" /><path d="m9.8 13.2 4.3-4.3" /></svg>
const Info = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d="M12 11v6M12 7.5v.01" strokeLinecap="round" /></svg>
const Pin = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.5s7-6.4 7-12A7 7 0 0 0 5 9.5c0 5.6 7 12 7 12Z" /><circle cx="12" cy="9.5" r="2.4" /></svg>
const Truck = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7h11v10H2zM13 11h4l4 3.5V17h-8z" /><circle cx="6.5" cy="18" r="1.8" /><circle cx="16.5" cy="18" r="1.8" /></svg>

function Select({ value, values, onChange }) {
  const [open, setOpen] = useState(false)
  return <div className="rfq2-select"><button type="button" onClick={() => setOpen(!open)}><span>{value}</span><ChevronDown /></button>{open && <div className="rfq2-select__menu">{values.map((item) => <button key={item} type="button" onClick={() => { onChange(item); setOpen(false) }} className={item === value ? 'selected' : ''}>{item}{item === value && <Check />}</button>)}</div>}</div>
}

function RFQLogistics() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [data, setData] = useState({ quantity: '', unit: 'وحدة', budget: '', currency: 'دولار أمريكي', destination: '', delivery: '', incoterm: 'FOB' })
  const set = (key, value) => setData((old) => ({ ...old, [key]: value }))
  const submit = () => { showAppLoader(); navigate('/rfq/success', { state: { ...state, ...data } }) }

  return <main className="rfq2-page" dir="rtl">
    <Progress step={2} exit={() => navigate('/home')} />
    <section className="rfql-workspace">
      <aside className="rfql-side">
        <div className="rfql-help">
          <h3>لماذا هذه التفاصيل؟ <span><Info /></span></h3>
          <p>تساعد المعلومات اللوجستية الموردين على تقديم عروض أسعار دقيقة تشمل تكاليف الشحن والمدة الزمنية اللازمة للإنتاج.</p>
          <small><Check /> تحسين دقة التكلفة الإجمالية</small>
          <small><Check /> ضمان الالتزام بالمواعيد النهائية</small>
        </div>
        <div className="rfql-photo">
          <div className="rfql-photo__placeholder"><Truck /></div>
          <h3>تحتاج مساعدة في الشحن؟</h3>
          <p>نوفر لك خدمات لوجستية متكاملة لضمان وصول شحنتك بأمان.</p>
          <button type="button">تحدث مع مستشار لوجستي ←</button>
        </div>
      </aside>
      <section className="rfq2-card rfql-card">
        <header><h1>تفاصيل الشحن والميزانية</h1><p>ساعد الموردين على تقديم عرض دقيق يشمل الشحن والموعد النهائي.</p></header>
        <div className="rfq2-fields">
          <label>الكمية (العدد الإجمالي)<div className="rfql-inline"><input value={data.quantity} onChange={e => set('quantity', e.target.value)} placeholder="أدخل الكمية المطلوبة" /><Select value={data.unit} values={unitOptions} onChange={v => set('unit', v)} /></div></label>
          <label>الميزانية التقديرية للوحدة (اختياري)<div className="rfql-inline"><input value={data.budget} onChange={e => set('budget', e.target.value)} placeholder="0.00" /><Select value={data.currency} values={currencyOptions} onChange={v => set('currency', v)} /></div></label>
          <label>تاريخ التسليم المطلوب<input type="date" value={data.delivery} onChange={e => set('delivery', e.target.value)} /></label>
          <label>وجهة الشحن (الدولة / الميناء)<div className="rfql-icon-field"><Pin /><input value={data.destination} onChange={e => set('destination', e.target.value)} placeholder="مثلاً: ميناء جدة الإسلامي، السعودية" /></div></label>
          <div className="full rfql-incoterms">
            <b>شروط الشحن المفضلة (Incoterms)</b>
            <div>{incoterms.map(x => <button type="button" key={x} className={data.incoterm === x ? 'active' : ''} onClick={() => set('incoterm', x)}>{x}</button>)}</div>
          </div>
        </div>
        <footer>
          <button type="button" className="rfq2-button primary" onClick={submit}><Send /> إرسال الطلب</button>
          <button type="button" className="rfq2-button ghost" onClick={() => navigate(-1)}>السابق</button>
        </footer>
      </section>
    </section>
  </main>
}
export default RFQLogistics
