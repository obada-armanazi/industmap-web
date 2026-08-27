import { useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { RouterProvider } from 'react-router-dom'
import { router } from './routes'
import AppLoader from './components/AppLoader/AppLoader'
import ContactRail from './components/ContactRail/ContactRail'
import { APP_LOADER_EVENT } from './utils/appLoader'
import { fetchCurrentUserThunk } from './store/thunks/authThunk'
import './AppLoaderOverlay.css'

const App = () => {
  const [isNavigating, setIsNavigating] = useState(false)
  const hideTimer = useRef(null)
  const dispatch = useDispatch()

  // عند أول تحميل للموقع: لو عنا access token محفوظ من جلسة سابقة، نتحقق منه فعلياً
  // عبر GET /v1/auth/me بدل ما نثق فقط بالنسخة المخزّنة بالـ localStorage — هيك لو
  // التوكن منتهي أو ملغى من الخادم منعرف فوراً (وinterceptors.js رح يحاول يجدده تلقائياً،
  // أو يسجّل خروج المستخدم لو فعلاً انتهت الجلسة).
  useEffect(() => {
    if (window.localStorage.getItem('token')) {
      dispatch(fetchCurrentUserThunk())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const showForLinkNavigation = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target.closest('a[href]')
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return
      const target = new URL(link.href, window.location.href)
      if (target.origin !== window.location.origin || target.pathname === window.location.pathname) return
      window.clearTimeout(hideTimer.current)
      setIsNavigating(true)
      hideTimer.current = window.setTimeout(() => setIsNavigating(false), 300)
    }
    // لأي انتقال/تغيير عن طريق navigate() برمجياً أو إجراء تاني (متل تغيير
    // اللغة) بدنا نعرض فيه نفس اللودر — بيبعت الحدث عبر showAppLoader()
    const showForCustomEvent = (event) => {
      window.clearTimeout(hideTimer.current)
      setIsNavigating(true)
      hideTimer.current = window.setTimeout(() => setIsNavigating(false), event.detail?.duration ?? 320)
    }
    document.addEventListener('click', showForLinkNavigation)
    window.addEventListener(APP_LOADER_EVENT, showForCustomEvent)
    return () => {
      document.removeEventListener('click', showForLinkNavigation)
      window.removeEventListener(APP_LOADER_EVENT, showForCustomEvent)
      window.clearTimeout(hideTimer.current)
    }
  }, [])

  return <>
    <RouterProvider router={router} />
    <ContactRail />
    {isNavigating && <div className="app-route-loader" aria-hidden="true"><AppLoader compact label="جاري الانتقال" /></div>}
  </>
}

export default App
