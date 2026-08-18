import { createAsyncThunk } from '@reduxjs/toolkit'
import instance from '../../services/interceptors'
import {
  setProducts,
  setCurrentProduct,
  setSimilarProducts,
  setTopRatedProducts,
  setSearchHistory,
  setLoading,
  setDetailLoading,
  setError,
  setDetailError,
} from '../slices/productSlice'
import { extractApiError } from './authThunk'

// ⚠️ توثيق الـ Swagger لصورة المورّد داخل المنتج (product.supplier) جاي كـ object
// عام تماماً { additionalProp1: {} } — بدون أسماء حقول محدّدة. اعتمدنا نفس أسماء
// حقول المورّد المستخدمة بباقي الـ endpoints (company_name/user_name/is_verified)
// كأفضل تخمين. لو طلعت غلط بالتجربة الحقيقية، ابعتلي رد GET /v1/products/{id} فعلي.
const mapSupplier = (supplier) => {
  if (!supplier) return null
  return {
    id: supplier.id ?? null,
    name: supplier.company_name ?? supplier.user_name ?? supplier.name ?? null,
    isVerified: supplier.is_verified ?? null,
  }
}

// بيحوّل صف price_tiers (from_quantity/to_quantity/price_per_unit) لنص جاهز
// للعرض ("من 50 لـ 199 قطعة")، بدل ما نبني هالمنطق داخل كل صفحة عرض
export const formatPriceTierRange = (tier, unit = 'قطعة') => {
  if (tier.to_quantity == null) return `${tier.from_quantity}+ ${unit}`
  return `${tier.from_quantity} – ${tier.to_quantity} ${unit}`
}

// بيحوّل قواعد مدة التجهيز (lead_time.rules: range_type بين/أقل من/أكثر من) لنص
// عربي مفهوم لكل صف — نفس فكرة RANGE_TYPES المستخدمة بصفحة إعدادات الحساب
// (ملف تعريف المورّد) لنفس الحقول بالضبط
const RANGE_TYPE_LABELS_AR = {
  between: 'بين',
  less_than: 'أقل من',
  greater_than: 'أكثر من',
  up_to: 'حتى',
  above: 'أكثر من',
}

export const formatLeadTimeRule = (rule, unit = 'قطعة') => {
  const label = RANGE_TYPE_LABELS_AR[rule.range_type] || rule.range_type
  let range
  if (rule.range_type === 'between') range = `${label} ${rule.from_quantity} و${rule.to_quantity} ${unit}`
  else if (rule.from_quantity != null) range = `${label} ${rule.from_quantity} ${unit}`
  else range = `${label} ${rule.to_quantity} ${unit}`
  return { range, days: rule.lead_time_days }
}

// ⚠️ عناصر مو موجودة إطلاقاً بتوثيق ProductResource الحقيقي (تقييم، عدد المراجعات،
// عدد المبيعات، الشهادات، سنوات الضمان، إحصائيات المورّد التفصيلية، سياسة التغليف)
// — كانت موجودة بس بالبيانات الوهمية القديمة (data/products.js). بنرجّعها null/[]
// هون، والواجهة (Product.jsx) لازم تخفي أي قسم قيمته null بدل ما تعرض رقم مختلق.
// لو الباك اند ضاف endpoint تقييمات لاحقاً، هالمكان جاهز يتحدّث.
export const mapApiProduct = (item) => {
  if (!item) return null
  const mainImage = item.main_image?.large_url || item.main_image?.original_url || null
  const galleryImages = (item.gallery || [])
    .map((media) => media.large_url || media.original_url)
    .filter(Boolean)
  const images = [mainImage, ...galleryImages].filter(Boolean)
  const unit = item.unit || 'قطعة'

  const priceTiers = (item.price_tiers || [])
    .slice()
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((tier) => ({ range: formatPriceTierRange(tier, unit), price: tier.price_per_unit }))

  const leadTimeRules = (item.lead_time?.rules || [])
    .slice()
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((rule) => formatLeadTimeRule(rule, unit))
  const leadTimeDays = leadTimeRules.length ? Math.min(...leadTimeRules.map((r) => r.days)) : null

  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    sku: item.sku,
    description: item.description || '',
    category: item.category?.name || null,
    categoryId: item.category?.id ?? null,
    price: item.price != null ? Number(item.price) : null,
    oldPrice: item.old_price != null ? Number(item.old_price) : null,
    moq: item.min_order_qty ?? 1,
    stockQty: item.stock_qty ?? null,
    unit,
    isNegotiable: Boolean(item.is_negotiable),
    originCountry: item.origin_country || null,
    images: images.length ? images : [],
    overviewFeatures: item.overview_features || [],
    specs: item.specifications || [],
    priceTiers,
    leadTimeRules,
    leadTimeDays,
    shippingOptions: item.shipping_options || [],
    supplier: mapSupplier(item.supplier),
    isFeatured: Boolean(item.is_featured),
    isRecommended: Boolean(item.is_recommended),
    // ⚠️ مو موجودة بالـ API الحقيقي — دايماً null/[] لحد ما ينضاف endpoint تقييمات
    rating: null,
    reviewCount: null,
    soldCount: null,
    certs: [],
    warrantyYears: null,
    packaging: null,
  }
}

