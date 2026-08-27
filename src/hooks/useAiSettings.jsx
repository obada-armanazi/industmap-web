import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { selectUser } from '../store/selectors/authSelector'
import { AI_FREE_MODE } from '../config/pricing'

/**
 * مخزن إعدادات IndustChat — مصدر الحقيقة الوحيد لكل الإعدادات.
 *
 * بيحفظ بـ localStorage وبيطبّق التغييرات فعلياً على الواجهة:
 *   الثيم → data-ai-theme على <html>
 *   الخط  → متغير CSS --ai-chat-font
 *   الحركة → data-ai-motion (بيوقف الانيميشن)
 *   اللغة  → data-ai-language على <html> وعلى واجهة الـ AI فقط
 *
 * ⚠️ Demo: التخزين محلي. بالإطلاق: GET/PUT /api/ai/settings
 * (خلّي نفس أسماء الحقول حتى الربط يصير بسطر واحد).
 */

const STORAGE_KEY = 'industchat_settings'

export const DEFAULT_SETTINGS = {
  // الملف الشخصي — دي قيم Demo افتراضية بس، مالها أي علاقة بالحساب الحقيقي.
  // لما المستخدم يسجّل دخول فعلياً، منزامنها تلقائياً مع اسم حسابه الحقيقي
  // (شوف useEffect تحت) إلا إذا هو بنفسه غيّرها يدوياً من إعدادات الـ AI —
  // بهالحالة منحترم اختياره ومنوقف المزامنة التلقائية (profileCustomized).
  fullName: 'أحمد حسن',
  callName: 'أحمد',
  role: 'factory',
  avatarDataUrl: null,
  instructions: '',
  // true فقط لو المستخدم عدّل fullName/callName يدوياً بنفسه من الإعدادات
  profileCustomized: false,

  // التفضيلات
  theme: 'light', // system | light | dark
  chatFont: 'Rubik', // Rubik | Cairo | Tajawal | System
  fontScale: 1, // 0.9 | 1 | 1.1
  motion: true,
  language: 'ar', // ar | en

  // الحساب
  sector: 'الصناعات الهندسية',
  focus: ['perf', 'cost'],

  // القدرات
  voiceReply: true,
  voice: 'female-calm',
  contextAware: true,
  platformSearch: true,
  memory: true,

  // الخصوصية
  saveHistory: true,
  notifyUsage: true,

  // الاشتراك التجريبي: يبقى محلياً حتى يتوفر API للاشتراكات.
  // Checkout يحدّثه بعد نجاح الدفع التجريبي، لذلك تتبدل صلاحيات الشات مباشرة.
  plan: 'free',
  billing: 'monthly',
  planActivatedAt: null,
}

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const saved = JSON.parse(raw)
    // ترحيل التفضيل السابق لكي لا تبقى واجهة AI على Cairo عند المستخدمين الحاليين.
    return { ...DEFAULT_SETTINGS, ...saved, chatFont: saved.chatFont === 'Cairo' ? 'Rubik' : (saved.chatFont ?? 'Rubik') }
  } catch {
    return DEFAULT_SETTINGS
  }
}

const FONT_STACKS = {
  Rubik: "'Rubik', system-ui, sans-serif",
  Tajawal: "'Tajawal', 'Rubik', system-ui, sans-serif",
  System: "system-ui, -apple-system, 'Segoe UI', sans-serif",
}

const AiSettingsContext = createContext(null)

