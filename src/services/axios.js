import axios from 'axios'

// بيرجع لهاد الرابط لو VITE_API_URL مش موجود بالبيئة (مثلاً بيئة نشر ما فيها ملف .env) —
// هاد نفس الدومين الحقيقي الموثّق بـ https://api.industmap.com/docs/mobile
const FALLBACK_API_URL = 'https://api.industmap.com/api'

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || FALLBACK_API_URL,
  timeout: 10000,
  // ⚠️ withCredentials مش مفعّل هون بشكل افتراضي عمداً: نفس الـ instance هاد بيستخدمه
  // useExpertChat.js لطلبات n8n (دومين خارجي تاني بالكامل) — لو خليناه true بشكل عام
  // ورح يصير لازم n8n يرجّع Access-Control-Allow-Credentials بكل رد، وإلا بينكسر الشات.
  // بدلها، كل استدعاء حقيقي لـ auth (بـ authThunk.js) بيمرر withCredentials:true بشكل
  // صريح بس إله — حتى كوكي الـ refresh_token (httpOnly) يشتغل مع الـ API الحقيقي بس.
})

export default instance