// 1) قائمة المنتجات (بحث/تصفح/فلترة) — كل الفلاتر اختيارية
export const fetchProductsThunk = createAsyncThunk(
  'products/fetchAll',
  async (params = {}, { dispatch, rejectWithValue }) => {
    dispatch(setLoading(true))
    dispatch(setError(null))
    try {
      const { data } = await instance.get('/v1/products', { params })
      const items = (data?.data?.items || []).map(mapApiProduct)
      const meta = data?.data?.meta || null
      dispatch(setProducts({ items, meta }))
      return { items, meta }
    } catch (error) {
      const message = extractApiError(error, 'تعذّر تحميل المنتجات')
      dispatch(setError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setLoading(false))
    }
  }
)

// 2) تفاصيل منتج واحد — productIdOrSlug ممكن يكون slug أو رقم id، الـ API بيقبل الاثنين
export const fetchProductThunk = createAsyncThunk(
  'products/fetchOne',
  async (productIdOrSlug, { dispatch, rejectWithValue }) => {
    dispatch(setDetailLoading(true))
    dispatch(setDetailError(null))
    try {
      const { data } = await instance.get(`/v1/products/${productIdOrSlug}`)
      // ⚠️ توثيق الـ Swagger لهاد الرد بالذات إجا placeholder مكسور ("data": "string")
      // مش الشكل الحقيقي — بس منطقياً المفروض يرجع نفس شكل عنصر بقائمة GET /v1/products
      // (مو ملفوف بـ items[])، فبنتعامل معه هيك.
      const product = mapApiProduct(data?.data)
      dispatch(setCurrentProduct(product))
      return product
    } catch (error) {
      let message = 'تعذّر تحميل تفاصيل المنتج'
      if (error?.response?.status === 404) message = 'هذا المنتج غير موجود أو تم إزالته'
      else message = extractApiError(error, message)
      dispatch(setDetailError(message))
      dispatch(setCurrentProduct(null))
      return rejectWithValue(message)
    } finally {
      dispatch(setDetailLoading(false))
    }
  }
)

// 3) منتجات مشابهة (نفس الفئة) — بنستبعد المنتج الحالي يدوياً بعد الجلب
export const fetchSimilarProductsThunk = createAsyncThunk(
  'products/fetchSimilar',
  async ({ categoryId, excludeId }, { dispatch, rejectWithValue }) => {
    if (!categoryId) {
      dispatch(setSimilarProducts([]))
      return []
    }
    try {
      const { data } = await instance.get('/v1/products', { params: { category_id: categoryId, per_page: 8 } })
      const items = (data?.data?.items || []).map(mapApiProduct).filter((p) => p.id !== excludeId).slice(0, 4)
      dispatch(setSimilarProducts(items))
      return items
    } catch (error) {
      // ثانوي بحتة — ما منوقف الصفحة كلها لو فشل جلب "منتجات مشابهة"
      dispatch(setSimilarProducts([]))
      return rejectWithValue(extractApiError(error))
    }
  }
)

// 4) سجل بحث المستخدم الحالي
export const fetchProductSearchHistoryThunk = createAsyncThunk(
  'products/fetchSearchHistory',
  async ({ limit = 20 } = {}, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await instance.get('/v1/products/search-history', { params: { limit }, withCredentials: true })
      const items = data?.data?.items ?? data?.data ?? []
      dispatch(setSearchHistory(Array.isArray(items) ? items : []))
      return items
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'تعذّر تحميل سجل البحث'))
    }
  }
)

