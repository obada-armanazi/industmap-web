import { createAsyncThunk } from '@reduxjs/toolkit'
import instance from '../../services/interceptors'
import { setCartItems, setCartLoading, setCartError, setCheckoutResult } from '../slices/cartSlice'
import { extractApiError } from './authThunk'

// ⚠️ توثيق الـ Swagger لشكل عنصر السلة (item) جاي فاضي تماماً { items: [{}] } —
// ما بيحدد أسماء الحقول. اعتمدنا نفس أسماء الحقول الموثّقة لعناصر الطلب (order items)
// الراجعة من POST /v1/cart/checkout (product_name, product_image, unit_price...)
// لأنها أقرب مصدر حقيقي متوفر، مع fallback لأسماء بديلة شائعة (name/image/price/qty)
// حتى لو الشكل الفعلي مختلف شوي. إذا القيم طلعت فاضية بالتجربة الحقيقية، ابعتلي رد
// GET /v1/cart فعلي (حتى لو من "Try it out" بالسواغر) وبضبط الأسماء بدقة.
export const CART_ITEM_FIELDS = {
  id: (item) => item.id,
  name: (item) => item.product_name ?? item.name ?? 'منتج',
  image: (item) => item.product_image ?? item.image ?? null,
  unit: (item) => item.product_unit ?? item.unit ?? null,
  category: (item) => item.product_category ?? item.category ?? null,
  quantity: (item) => item.quantity ?? item.qty ?? 1,
  unitPrice: (item) => item.unit_price ?? item.price ?? 0,
  subtotal: (item) => item.subtotal ?? null,
  supplierName: (item) => item.supplier?.company_name ?? item.supplier?.user_name ?? item.vendor ?? null,
}

// 1) جلب سلة المشتري المسجّل دخوله
export const fetchCartThunk = createAsyncThunk(
  'cart/fetch',
  async (_, { dispatch, rejectWithValue }) => {
    dispatch(setCartLoading(true))
    dispatch(setCartError(null))
    try {
      const { data } = await instance.get('/v1/cart', { withCredentials: true })
      const items = data?.data?.items ?? []
      dispatch(setCartItems(items))
      return items
    } catch (error) {
      const message = extractApiError(error, 'تعذّر تحميل السلة')
      dispatch(setCartError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setCartLoading(false))
    }
  }
)

// 2) إفراغ السلة بالكامل
export const clearCartThunk = createAsyncThunk(
  'cart/clear',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await instance.delete('/v1/cart', { withCredentials: true })
      dispatch(setCartItems([]))
      return true
    } catch (error) {
      const message = extractApiError(error, 'تعذّر إفراغ السلة')
      dispatch(setCartError(message))
      return rejectWithValue(message)
    }
  }
)

// 3) إضافة منتج للسلة (أو زيادة كميته لو موجود مسبقاً) — productId لازم يكون معرّف
// منتج حقيقي من الباك اند. صفحات المنتجات الحالية (data/products.js) بيانات محلية
// وهمية فقط، مش متصلة بكاتالوج منتجات حقيقي لسا، فالإضافة رح ترجع 404 لحد ما تنربط
// صفحة المنتج بمنتج حقيقي من الخادم.
export const addCartItemThunk = createAsyncThunk(
  'cart/addItem',
  async ({ productId, quantity = 1 }, { dispatch, rejectWithValue }) => {
    try {
      await instance.post('/v1/cart/items', { product_id: productId, quantity }, { withCredentials: true })
      // رد الـ POST نفسه (201) ما موثّق شكله بالتفصيل، فبنجيب السلة كاملة من جديد
      // كمصدر حقيقة وحيد للكميات/العناصر بعد الإضافة
      const { data } = await instance.get('/v1/cart', { withCredentials: true })
      const items = data?.data?.items ?? []
      dispatch(setCartItems(items))
      return items
    } catch (error) {
      let message = 'تعذّر إضافة المنتج للسلة'
      if (error?.response?.status === 404) message = 'هذا المنتج غير موجود'
      else if (error?.response?.status === 410) message = 'هذا المنتج لم يعد متوفراً'
      else message = extractApiError(error, message)
      dispatch(setCartError(message))
      return rejectWithValue(message)
    }
  }
)

