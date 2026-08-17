import { useNavigate } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader/SiteHeader'
import SiteFooter from '../components/SiteFooter/SiteFooter'
import './NotFound.css'

const NotFound = () => {
  const navigate = useNavigate()

  return (
    <div className="not-found" dir="rtl">
      <SiteHeader />
      <main className="not-found__main">
        <span className="not-found__orb not-found__orb--one" />
        <span className="not-found__orb not-found__orb--two" />
        <div className="not-found__card">
          <span className="not-found__code">404</span>
          <h1>ما لقينا الصفحة</h1>
          <p>يمكن الرابط تغيّر أو الصفحة لم تعد متاحة. خلّينا نرجّعك لمكان مفيد.</p>
          <div className="not-found__actions">
            <button type="button" onClick={() => navigate('/home')}>العودة للرئيسية</button>
            <button type="button" className="not-found__back" onClick={() => navigate(-1)}>الصفحة السابقة</button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

export default NotFound
