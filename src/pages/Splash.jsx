import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLoader from '../components/AppLoader/AppLoader'
import './Splash.css'

/**
 * Launch/splash sequence. Figma: "On Splash Desktop" (4:5638), a 3-step
 * animation — blank canvas, brand mark fades in, then the full wordmark
 * assembles — before continuing into the app.
 */
const PLATFORM_TOUR_KEY = 'industmap-platform-tour-completed'

const Splash = ({ redirectTo, autoRedirect = true }) => {
  const [phase, setPhase] = useState(0) // 0: blank, 1: mark only, 2: full logo
  const navigate = useNavigate()

  useEffect(() => {
    const hasSession = Boolean(window.localStorage.getItem('token'))
    const hasSeenTour = window.localStorage.getItem(PLATFORM_TOUR_KEY) === '1'
    const destination = redirectTo || (hasSession ? '/home' : hasSeenTour ? '/login' : '/welcome')
    const t1 = setTimeout(() => setPhase(1), 20)
    const t2 = setTimeout(() => setPhase(2), 90)
    const t3 = autoRedirect ? setTimeout(() => navigate(destination, { replace: true }), 420) : null
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      if (t3) clearTimeout(t3)
    }
  }, [autoRedirect, navigate, redirectTo])

  return (
    <div className="splash">
      <div className={`splash__content splash__content--phase-${phase}`}>
        <AppLoader label={phase < 2 ? 'أهلًا بك في INDUSTMAP' : 'جاري تجهيز تجربتك'} />
      </div>
    </div>
  )
}

export default Splash