// 4) تعديل كمية عنصر بالسلة — تحديث متفائل (Optimistic) حتى الواجهة تحس إنها فورية،
// مع تراجع تلقائي للقيمة القديمة لو فشل الطلب
export const updateCartItemThunk = createAsyncThunk(
  'cart/updateItem',
  async ({ itemId, quantity }, { dispatch, getState, rejectWithValue }) => {
    const previousItems = getState().cart.items
    dispatch(
      setCartItems(
        previousItems.map((item) => (CART_ITEM_FIELDS.id(item) === itemId ? { ...item, quantity } : item))
      )
    )
    try {
      await instance.put(`/v1/cart/items/${itemId}`, { quantity }, { withCredentials: true })
      const { data } = await instance.get('/v1/cart', { withCredentials: true })
      const items = data?.data?.items ?? []
      dispatch(setCartItems(items))
      return items
    } catch (error) {
      dispatch(setCartItems(previousItems))
      let message = 'تعذّر تعديل الكمية'
      if (error?.response?.status === 403) message = 'هذا العنصر يخص مستخدم آخر'
      else if (error?.response?.status === 404) message = 'عنصر السلة غير موجود'
      else message = extractApiError(error, message)
      dispatch(setCartError(message))
      return rejectWithValue(message)
    }
  }
)

// 5) حذف عنصر واحد من السلة — نفس منطق التحديث المتفائل
export const removeCartItemThunk = createAsyncThunk(
  'cart/removeItem',
  async (itemId, { dispatch, getState, rejectWithValue }) => {
    const previousItems = getState().cart.items
    dispatch(setCartItems(previousItems.filter((item) => CART_ITEM_FIELDS.id(item) !== itemId)))
    try {
      await instance.delete(`/v1/cart/items/${itemId}`, { withCredentials: true })
      return itemId
    } catch (error) {
      dispatch(setCartItems(previousItems))
      let message = 'تعذّر حذف المنتج من السلة'
      if (error?.response?.status === 403) message = 'هذا العنصر يخص مستخدم آخر'
      else if (error?.response?.status === 404) message = 'عنصر السلة غير موجود'
      else message = extractApiError(error, message)
      dispatch(setCartError(message))
      return rejectWithValue(message)
    }
  }
)

// 6) إتمام الشراء: بينشئ Order واحد لكل مورّد موجود بالسلة (كلهن بنفس order_group_id)
// ويفرّغ السلة تلقائياً بالخادم عند النجاح.
// ⚠️ shippingMethodId / paymentMethodId لازم تكون "code" حقيقي من GET /v1/shipping-methods
// و GET /v1/payment-methods — وaddress لازم يكون رقم عنوان محفوظ مسبقاً (مش نص حر).
// هالثلاث endpoints ما انبعتلي توثيقهم لسا، فما قدرت أبني واجهة اختيار العنوان/الشحن/الدفع
// الحقيقية. الدالة هون جاهزة تشتغل فوراً أول ما تجيبلي توثيق هالـ endpoints.
export const checkoutCartThunk = createAsyncThunk(
  'cart/checkout',
  async ({ address, shippingMethodId, paymentMethodId, notes }, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await instance.post(
        '/v1/cart/checkout',
        { address, shipping_method_id: shippingMethodId, payment_method_id: paymentMethodId, notes },
        { withCredentials: true }
      )
      const result = data?.data
      dispatch(setCheckoutResult(result))
      dispatch(setCartItems([]))
      return result
    } catch (error) {
      let message = 'تعذّر إتمام الطلب'
      if (error?.response?.status === 410) message = 'أحد منتجات السلة لم يعد متوفراً، راجع السلة'
      else if (error?.response?.status === 404) message = 'طريقة الشحن أو الدفع غير متاحة'
      else message = extractApiError(error, 'السلة فارغة أو الكمية غير متوفرة، تحقق من السلة')
      dispatch(setCartError(message))
      return rejectWithValue(message)
    }
  }
)
