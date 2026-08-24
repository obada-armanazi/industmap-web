import axios from 'axios'
import instance from './axios'

const ACCESS_TOKEN_KEY = 'token'
const REFRESH_TOKEN_KEY = 'industmap_refresh_token'
const USER_STORAGE_KEY = 'industmap-auth-user'

const clearSession = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}

// قبل ما يبعت الـ request
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// لتجنّب إطلاق أكثر من طلب تجديد توكن بنفس اللحظة (مثلاً لو عدة requests رجعوا 401 مع بعض)
let refreshPromise = null

const isAuthFlowEndpoint = (url = '') =>
  ['/auth/login', '/auth/register', '/auth/verify', '/auth/refresh'].some((path) => url.includes(path))

// لما يرجع الـ response
instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // 401 من نقاط تسجيل الدخول/التسجيل/التحقق نفسها (بيانات أو رمز خاطئ) — مش انتهاء جلسة،
    // لازم الخطأ يرجع عادي حتى تظهر رسالته بالفورم، بدون أي إعادة توجيه.
    if (error.response?.status === 401 && isAuthFlowEndpoint(originalRequest?.url)) {
      return Promise.reject(error)
    }

    // 401 من أي طلب محمي آخر (مثلاً /auth/me أو أي endpoint فيه Bearer token) — نجرب نجدد
    // التوكن مرة وحدة عبر refresh_token المخزّن، وإذا نجح نعيد الطلب الأصلي تلقائياً
    // (المستخدم ما بيحس إنه انطرد من الجلسة لأتفه سبب).
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true
      // بالويب الـ refresh_token بينبعت تلقائياً عبر httpOnly Cookie (withCredentials: true)
      // حتى لو مافي نسخة منه بالـ localStorage — لهيك منجرب التجديد دايماً، مش بس لما
      // يكون عنا refresh_token مخزّن محلياً (هيك كمان بيغطي الموبايل/Swagger اللي بيحتاجوه بالـ body).
      const storedRefreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)
      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(
              `${instance.defaults.baseURL}/v1/auth/refresh`,
              storedRefreshToken ? { refresh_token: storedRefreshToken } : {},
              { withCredentials: true }
            )
            .finally(() => {
              refreshPromise = null
            })
        }
        const { data } = await refreshPromise
        const newAccessToken = data?.data?.token
        const newRefreshToken = data?.data?.refresh_token
        if (newAccessToken) {
          localStorage.setItem(ACCESS_TOKEN_KEY, newAccessToken)
          if (newRefreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken)
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
          return instance(originalRequest)
        }
      } catch {
        // فشل تجديد التوكن (مافي كوكي صالح ولا refresh_token محلي) — الجلسة انتهت فعلاً
      }
      clearSession()
      window.location.href = '/login'
      return Promise.reject(error)
    }

    return Promise.reject(error)
  }
)

export default instance