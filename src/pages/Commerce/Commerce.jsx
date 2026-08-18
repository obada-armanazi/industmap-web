import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { showAppLoader } from '../../utils/appLoader'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import { selectCartItems, selectCartLoading, selectCartError } from '../../store/selectors/cartSelector'
import { fetchCartThunk, updateCartItemThunk, removeCartItemThunk, clearCartThunk, CART_ITEM_FIELDS } from '../../store/thunks/cartThunk'
import { selectFavoriteProducts, selectFavoriteSuppliers, selectFavoritesLoading, selectFavoritesError } from '../../store/selectors/favoritesSelector'
import {
  fetchFavoriteProductsThunk,
  fetchFavoriteSuppliersThunk,
  toggleFavoriteThunk,
  FAVORITE_PRODUCT_FIELDS,
  FAVORITE_SUPPLIER_FIELDS,
} from '../../store/thunks/favoritesThunk'
import './Commerce.css'

// بيحوّل قيمة سعر ممكن توصل كنص فيه فواصل ألوف (مثلاً "250,000.00" متل ما موثّق
// بأمثلة الـ Swagger) أو رقم عادي، لرقم صافي قابل للحساب
const toNumber = (value) => {
  if (typeof value === 'number') return value
  const parsed = parseFloat(String(value ?? '0').replace(/,/g, ''))
  return Number.isFinite(parsed) ? parsed : 0
}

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
  const dispatch = useDispatch()
  const [tab, setTab] = useState('products')
  const rawProducts = useSelector(selectFavoriteProducts)
  const rawSuppliers = useSelector(selectFavoriteSuppliers)
  const loading = useSelector(selectFavoritesLoading)
  const error = useSelector(selectFavoritesError)

  useEffect(() => {
    dispatch(fetchFavoriteProductsThunk())
    dispatch(fetchFavoriteSuppliersThunk())
  }, [dispatch])

  // بنطبّع شكل عناصر المفضلة الراجعة من الـ API (أسماء حقولها الدقيقة مش موثّقة
  // بالسواغر — شوف الملاحظة بأعلى favoritesThunk.js) لنفس الشكل اللي الواجهة تحتاجه
  const products = useMemo(
    () =>
      rawProducts.map((item) => ({
        id: FAVORITE_PRODUCT_FIELDS.id(item),
        name: FAVORITE_PRODUCT_FIELDS.name(item),
        image: FAVORITE_PRODUCT_FIELDS.image(item),
        vendor: FAVORITE_PRODUCT_FIELDS.vendor(item),
        price: FAVORITE_PRODUCT_FIELDS.price(item),
      })),
    [rawProducts]
  )
  const suppliers = useMemo(
    () =>
      rawSuppliers.map((item) => ({
        id: FAVORITE_SUPPLIER_FIELDS.id(item),
        name: FAVORITE_SUPPLIER_FIELDS.name(item),
        image: FAVORITE_SUPPLIER_FIELDS.image(item),
        isVerified: FAVORITE_SUPPLIER_FIELDS.isVerified(item),
        tagline: FAVORITE_SUPPLIER_FIELDS.tagline(item),
      })),
    [rawSuppliers]
  )

  const removeProduct = (id) => dispatch(toggleFavoriteThunk({ type: 'product', id }))
  const removeSupplier = (id) => dispatch(toggleFavoriteThunk({ type: 'supplier', id }))
  const activeItems = tab === 'products' ? products : suppliers
  const tabBtnStyle = (isActive) => ({
    appearance: 'none',
    cursor: 'pointer',
    borderRadius: 999,
    padding: '8px 18px',
    fontSize: 14,
    fontWeight: 600,
    border: '1px solid #d9d9d9',
    background: isActive ? '#1c5d70' : '#fff',
    color: isActive ? '#fff' : '#262626',
  })

  return <div className="commerce-page" dir="rtl"><SiteHeader /><main className="commerce-shell">
    <header className="commerce-heading"><span className="commerce-heading__icon"><Heart filled /></span><div><p>قائمة محفوظاتك</p><h1>{tab === 'products' ? 'المنتجات المفضلة' : 'الموردون المفضّلون'}</h1><small>{activeItems.length} {tab === 'products' ? 'منتجات محفوظة' : 'موردين محفوظين'} لتراجعها في أي وقت</small></div></header>
    <div style={{ display: 'flex', gap: 10, margin: '0 0 20px' }}>
      <button type="button" style={tabBtnStyle(tab === 'products')} onClick={() => setTab('products')}>المنتجات ({products.length})</button>
      <button type="button" style={tabBtnStyle(tab === 'suppliers')} onClick={() => setTab('suppliers')}>الموردون ({suppliers.length})</button>
    </div>
    {error && <p style={{ color: '#d93636', fontSize: 14, margin: '0 0 16px' }}>{error}</p>}
    {loading && !products.length && !suppliers.length ? (
      <p style={{ padding: '40px 0', textAlign: 'center', color: '#8c8c8c' }}>جارِ تحميل المفضلة...</p>
    ) : tab === 'products' ? (
      products.length ? (
        <><div className="commerce-toolbar"><span>{products.length} منتجات</span></div><section className="commerce-grid">{products.map((item) => <article className="favorite-card" key={item.id}><div className="favorite-card__image"><img src={item.image} alt=""/><button aria-label="إزالة من المفضلة" onClick={() => removeProduct(item.id)}><Heart filled /></button></div><div className="favorite-card__body"><h2>{item.name}</h2>{item.vendor && <p>{item.vendor}</p>}{item.price != null && <Price value={toNumber(item.price)}/>}<button type="button" className="commerce-outline">طلب عرض سعر</button></div></article>)}</section></>
      ) : (
        <Empty />
      )
    ) : suppliers.length ? (
      <><div className="commerce-toolbar"><span>{suppliers.length} موردين</span></div><section className="commerce-grid">{suppliers.map((item) => <article className="favorite-card" key={item.id}><div className="favorite-card__image"><img src={item.image} alt=""/><button aria-label="إزالة من المفضلة" onClick={() => removeSupplier(item.id)}><Heart filled /></button></div><div className="favorite-card__body"><h2>{item.name}{item.isVerified && ' ✓'}</h2>{item.tagline && <p>{item.tagline}</p>}</div></article>)}</section></>
    ) : (
      <Empty />
    )}
  </main><SiteFooter /></div>
}

