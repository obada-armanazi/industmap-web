import { createAsyncThunk } from '@reduxjs/toolkit'
import instance from '../../services/interceptors'
import { setUser, setToken, setRefreshToken, setAuthLoading, setAuthError, logout } from '../slices/authSlice'

// ⚠️ افتراض واحد غير مؤكد 100%: توثيق الـ Swagger ما بيحدد صراحة إذا رقم الهاتف المطلوب
// بصيغة دولية كاملة أو محلية بس. الأمثلة بالتوثيق (0501234567 / 01000000001) ما فيها
// رمز دولة، بس المنصة بتدعم كذا دولة فمن المنطقي إنه لازم رمز الدولة حتى ما تصير تعارضات.
// حالياً منبعته كأرقام فقط بدون + (مثال: 971509876543). إذا أول تسجيل دخول حقيقي رجع
// 422 بخصوص الـ phone، جرّب مرة عبر "Try it out" بصفحة Swagger وشوف الصيغة المقبولة بالظبط،
// وعدّل بس دالة toApiPhone تحت — باقي الكود ما بيلزمه أي تغيير.
export const toApiPhone = (phone, country) => {
  const digits = String(phone || '').replace(/\D/g, '')
  const dialDigits = String(country?.dial || '').replace(/\D/g, '')
  return `${dialDigits}${digits}`
}

// ⚠️ نوع الحساب (BUYER / SUPPLIER / ADMIN): توثيق الـ Swagger الحالي لـ AccountResource
// (اللي بترجعه /v1/auth/me و/verify و/login) ما فيه حقل "role" إطلاقاً — بس role_id
// موجود بجدول account بقاعدة البيانات (مش مُعرَّض عبر الـ API لسا). يعني حالياً الباك اند
// ما بيرسل نوع الحساب للفرونت أصلاً. الماب تحت جاهزة تشتغل أول ما الباك اند يضيف حقل
// "role" (أو اسم شبيه) لرد /v1/auth/me — اطلب من مطوّر الباك اند يضيفه صراحة بالـ Resource.
const ROLE_LABELS_AR = {
  BUYER: 'مشتري',
  SUPPLIER: 'مورّد',
  ADMIN: 'مدير المنصة',
}

const roleLabelFor = (role) => ROLE_LABELS_AR[String(role || '').toUpperCase()] || null

// بيحوّل شكل الحساب الراجع من الـ API (AccountResource: user_name, profile_image...)
// لنفس الشكل اللي الواجهة (SiteHeader/Chat/Home...) متوقعاه أصلاً (name, avatarUrl...)
// بدون ما نضطر نلمس هالملفات كلها — مع الاحتفاظ بكل الحقول الأصلية كمان.
export const normalizeAccount = (apiUser) => {
  if (!apiUser) return null
  return {
    ...apiUser,
    name: apiUser.user_name || apiUser.name,
    avatarUrl: apiUser.profile_image || apiUser.avatarUrl,
    // null لحد ما الباك اند يضيف الحقل — SiteHeader.jsx بيخفي السطر إذا كانت null
    roleLabel: roleLabelFor(apiUser.role),
  }
}

// بيسحب أوضح رسالة خطأ ممكنة من رد الـ API (شكل الأخطاء موحّد بكل التوثيق:
// { success:false, message:string, errors:{field:[..]}|null })
// مُصدَّرة حتى تنعاد استخدامها من thunks تانية (متل profileThunk.js) بدون تكرار.
export const extractApiError = (error, fallback = 'حدث خطأ غير متوقع، حاول مرة ثانية') => {
  const data = error?.response?.data
  if (!data) return error?.message === 'Network Error' ? 'تعذّر الاتصال بالخادم، تأكد من اتصالك بالإنترنت' : fallback
  const firstFieldError = data.errors ? Object.values(data.errors)?.[0]?.[0] : null
  return firstFieldError || data.message || fallback
}

// 1) تسجيل الدخول: phone + password → بيرسل OTP عبر واتساب (ما في توكن هون لسا)
export const requestLoginOtpThunk = createAsyncThunk(
  'auth/requestLoginOtp',
  async ({ phone, password }, { dispatch, rejectWithValue }) => {
    dispatch(setAuthLoading(true))
    dispatch(setAuthError(null))
    try {
      const { data } = await instance.post('/v1/auth/login', { phone, password }, { withCredentials: true })
      return data?.data
    } catch (error) {
      const message = extractApiError(error, 'رقم الهاتف أو كلمة المرور غير صحيحة')
      dispatch(setAuthError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setAuthLoading(false))
    }
  }
)

// 2) إنشاء حساب: يبعت OTP للتحقق من الرقم قبل ما ينشئ الحساب فعلياً
export const requestRegisterOtpThunk = createAsyncThunk(
  'auth/requestRegisterOtp',
  async ({ userName, phone, password, passwordConfirmation, agreeToTerms }, { dispatch, rejectWithValue }) => {
    dispatch(setAuthLoading(true))
    dispatch(setAuthError(null))
    try {
      const { data } = await instance.post(
        '/v1/auth/register',
        { user_name: userName, phone, password, password_confirmation: passwordConfirmation, agree_to_terms: agreeToTerms },
        { withCredentials: true }
      )
      return data?.data
    } catch (error) {
      const message = extractApiError(error, 'تعذّر إنشاء الحساب حالياً')
      dispatch(setAuthError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setAuthLoading(false))
    }
  }
)