// 5) الأعلى تقييماً
export const fetchTopRatedProductsThunk = createAsyncThunk(
  'products/fetchTopRated',
  async ({ limit = 10, minReviews = 1, categoryId } = {}, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await instance.get('/v1/products/top-rated', {
        params: { limit, min_reviews: minReviews, category_id: categoryId },
      })
      const rawItems = data?.data?.items ?? data?.data ?? []
      const items = Array.isArray(rawItems) ? rawItems.map(mapApiProduct) : []
      dispatch(setTopRatedProducts(items))
      return items
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'تعذّر تحميل المنتجات الأعلى تقييماً'))
    }
  }
)

// 6) إنشاء منتج جديد — يتطلب دور مورّد/مصنّع. جاهزة للاستخدام بس لسا ما في صفحة
// "إدارة منتجاتي" بالواجهة تستدعيها (تحتاج طلب منفصل لبنائها).
export const createProductThunk = createAsyncThunk(
  'products/create',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await instance.post('/v1/products', payload, { withCredentials: true })
      return data?.data
    } catch (error) {
      let message = 'تعذّر إنشاء المنتج'
      if (error?.response?.status === 403) message = 'هذا الإجراء يتطلب حساب مورّد أو مصنّع'
      else message = extractApiError(error, message)
      return rejectWithValue(message)
    }
  }
)

// 7) تعديل منتج (PATCH جزئي) — نفس ملاحظة الإنشاء، جاهزة بدون واجهة إدارة بعد
export const updateProductThunk = createAsyncThunk(
  'products/update',
  async ({ productIdOrSlug, payload }, { rejectWithValue }) => {
    try {
      const { data } = await instance.patch(`/v1/products/${productIdOrSlug}`, payload, { withCredentials: true })
      return data?.data
    } catch (error) {
      let message = 'تعذّر تعديل المنتج'
      if (error?.response?.status === 403) message = 'هذا الإجراء يتطلب حساب مورّد أو مصنّع'
      else if (error?.response?.status === 404) message = 'المنتج غير موجود'
      else message = extractApiError(error, message)
      return rejectWithValue(message)
    }
  }
)

// 8) رفع الصورة الرئيسية للمنتج
export const uploadProductMainImageThunk = createAsyncThunk(
  'products/uploadMainImage',
  async ({ productIdOrSlug, file }, { rejectWithValue }) => {
    try {
      const formData = new FormData()
      formData.append('image', file)
      const { data } = await instance.post(`/v1/products/${productIdOrSlug}/main-image`, formData, {
        withCredentials: true,
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return data?.data
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'تعذّر رفع الصورة الرئيسية'))
    }
  }
)

// 9) رفع صور معرض المنتج (متعددة)
export const uploadProductGalleryThunk = createAsyncThunk(
  'products/uploadGallery',
  async ({ productIdOrSlug, files }, { rejectWithValue }) => {
    try {
      const formData = new FormData()
      ;(files || []).forEach((file) => formData.append('images[]', file))
      const { data } = await instance.post(`/v1/products/${productIdOrSlug}/gallery`, formData, {
        withCredentials: true,
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return data?.data
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'تعذّر رفع صور المعرض'))
    }
  }
)

// 10) حذف صورة/فيديو من وسائط المنتج
export const deleteProductMediaThunk = createAsyncThunk(
  'products/deleteMedia',
  async ({ productIdOrSlug, mediaId }, { rejectWithValue }) => {
    try {
      await instance.delete(`/v1/products/${productIdOrSlug}/media/${mediaId}`, { withCredentials: true })
      return mediaId
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'تعذّر حذف الوسيط'))
    }
  }
)

// 11) إعادة ترتيب وسائط المنتج
export const reorderProductMediaThunk = createAsyncThunk(
  'products/reorderMedia',
  async ({ productIdOrSlug, mediaIds }, { rejectWithValue }) => {
    try {
      await instance.post(`/v1/products/${productIdOrSlug}/media/reorder`, { media_ids: mediaIds }, { withCredentials: true })
      return mediaIds
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'تعذّر إعادة ترتيب الوسائط'))
    }
  }
)
