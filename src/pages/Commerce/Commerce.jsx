import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { showAppLoader } from '../../utils/appLoader'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import waterPump from '../../assets/web-photos/products/water-pump.jpg'
import robotArm from '../../assets/web-photos/products/robot-arm.jpg'
import electricMotor from '../../assets/web-photos/products/electric-motor.jpg'
import './Commerce.css'

const PRODUCTS = [
  { id: 1, name: 'مضخة طرد مركزي صناعية', vendor: 'معدات السوائل المتقدمة', price: 4200, moq: 'الحد الأدنى: 5 قطع', image: waterPump, tag: 'مورد موثوق' },
  { id: 2, name: 'روبوت ذراع صناعي 6 محاور', vendor: 'حلول الأتمتة الذكية', price: 3200, moq: 'الحد الأدنى: قطعة واحدة', image: robotArm, tag: 'معتمد' },
  { id: 3, name: 'محرك كهربائي صناعي 3 فاز', vendor: 'الشركة الوطنية للمحركات', price: 540, moq: 'الحد الأدنى: قطعتان', image: electricMotor, tag: 'ضمان سنتين' },
]

const Heart = ({ filled = false }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8Z" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
const Cart = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.3 11.2a1.7 1.7 0 0 0 1.7 1.3h8.2a1.7 1.7 0 0 0 1.6-1.3L20.5 8H6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><circle cx="9.5" cy="20" r="1.2" fill="currentColor"/><circle cx="17.5" cy="20" r="1.2" fill="currentColor"/></svg>
const Trash = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M9 7l1-3h4l1 3m-9 0 1 13h10l1-13" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>

const Price = ({ value }) => <strong className="commerce-price"><span>{value.toLocaleString('en-US')}</span> $</strong>

const Empty = ({ cart }) => (
  <section className="commerce-empty">
    <span className="commerce-empty__icon">{cart ? <Cart /> : <Heart />}</span>
    <h2>{cart ? 'سلتك فارغة حاليًا' : 'لا توجد منتجات في المفضلة'}</h2>
    <p>{cart ? 'أضف المنتجات التي ترغب بطلبها لنساعدك في الحصول على أفضل عروض الموردين.' : 'احفظ المنتجات التي تهمك لتعود إليها لاحقًا وتقارن بين الموردين بسهولة.'}</p>
    <Link to="/search" className="commerce-primary">تصفح المنتجات</Link>
  </section>
)

export const Favorites = () => {
  const [items, setItems] = useState(PRODUCTS)
  return <div className="commerce-page" dir="rtl"><SiteHeader /><main className="commerce-shell">
    <header className="commerce-heading"><span className="commerce-heading__icon"><Heart filled /></span><div><p>قائمة محفوظاتك</p><h1>المنتجات المفضلة</h1><small>{items.length} منتجات محفوظة لتراجعها في أي وقت</small></div></header>
    {items.length ? <><div className="commerce-toolbar"><span>{items.length} منتجات</span><button type="button" onClick={() => setItems([])}>إزالة الكل</button></div><section className="commerce-grid">{items.map((item) => <article className="favorite-card" key={item.id}><div className="favorite-card__image"><img src={item.image} alt=""/><button aria-label="إزالة من المفضلة" onClick={() => setItems((current) => current.filter((product) => product.id !== item.id))}><Heart filled /></button></div><div className="favorite-card__body"><span className="commerce-tag">{item.tag}</span><h2>{item.name}</h2><p>{item.vendor}</p><div><Price value={item.price}/><small>{item.moq}</small></div><button type="button" className="commerce-outline">طلب عرض سعر</button></div></article>)}</section></> : <Empty />}
  </main><SiteFooter /></div>
}

export const ShoppingCart = () => {
  const navigate = useNavigate()
  const [items, setItems] = useState(() => PRODUCTS.slice(0, 2).map((item, index) => ({ ...item, qty: index + 1 })))
  const total = useMemo(() => items.reduce((sum, item) => sum + item.price * item.qty, 0), [items])
  const updateQty = (id, qty) => setItems((current) => current.map((item) => item.id === id ? { ...item, qty: Math.max(1, qty) } : item))
  const requestQuotes = () => { showAppLoader(); navigate('/rfq', { state: { items } }) }
  return <div className="commerce-page" dir="rtl"><SiteHeader /><main className="commerce-shell">
    <header className="commerce-heading"><span className="commerce-heading__icon commerce-heading__icon--cart"><Cart /></span><div><p>مشترياتك المختارة</p><h1>سلة طلباتك</h1><small>{items.length ? `${items.length} منتجات جاهزة لطلب عروض الأسعار` : 'أضف منتجات إلى السلة للبدء'}</small></div></header>
    {items.length ? <section className="cart-layout"><div className="cart-list">{items.map((item) => <article className="cart-item" key={item.id}><div className="cart-item__image"><img src={item.image} alt=""/></div><div className="cart-item__details"><span className="commerce-tag">{item.tag}</span><h2>{item.name}</h2><p>{item.vendor}</p><small>{item.moq}</small></div><div className="cart-item__actions"><button className="cart-item__remove" aria-label="حذف المنتج" onClick={() => setItems((current) => current.filter((product) => product.id !== item.id))}><Trash /></button><div className="quantity"><button onClick={() => updateQty(item.id, item.qty - 1)} aria-label="إنقاص الكمية">−</button><b>{item.qty}</b><button onClick={() => updateQty(item.id, item.qty + 1)} aria-label="زيادة الكمية">+</button></div><div className="cart-item__price"><Price value={item.price}/>{item.qty > 1 && <small className="cart-item__subtotal">الإجمالي: {(item.price * item.qty).toLocaleString('en-US')} $</small>}</div></div></article>)}</div><aside className="cart-summary"><h2><span className="cart-summary__icon"><Cart /></span>ملخص الطلب</h2><div><span>إجمالي المنتجات</span><b>{items.length}</b></div><div><span>قيمة المنتجات</span><Price value={total}/></div><div><span>رسوم المنصة</span><b className="cart-summary__free">مجانًا</b></div><hr/><div className="cart-summary__total"><span>الإجمالي التقديري</span><Price value={total}/></div><button type="button" className="commerce-primary" onClick={requestQuotes}>اطلب عروض الأسعار</button><p>لن يتم الدفع الآن. سنرسل طلبك للموردين المعتمدين.</p></aside></section> : <Empty cart />}
  </main><SiteFooter /></div>
}
