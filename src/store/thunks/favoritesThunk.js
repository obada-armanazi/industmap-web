import { createAsyncThunk } from '@reduxjs/toolkit'
import instance from '../../services/interceptors'
import {
  setFavoriteProducts,
  setFavoriteSuppliers,
  setFavoritesLoading,
  setFavoritesError,
  removeFavoriteProductLocal,
  removeFavoriteSupplierLocal,
} from '../slices/favoritesSlice'
import { extractApiError } from './authThunk'

// ⚠️ زي عناصر السلة بالضبط: توثيق الـ Swagger لشكل عنصر المفضلة (منتج/مورّد) جاي
// فاضي { items: [{}] } بدون أسماء حقول. حطينا أسماء متوقعة بناءً على أمثلة باقي
// الـ endpoints (مثال toggle: id: "professional-flashlight" — يعني معرّف المنتج
// ممكن يكون slug نصي مش رقم)، مع fallback لأكتر من اسم شائع. إذا القيم طلعت فاضية
// أو غلط بالتجربة الحقيقية، ابعتلي رد GET /v1/favorites/products أو /suppliers فعلي
// وبضبط الأسماء بدقة.
export const FAVORITE_PRODUCT_FIELDS = {
  id: (item) => item.id ?? item.product_id ?? item.slug,
  name: (item) => item.name ?? item.product_name ?? item.title ?? 'منتج',
  image: (item) => item.image ?? item.product_image ?? item.thumbnail ?? null,
  vendor: (item) => item.supplier?.company_name ?? item.supplier?.user_name ?? item.vendor ?? item.company_name ?? null,
  price: (item) => item.price ?? item.unit_price ?? null,
}

export const FAVORITE_SUPPLIER_FIELDS = {
  id: (item) => item.id,
  name: (item) => item.company_name ?? item.user_name ?? item.name ?? 'مورّد',
  image: (item) => item.logo ?? item.profile_image ?? item.image ?? item.avatar ?? null,
  isVerified: (item) => item.is_verified ?? false,
  tagline: (item) => item.tagline ?? item.description ?? null,
}

// 1) قائمة المنتجات المفضّلة للمستخدم الحالي
export const fetchFavoriteProductsThunk = createAsyncThunk(
  'favorites/fetchProducts',
  async (_, { dispatch, rejectWithValue }) => {
    dispatch(setFavoritesLoading(true))
    dispatch(setFavoritesError(null))
    try {
      const { data } = await instance.get('/v1/favorites/products', { withCredentials: true })
      const items = data?.data?.items ?? []
      dispatch(setFavoriteProducts(items))
      return items
    } catch (error) {
      const message = extractApiError(error, 'تعذّر تحميل المنتجات المفضّلة')
      dispatch(setFavoritesError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setFavoritesLoading(false))
    }
  }
)

// 2) قائمة الموردين المفضّلين للمستخدم الحالي
export const fetchFavoriteSuppliersThunk = createAsyncThunk(
  'favorites/fetchSuppliers',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await instance.get('/v1/favorites/suppliers', { withCredentials: true })
      const items = data?.data?.items ?? []
      dispatch(setFavoriteSuppliers(items))
      return items
    } catch (error) {
      const message = extractApiError(error, 'تعذّر تحميل الموردين المفضّلين')
      dispatch(setFavoritesError(message))
      return rejectWithValue(message)
    }
  }
)

// 3) إضافة/إزالة عنصر من المفضلة (منتج أو مورّد) بنفس الطلب — الخادم بيقرر لحاله
// إذا يضيف أو يشيل ({ type: 'product'|'supplier', id }) وبيرجع { favorited: bool }
export const toggleFavoriteThunk = createAsyncThunk(
  'favorites/toggle',
  async ({ type, id }, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await instance.post('/v1/favorites', { type, id }, { withCredentials: true })
      const favorited = data?.data?.favorited
      // لو رجع favorited:false يعني تم شيله من المفضلة — منشيله محلياً فوراً من القائمة
      // بدل ما ننتظر إعادة جلب كاملة، حتى تحس الواجهة إنها فورية
      if (favorited === false) {
        if (type === 'product') dispatch(removeFavoriteProductLocal(id))
        else if (type === 'supplier') dispatch(removeFavoriteSupplierLocal(id))
      }
      return { type, id, favorited }
    } catch (error) {
      let message = 'تعذّر تحديث المفضلة'
      if (error?.response?.status === 400) message = 'نوع العنصر غير صالح'
      else if (error?.response?.status === 404) message = 'هذا العنصر غير موجود'
      else message = extractApiError(error, message)
      dispatch(setFavoritesError(message))
      return rejectWithValue(message)
    }
  }
)