export const ShoppingCart = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const rawItems = useSelector(selectCartItems)
  const loading = useSelector(selectCartLoading)
  const error = useSelector(selectCartError)

  useEffect(() => {
    dispatch(fetchCartThunk())
  }, [dispatch])

  // بنطبّع شكل عنصر السلة الراجع من GET /v1/cart (أسماء حقوله الدقيقة مش موثّقة
  // بالسواغر — شوف الملاحظة بأعلى cartThunk.js) لنفس الشكل اللي الواجهة تحتاجه
  const items = useMemo(
    () =>
      rawItems.map((item) => ({
        id: CART_ITEM_FIELDS.id(item),
        name: CART_ITEM_FIELDS.name(item),
        image: CART_ITEM_FIELDS.image(item),
        vendor: CART_ITEM_FIELDS.supplierName(item),
        tag: CART_ITEM_FIELDS.category(item),
        qty: toNumber(CART_ITEM_FIELDS.quantity(item)) || 1,
        price: toNumber(CART_ITEM_FIELDS.unitPrice(item)),
      })),
    [rawItems]
  )

  const total = useMemo(() => items.reduce((sum, item) => sum + item.price * item.qty, 0), [items])
  const updateQty = (id, qty) => {
    if (qty < 1) return
    dispatch(updateCartItemThunk({ itemId: id, quantity: qty }))
  }
  const removeItem = (id) => dispatch(removeCartItemThunk(id))
  const clearCart = () => dispatch(clearCartThunk())
  const requestQuotes = () => { showAppLoader(); navigate('/rfq', { state: { items } }) }

  return <div className="commerce-page" dir="rtl"><SiteHeader /><main className="commerce-shell">
    <header className="commerce-heading"><span className="commerce-heading__icon commerce-heading__icon--cart"><Cart /></span><div><p>مشترياتك المختارة</p><h1>سلة طلباتك</h1><small>{items.length ? `${items.length} منتجات جاهزة لطلب عروض الأسعار` : 'أضف منتجات إلى السلة للبدء'}</small></div></header>
    {error && <p style={{ color: '#d93636', fontSize: 14, margin: '0 0 16px' }}>{error}</p>}
    {loading && !items.length ? (
      <p style={{ padding: '40px 0', textAlign: 'center', color: '#8c8c8c' }}>جارِ تحميل السلة...</p>
    ) : items.length ? (
      <section className="cart-layout"><div className="cart-list">{items.map((item) => <article className="cart-item" key={item.id}><div className="cart-item__image"><img src={item.image} alt=""/></div><div className="cart-item__details">{item.tag && <span className="commerce-tag">{item.tag}</span>}<h2>{item.name}</h2>{item.vendor && <p>{item.vendor}</p>}</div><div className="cart-item__actions"><button className="cart-item__remove" aria-label="حذف المنتج" onClick={() => removeItem(item.id)}><Trash /></button><div className="quantity"><button onClick={() => updateQty(item.id, item.qty - 1)} aria-label="إنقاص الكمية">−</button><b>{item.qty}</b><button onClick={() => updateQty(item.id, item.qty + 1)} aria-label="زيادة الكمية">+</button></div><div className="cart-item__price"><Price value={item.price}/>{item.qty > 1 && <small className="cart-item__subtotal">الإجمالي: {(item.price * item.qty).toLocaleString('en-US')} $</small>}</div></div></article>)}</div><aside className="cart-summary"><h2><span className="cart-summary__icon"><Cart /></span>ملخص الطلب</h2><div><span>إجمالي المنتجات</span><b>{items.length}</b></div><div><span>قيمة المنتجات</span><Price value={total}/></div><div><span>رسوم المنصة</span><b className="cart-summary__free">مجانًا</b></div><hr/><div className="cart-summary__total"><span>الإجمالي التقديري</span><Price value={total}/></div><button type="button" className="commerce-primary" onClick={requestQuotes}>اطلب عروض الأسعار</button><button type="button" className="commerce-outline" onClick={clearCart}>إفراغ السلة</button><p>لن يتم الدفع الآن. سنرسل طلبك للموردين المعتمدين.</p></aside></section>
    ) : (
      <Empty cart />
    )}
  </main><SiteFooter /></div>
}
