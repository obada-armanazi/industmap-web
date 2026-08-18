import { createAsyncThunk } from '@reduxjs/toolkit'
import instance from '../../services/interceptors'
import { setUser } from '../slices/authSlice'
import { extractApiError, normalizeAccount } from './authThunk'

// ===== الملف الأساسي (GET /v1/profile ، POST /v1/profile/basic) =====

// بيجيب الملف الأساسي (صورة، اسم، هاتف، تاريخ الانضمام) للمستخدم المسجّل دخوله حالياً
export const fetchBasicProfileThunk = createAsyncThunk(
  'profile/fetchBasic',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await instance.get('/v1/profile', { withCredentials: true })
      return data?.data ?? data
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'تعذّر جلب بيانات الملف الشخصي'))
    }
  }
)

// بيحدّث الاسم/الإيميل/الهاتف/صورة الملف الشخصي — الثلاثة الأولى إلزامية حسب توثيق
// الـ API (يقبل تعديل جزئي فعلياً بالتطبيق، بس منرسلهم الثلاثة دايماً لأن الـ API
// نفسه بيتطلبهم). بعد النجاح منحدّث اسم/صورة المستخدم بالـ store فوراً (SiteHeader
// وغيره) بدون ما يحتاج المستخدم يعمل ريفريش أو يسجل دخول من جديد.
export const updateBasicProfileThunk = createAsyncThunk(
  'profile/updateBasic',
  async ({ name, email, phone, imageFile }, { dispatch, getState, rejectWithValue }) => {
    try {
      const formData = new FormData()
      formData.append('name', name ?? '')
      formData.append('email', email ?? '')
      formData.append('phone', phone ?? '')
      if (imageFile) formData.append('image', imageFile)

      const { data } = await instance.post('/v1/profile/basic', formData, { withCredentials: true })
      const result = data?.data ?? data

      // منحدّث المستخدم الحالي بالـ store: بيانات الملف الأساسي (name/image/phone)
      // منفصلة شوي عن AccountResource (user_name/profile_image) اللي بيرجعها auth —
      // فبنمرر نفس الأسماء المتوقعة عبر normalizeAccount حتى تنعكس بكل الواجهة.
      const currentUser = getState().auth.user
      if (currentUser) {
        dispatch(
          setUser(
            normalizeAccount({
              ...currentUser,
              user_name: result?.name || currentUser.name,
              profile_image: result?.image || currentUser.avatarUrl,
              phone: result?.phone || currentUser.phone,
            })
          )
        )
      }

      return result
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'تعذّر تحديث الملف الشخصي'))
    }
  }
)

// ===== الملف المهني للمورّد (GET /v1/profile/professional ، POST/PUT /v1/profile) =====

// بيجيب المعلومات المهنية لملف المورّد — data بترجع null إذا المستخدم لسا ما
// أنشأ ملف مورّد أصلاً (لازم POST /v1/profile أول مرة)
export const fetchProfessionalProfileThunk = createAsyncThunk(
  'profile/fetchProfessional',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await instance.get('/v1/profile/professional', { withCredentials: true })
      return data?.data ?? null
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'تعذّر جلب المعلومات المهنية'))
    }
  }
)

// إنشاء ملف مورّد لأول مرة — JSON عادي، مو multipart (حسب التوثيق)
export const createSupplierProfileThunk = createAsyncThunk(
  'profile/createSupplier',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await instance.post('/v1/profile', payload, { withCredentials: true })
      return data?.data ?? data
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'تعذّر إنشاء الملف المهني'))
    }
  }
)

// تحديث بيانات الحساب + الملف المهني سوا (PUT /v1/profile) — multipart لأنه ممكن
// يترافق مع cover_image. ⚠️ ملاحظة من توثيق الـ API نفسه: طلبات PUT الحقيقية بجسم
// multipart ما بتنقرا صح من PHP بمتصفحات عادية (Laravel/PHP ما بيعالج ملفات PUT
// الحقيقية بنفس طريقة POST) — فالحل الموثّق رسمياً هو نرسل POST عادي مع حقل
// "_method: PUT" (Laravel method spoofing) بدل PUT حقيقية. هيك عم نعمل هون.
export const updateProfileThunk = createAsyncThunk(
  'profile/update',
  async ({ account, supplierProfile, categoryIds, coverImageFile, removeCoverImage }, { rejectWithValue }) => {
    try {
      const formData = new FormData()
      formData.append('_method', 'PUT')

      if (account) {
        Object.entries(account).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') formData.append(`account[${key}]`, value)
        })
      }
      if (supplierProfile) {
        Object.entries(supplierProfile).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') formData.append(`supplier_profile[${key}]`, value)
        })
      }
      if (Array.isArray(categoryIds)) {
        categoryIds.forEach((id) => formData.append('category_ids[]', id))
      }
      if (coverImageFile) formData.append('cover_image', coverImageFile)
      if (removeCoverImage) formData.append('remove_cover_image', '1')

      const { data } = await instance.post('/v1/profile', formData, { withCredentials: true })
      return data?.data ?? data
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'تعذّر تحديث الملف المهني'))
    }
  }
)
