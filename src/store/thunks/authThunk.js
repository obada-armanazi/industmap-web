import { createAsyncThunk } from '@reduxjs/toolkit'
import instance from '../../services/interceptors'
import { setUser, setToken, setRefreshToken, setAuthLoading, setAuthError, logout } from '../slices/authSlice'

// دالة تنسيق رقم الهاتف لصيغة دولية (رمز الدولة + الرقم بدون +) — لسا مستخدمة بس
// لحقل "phone" (بيانات تواصل إضافية) برد التسجيل (POST /v1/auth/register) وبصفحة
// إعدادات الحساب (AccountSettings.jsx). ما عاد تُستخدم لتحديد هوية المستخدم بأي طلب —
// الهوية (تسجيل الدخول، التحقق، استعادة كلمة المرور) صارت بالكامل عبر البريد الإلكتروني
// حسب توثيق الـ Swagger الجديد.
export const toApiPhone = (phone, country) => {
  const digits = String(phone || '').replace(/\D/g, '')
  const dialDigits = String(country?.dial || '').replace(/\D/g, '')
  return `${dialDigits}${digits}`
}

// نوع الحساب (BUYER / SUPPLIER / ADMIN): توثيق الـ Swagger الحالي لـ GET /v1/auth/me
// بيأكد وجود حقل "role" برد المستخدم (مثال بالتوثيق: "role": "buyer") — الماب تحت
// جاهزة تشتغل عليه مباشرة.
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

// 1) تسجيل الدخول: email + password → بيتحقق من البيانات ويرسل رمز OTP إلى
// البريد الإلكتروني لإتمام تسجيل الدخول (ما في توكن هون لسا)
export const requestLoginOtpThunk = createAsyncThunk(
  'auth/requestLoginOtp',
  async ({ email, password }, { dispatch, rejectWithValue }) => {
    dispatch(setAuthLoading(true))
    dispatch(setAuthError(null))
    try {
      const { data } = await instance.post('/v1/auth/login', { email, password }, { withCredentials: true })
      return data?.data
    } catch (error) {
      const message = extractApiError(error, 'البريد الإلكتروني أو كلمة المرور غير صحيحة')
      dispatch(setAuthError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setAuthLoading(false))
    }
  }
)

// 2) إنشاء حساب: يستقبل بيانات التسجيل (الاسم، الهاتف، البريد الإلكتروني، كلمة المرور)
// ويبعت OTP للبريد الإلكتروني للتحقق من ملكيته قبل ما ينشئ الحساب فعلياً.
// ⚠️ الـ API الجديد ما بيستقبل password_confirmation إطلاقاً — التحقق من تطابق
// كلمتي المرور صار محلياً بس (بالواجهة)، قبل ما نرسل الطلب.
export const requestRegisterOtpThunk = createAsyncThunk(
  'auth/requestRegisterOtp',
  async ({ userName, phone, email, password, agreeToTerms }, { dispatch, rejectWithValue }) => {
    dispatch(setAuthLoading(true))
    dispatch(setAuthError(null))
    try {
      const { data } = await instance.post(
        '/v1/auth/register',
        { user_name: userName, phone, email, password, agree_to_terms: agreeToTerms },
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

// 3) التحقق من رمز الـ OTP المُرسل عبر البريد الإلكتروني (تسجيل دخول أو تسجيل حساب
// جديد حسب purpose) — هون فعلياً بيرجع access_token/refresh_token/user وبنخزنهن
// بالـ store + localStorage.
export const verifyOtpThunk = createAsyncThunk(
  'auth/verifyOtp',
  async ({ email, otp, purpose }, { dispatch, rejectWithValue }) => {
    dispatch(setAuthLoading(true))
    dispatch(setAuthError(null))
    try {
      const { data } = await instance.post('/v1/auth/verify', { email, otp, purpose }, { withCredentials: true })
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

// 4) نسيت كلمة المرور: يبعت OTP عبر البريد الإلكتروني لبريد مسجّل مسبقاً
// (الـ API بيرجع 404 لو البريد الإلكتروني مش مسجّل).
export const forgotPasswordThunk = createAsyncThunk(
  'auth/forgotPassword',
  async ({ email }, { dispatch, rejectWithValue }) => {
    dispatch(setAuthLoading(true))
    dispatch(setAuthError(null))
    try {
      const { data } = await instance.post('/v1/auth/password/forgot', { email }, { withCredentials: true })
      // ⚠️ رد 200 لهاد الـ endpoint بالذات موثّق بدون الـ envelope المعتاد (success/data) —
      // مباشرة { message, expires_in } — فبنجرب الشكلين.
      return data?.data ?? data
    } catch (error) {
      const message = extractApiError(error, 'هذا البريد الإلكتروني غير مسجّل لدينا')
      dispatch(setAuthError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setAuthLoading(false))
    }
  }
)

// 5) إعادة تعيين كلمة المرور: email + otp + كلمة مرور جديدة بطلب واحد (بدون verify
// منفصل، وبدون password_confirmation — API الجديد ما بيستقبلها). بعد النجاح لازم
// المستخدم يسجّل دخول من جديد (ما في tokens برد هاد الـ endpoint).
export const resetPasswordThunk = createAsyncThunk(
  'auth/resetPassword',
  async ({ email, otp, password }, { dispatch, rejectWithValue }) => {
    dispatch(setAuthLoading(true))
    dispatch(setAuthError(null))
    try {
      const { data } = await instance.post('/v1/auth/password/reset', { email, otp, password }, { withCredentials: true })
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
      // توثيق الـ Swagger لهاد الـ endpoint بالذات موثّق كشكل مسطّح { user: {...} }،
      // بس بالتجربة الحقيقية الرد غالباً ملفوف بنفس الـ envelope القياسي:
      // { success, message, data: { user: {...} } }. فبنجرب الشكلين حتى نغطي الحالتين.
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
