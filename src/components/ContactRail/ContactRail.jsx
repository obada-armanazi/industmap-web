import { useEffect, useState } from 'react'
import { router } from '../../routes'
import { ChatBubbleIcon, ArrowUpIcon } from '../Icons/Icons'
import './ContactRail.css'

// شريط سريع الوصول ثابت على حافة الشاشة اليسرى (متل Alibaba.com) — ظاهر بكل صفحات
// الموقع. حالياً فيه عنصرين بس: "المحادثات" (رابط لصفحة /messages) و"الرجوع للأعلى".
// الحاوية مبنية بشكل قابل للتوسعة بسهولة — لإضافة أزرار جديدة لاحقاً كفاية نزيد
// <button>/<a> جديد جوا .contact-rail__list.
const ContactRail = () => {
  // ContactRail بيتركّب برا الـ RouterProvider بـ App.jsx (نفس مستوى ChatWidget)،
  // فما فينا نستخدم useLocation/useNavigate هون — لهيك بنتابع الـ router مباشرة
  // متل ما بيعمل ChatWidget بالضبط.
  const [pathname, setPathname] = useState(router.state.location.pathname)
  useEffect(() => {
    const unsubscribe = router.subscribe((state) => setPathname(state.location.pathname))
    return unsubscribe
  }, [])

  const hiddenOn = ['/login', '/signup', '/auth', '/onboarding', '/welcome', '/chat']
  const isHidden = pathname === '/' || hiddenOn.some((p) => pathname.startsWith(p))
  if (isHidden) return null

  const goToMessages = () => {
    window.location.href = '/messages'
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="contact-rail" dir="rtl">
      <div className="contact-rail__list">
        <button
          type="button"
          className="contact-rail__item"
          onClick={goToMessages}
          aria-label="المحادثات"
        >
          <ChatBubbleIcon size={20} className="contact-rail__icon" />
          <span className="contact-rail__label">المحادثات</span>
        </button>

        <span className="contact-rail__divider" aria-hidden="true" />

        <button
          type="button"
          className="contact-rail__item"
          onClick={scrollToTop}
          aria-label="الرجوع للأعلى"
        >
          <ArrowUpIcon size={20} className="contact-rail__icon" />
          <span className="contact-rail__label">للأعلى</span>
        </button>
      </div>
    </div>
  )
}

export default ContactRail