export const AiSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(load)
  // الحساب الحقيقي المسجّل دخوله فعلياً (من /v1/auth/me عبر Redux) — مصدر الحقيقة
  // الوحيد للاسم الحقيقي، بعكس fullName/callName اللي هون كانت Demo محلي بس.
  const currentUser = useSelector(selectUser)

  /* حفظ محلي عند أي تغيير */
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      /* التخزين ممكن يكون ممتلئ أو محظور — منتجاهل */
    }
  }, [settings])

  /* مزامنة الاسم مع الحساب الحقيقي عند تسجيل الدخول — بس إذا المستخدم ما
   * عدّل fullName/callName يدوياً بنفسه من قبل (profileCustomized). هيك
   * منمنع اللخبطة اللي صارت: الشات كان عم يعرض اسم Demo ثابت ("أحمد") أو
   * اسم مخصص قديم، مش الاسم الحقيقي لصاحب الحساب المسجّل دخوله فعلياً. */
  useEffect(() => {
    const realName = currentUser?.name || currentUser?.user_name
    if (!realName || settings.profileCustomized) return
    if (settings.fullName === realName) return
    setSettings((p) => ({
      ...p,
      fullName: realName,
      callName: String(realName).trim().split(/\s+/)[0] || realName,
    }))
  }, [currentUser, settings.profileCustomized, settings.fullName])

  /* ===== تطبيق فعلي على الواجهة ===== */
  useEffect(() => {
    const root = document.documentElement

    // الثيم — مع متابعة تفضيل النظام لو مختار "النظام"
    const applyTheme = () => {
      const resolved =
        settings.theme === 'system'
          ? window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
          : settings.theme
      root.setAttribute('data-ai-theme', resolved)
    }
    applyTheme()

    let mq
    if (settings.theme === 'system' && window.matchMedia) {
      mq = window.matchMedia('(prefers-color-scheme: dark)')
      mq.addEventListener?.('change', applyTheme)
    }

    // الخط وحجمه
    root.style.setProperty('--ai-chat-font', FONT_STACKS[settings.chatFont === 'Cairo' ? 'Rubik' : settings.chatFont] ?? FONT_STACKS.Rubik)
    root.style.setProperty('--ai-font-scale', String(settings.fontScale))

    // الحركة
    root.setAttribute('data-ai-motion', settings.motion ? 'on' : 'off')

    // لغة IndustChat لا تعدّل لغة أو اتجاه الموقع الرئيسي. صفحات الموقع
    // (وخاصة التسجيل) تبقى عربية بتخطيط LTR دائماً.
    root.setAttribute('data-ai-language', settings.language)

    return () => mq?.removeEventListener?.('change', applyTheme)
  }, [settings.theme, settings.chatFont, settings.fontScale, settings.motion, settings.language])

  // لو المستخدم بنفسه غيّر fullName أو callName يدوياً من الإعدادات، منعتبرها
  // تخصيص واعي ومنوقف المزامنة التلقائية مع الحساب الحقيقي (profileCustomized).
  const touchesProfileName = (keys) => keys.some((k) => k === 'fullName' || k === 'callName')

  const update = useCallback(
    (patch) =>
      setSettings((p) => ({
        ...p,
        ...patch,
        ...(touchesProfileName(Object.keys(patch)) ? { profileCustomized: true } : {}),
      })),
    []
  )
  const set = useCallback(
    (key, value) =>
      setSettings((p) => ({
        ...p,
        [key]: value,
        ...(touchesProfileName([key]) ? { profileCustomized: true } : {}),
      })),
    []
  )
  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), [])

  const toggleFocus = useCallback(
    (id) =>
      setSettings((p) => ({
        ...p,
        focus: p.focus.includes(id) ? p.focus.filter((x) => x !== id) : [...p.focus, id],
      })),
    []
  )

  // 🚀 مرحلة الإطلاق (AI_FREE_MODE): كل مستخدمي IndustChat بياخدوا صلاحيات باقة
  // Max تلقائياً وبدون أي دفع — بدون ما نلمس القيمة المخزّنة فعلياً بـ localStorage
  // (settings.plan)، حتى لو رجعنا نطفي AI_FREE_MODE لاحقاً ترجع كل باقة تشتغل
  // متل ما كانت. شوف src/config/pricing.js لتغيير هالسلوك.
  const effectiveSettings = useMemo(
    () => (AI_FREE_MODE ? { ...settings, plan: 'max' } : settings),
    [settings]
  )

  const value = useMemo(
    () => ({ settings: effectiveSettings, set, update, reset, toggleFocus }),
    [effectiveSettings, set, update, reset, toggleFocus]
  )

  return <AiSettingsContext.Provider value={value}>{children}</AiSettingsContext.Provider>
}

export const useAiSettings = () => {
  const ctx = useContext(AiSettingsContext)
  if (!ctx) throw new Error('useAiSettings لازم يكون داخل AiSettingsProvider')
  return ctx
}
