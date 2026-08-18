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

// بيحوّل شكل الحساب الراجع من الـ API (AccountResource: user_name, profile_image...)
// لنفس الشكل اللي الواجهة (SiteHeader/Chat/Home...) متوقعاه أصلاً (name, avatarUrl...)
// بدون ما نضطر نلمس هالملفات كلها — مع الاحتفاظ بكل الحقول الأصلية كمان.
export const normalizeAccount = (apiUser) => {
  if (!apiUser) return null
  return {
    ...apiUser,
    name: apiUser.user_name || apiUser.name,
    avatarUrl: apiUser.profile_image || apiUser.avatarUrl,
  }
}

// بيسحب أوضح رسالة خطأ ممكنة من رد الـ API (شكل الأخطاء موحّد بكل التوثيق:
// { success:false, message:string, errors:{field:[..]}|null })
const extractApiError = (error, fallback = 'حدث خطأ غير متوقع، حاول مرة ثانية') => {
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
  async ({ userName, phone, password, agreeToTerms }, { dispatch, rejectWithValue }) => {
    dispatch(setAuthLoading(true))
    dispatch(setAuthError(null))
    try {
      const { data } = await instance.post(
        '/v1/auth/register',
        // الباك إند بيستخدم قاعدة Laravel 'confirmed' على حقل password، يعني لازم
        // نرسل password_confirmation دايماً (حتى لو الواجهة تحققت مسبقاً إنهم متطابقين)
        // وإلا بيرجع "The password field confirmation does not match".
        { user_name: userName, phone, password, password_confirmation: password, agree_to_terms: agreeToTerms },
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
      // ⚠️ توثيق الـ Swagger لهاد الـ endpoint بالذات ما فيه data wrapper (الرد المتوقع
      // {message, expires_in} مباشرة)، بعكس أخوه /password/reset يلي فيه {success, data:{message}}.
      // منرجع data?.data لو موجودة، وإلا نرجع data نفسها احتياطاً حتى ما تضيع الرسالة.
      const { data } = await instance.post('/v1/auth/password/forgot', { phone }, { withCredentials: true })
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
      // نفس ملاحظة التسجيل: نرسل password_confirmation احتياطاً لو الباك إند بيطبّق نفس قاعدة confirmed هون.
      const { data } = await instance.post(
        '/v1/auth/password/reset',
        { phone, otp, password, password_confirmation: password },
        { withCredentials: true }
      )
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
      const apiUser = data?.user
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