// 3) التحقق من رمز الـ OTP (تسجيل دخول أو تسجيل حساب جديد) — هون فعلياً بيرجع
// access_token/refresh_token/user وبنخزنهن بالـ store + localStorage
export const verifyOtpThunk = createAsyncThunk(
  'auth/verifyOtp',
  async ({ phone, otp, purpose }, { dispatch, rejectWithValue }) => {
    dispatch(setAuthLoading(true))
    dispatch(setAuthError(null))
    try {
      const { data } = await instance.post('/v1/auth/verify', { phone, otp, purpose }, { withCredentials: true })
      const payload = data?.data
      if (payload?.access_token) dispatch(setToken(payload.access_token))
      if (payload?.refresh_token) dispatch(setRefreshToken(payload.refresh_token))
      if (payload?.user) dispatch(setUser(normalizeAccount(payload.user)))
      return payload
    } catch (error) {
      const message = extractApiError(error, 'رمز التحقق غير صحيح أو منتهي الصلاحية')
      dispatch(setAuthError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setAuthLoading(false))
    }
  }
)

// 4) نسيت كلمة المرور: يبعت OTP عبر واتساب لرقم مسجّل مسبقاً
export const forgotPasswordThunk = createAsyncThunk(
  'auth/forgotPassword',
  async ({ phone }, { dispatch, rejectWithValue }) => {
    dispatch(setAuthLoading(true))
    dispatch(setAuthError(null))
    try {
      const { data } = await instance.post('/v1/auth/password/forgot', { phone }, { withCredentials: true })
      // ⚠️ رد 200 لهاد الـ endpoint بالذات موثّق بدون الـ envelope المعتاد (success/data) —
      // مباشرة { message, expires_in } — فبنجرب الشكلين.
      return data?.data ?? data
    } catch (error) {
      const message = extractApiError(error, 'هذا الرقم غير مسجّل لدينا')
      dispatch(setAuthError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setAuthLoading(false))
    }
  }
)

// 5) إعادة تعيين كلمة المرور: phone + otp + password جديدة بطلب واحد (بدون verify منفصل)
export const resetPasswordThunk = createAsyncThunk(
  'auth/resetPassword',
  async ({ phone, otp, password }, { dispatch, rejectWithValue }) => {
    dispatch(setAuthLoading(true))
    dispatch(setAuthError(null))
    try {
      const { data } = await instance.post('/v1/auth/password/reset', { phone, otp, password }, { withCredentials: true })
      return data?.data
    } catch (error) {
      const message = extractApiError(error, 'تعذّر تغيير كلمة المرور — تأكد من رمز التحقق')
      dispatch(setAuthError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setAuthLoading(false))
    }
  }
)

// 6) جلب بيانات المستخدم الحالي فعلياً من الخادم (Bearer token) — هاد أهم استخدام:
// هو مصدر الحقيقة الوحيد لهوية المستخدم المسجّل دخوله (مش أي قيمة جاية من localStorage
// أو مُرسلة من الفرونت بدون تحقق).
export const fetchCurrentUserThunk = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await instance.get('/v1/auth/me', { withCredentials: true })
      // ⚠️ توثيق الـ Swagger لهاد الـ endpoint بالذات موثّق كشكل مسطّح { user: {...} }،
      // بس بالتجربة الحقيقية (تأكدنا منها عبر تنفيذات n8n حقيقية) الرد فعلياً ملفوف
      // بنفس الـ envelope القياسي: { success, message, data: { user: {...} } }.
      // فبنجرب الشكلين حتى نغطي الحالتين.
      const apiUser = data?.data?.user ?? data?.user
      if (apiUser) dispatch(setUser(normalizeAccount(apiUser)))
      return apiUser
    } catch (error) {
      // التوكن غير صالح/منتهي وما قدرنا نجدده — امسح الجلسة المحلية
      dispatch(logout())
      return rejectWithValue(extractApiError(error))
    }
  }
)

export const logoutThunk = createAsyncThunk(
  'auth/logout',
  async (_, { dispatch }) => {
    try {
      await instance.post('/v1/auth/logout', null, { withCredentials: true })
    } catch {
      // حتى لو فشل استدعاء تسجيل الخروج بالخادم (مثلاً التوكن منتهي أصلاً)، لازم نمسح
      // الجلسة محلياً بكل الأحوال
    } finally {
      dispatch(logout())
    }
  }
)

// تسجيل الخروج من كل الأجهزة دفعة وحدة: بيلغي كل الـ tokens (يرفع jwt_version على
// الخادم)، فأي جلسة تانية مفتوحة (متصفح/موبايل) بتنطرد تلقائياً بأول طلب إلها.
// بعد النجاح لازم المستخدم يسجّل دخول من جديد هون كمان، فمنمسح الجلسة محلياً كمان.
export const logoutAllThunk = createAsyncThunk(
  'auth/logoutAll',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await instance.post('/v1/auth/logout-all', null, { withCredentials: true })
      dispatch(logout())
      return true
    } catch (error) {
      // حتى لو فشل الطلب (مثلاً التوكن منتهي أصلاً)، منمسح الجلسة محلياً برضو —
      // ما في داعي نبقي المستخدم "مسجل دخول" محلياً وهو فعلياً مطرود من الخادم
      dispatch(logout())
      return rejectWithValue(extractApiError(error, 'تعذّر تسجيل الخروج من كل الأجهزة'))
    }
  }
)
