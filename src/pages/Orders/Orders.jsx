import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import { showAppLoader } from '../../utils/appLoader'
import './Orders.css'

const Box = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 8 12 3 3 8l9 5 9-5Z" /><path d="M3 8v8l9 5 9-5V8" /><path d="M12 13v8" /></svg>
const Truck = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7h11v10H2zM13 11h4l4 3.5V17h-8z" /><circle cx="6.5" cy="18" r="1.8" /><circle cx="16.5" cy="18" r="1.8" /></svg>
const Check = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 5 5L19 7" /></svg>
const Clock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>
const Cash = () => <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M6 9v.01M18 15v.01" /></svg>
const Bank = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10l9-6 9 6" /><path d="M5 10v9M19 10v9M9 10v9M15 10v9" /><path d="M3 20h18" /></svg>
const Sparkle = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c.6 3.2 1.9 5 5.5 5.6-3.6.6-4.9 2.4-5.5 5.6-.6-3.2-1.9-5-5.5-5.6C10.1 8 11.4 6.2 12 3Z" /><path d="M19 15c.3 1.6.9 2.4 2.5 2.7-1.6.3-2.2 1.1-2.5 2.7-.3-1.6-.9-2.4-2.5-2.7 1.6-.3 2.2-1.1 2.5-2.7Z" /></svg>

const STATUS = {
  processing: { label: 'قيد المعالجة', Icon: Clock, tone: 'processing' },
  shipping: { label: 'قيد الشحن', Icon: Truck, tone: 'shipping' },
  delivered: { label: 'تم التسليم', Icon: Check, tone: 'delivered' },
}
const METHOD_ICON = { cod: Cash, bank: Bank, sham: Bank, card: Bank }

const MOCK_ORDERS = [
  { ref: 'ORD-77213', name: 'محرك كهربائي صناعي 3 فاز', supplier: 'الشركة الوطنية للمحركات', qty: 2, unit: 'قطعة', total: 1080, status: 'delivered', method: 'bank', date: '2026-07-18' },
  { ref: 'ORD-65890', name: 'روبوت ذراع صناعي 6 محاور', supplier: 'حلول الأتمتة الذكية', qty: 1, unit: 'قطعة', total: 3200, status: 'shipping', method: 'cod', date: '2026-07-29' },
  { ref: 'ORD-54021', name: 'مضخة طرد مركزي صناعية', supplier: 'معدات السوائل المتقدمة', qty: 5, unit: 'قطعة', total: 21000, status: 'processing', method: 'bank', date: '2026-08-02' },
]

const TABS = [
  { id: 'all', label: 'الكل' },
  { id: 'processing', label: 'قيد المعالجة' },
  { id: 'shipping', label: 'قيد الشحن' },
  { id: 'delivered', label: 'تم التسليم' },
]

function Orders() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [tab, setTab] = useState('all')
  const [mounted, setMounted] = useState(false)

  const orders = useMemo(() => {
    if (!state?.orderRef) return MOCK_ORDERS
    const fresh = {
      ref: state.orderRef,
      name: state.name || 'صمامات ضغط صناعية',
      supplier: state.supplier || 'تقنيات المعادن',
      qty: Number(state.quantity) || 1,
      unit: state.unit || 'وحدة',
      total: Number(state.total) || 0,
      status: 'processing',
      method: state.method || 'cod',
      date: new Date().toISOString().slice(0, 10),
      isNew: true,
    }
    return [fresh, ...MOCK_ORDERS]
  }, [state])

  const filtered = tab === 'all' ? orders : orders.filter((o) => o.status === tab)

  useEffect(() => { const t = window.setTimeout(() => setMounted(true), 30); return () => window.clearTimeout(t) }, [])

  const openOrder = () => showAppLoader()

  return (
    <div className="orders-page" dir="rtl">
      <SiteHeader />
      <main className="orders">
        <header className="orders__head">
          <span className="orders__icon"><Box /></span>
          <div>
            <p>لوحة التحكم</p>
            <h1>طلباتي</h1>
            <small>{orders.length} طلب — تابع حالة كل طلباتك بمكان واحد</small>
          </div>
        </header>

        <div className="orders__tabs">
          {TABS.map((t) => (
            <button type="button" key={t.id} className={tab === t.id ? 'is-active' : ''} onClick={() => setTab(t.id)}>
              {t.label}
              {t.id !== 'all' && <em>{orders.filter((o) => o.status === t.id).length}</em>}
            </button>
          ))}
        </div>

        <div className="orders__list">
          {filtered.map((order, i) => {
            const status = STATUS[order.status]
            const MethodIcon = METHOD_ICON[order.method] || Cash
            return (
              <article
                key={order.ref}
                className={`order-card ${mounted ? 'is-in' : ''} ${order.isNew ? 'is-new' : ''}`}
                style={{ '--i': i }}
              >
                {order.isNew && <span className="order-card__badge"><Sparkle /> طلب جديد</span>}
                <div className="order-card__top">
                  <div className="order-card__info">
                    <strong>{order.name}</strong>
                    <small>المورد: {order.supplier}</small>
                  </div>
                  <span className={`order-card__status order-card__status--${status.tone}`}>
                    <status.Icon /> {status.label}
                  </span>
                </div>
                <div className="order-card__meta">
                  <span>رقم الطلب: <b dir="ltr">{order.ref}</b></span>
                  <span>{order.qty} {order.unit}</span>
                  <span><MethodIcon /> {order.method === 'cod' ? 'عند الاستلام' : order.method === 'bank' ? 'تحويل بنكي' : order.method === 'sham' ? 'شام كاش' : 'بطاقة'}</span>
                  <span>{new Date(order.date).toLocaleDateString('ar-EG')}</span>
                </div>
                <div className="order-card__bottom">
                  <b>${order.total.toLocaleString('en-US')}</b>
                  <button type="button" className="order-card__btn" onClick={openOrder}>تفاصيل الطلب</button>
                </div>
                {order.status !== 'delivered' && (
                  <div className="order-card__track">
                    <span className={`order-card__dot ${['processing', 'shipping', 'delivered'].indexOf(order.status) >= 0 ? 'is-done' : ''}`} />
                    <span className={`order-card__bar ${order.status !== 'processing' ? 'is-done' : ''}`} />
                    <span className={`order-card__dot ${order.status === 'shipping' || order.status === 'delivered' ? 'is-done' : ''}`} />
                    <span className={`order-card__bar ${order.status === 'delivered' ? 'is-done' : ''}`} />
                    <span className={`order-card__dot ${order.status === 'delivered' ? 'is-done' : ''}`} />
                  </div>
                )}
              </article>
            )
          })}
          {!filtered.length && (
            <div className="orders__empty">
              <span><Box /></span>
              <h2>لا يوجد طلبات هون</h2>
              <p>جرب تبويب تاني أو تصفح المنتجات لتبدأ طلب جديد.</p>
              <button type="button" onClick={() => { showAppLoader(); navigate('/search') }}>تصفح المنتجات</button>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
export default Orders
