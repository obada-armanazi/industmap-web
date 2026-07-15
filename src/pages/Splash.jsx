import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Logo from '../components/Logo/Logo'
import './Splash.css'

/**
 * Launch/splash sequence. Figma: "On Splash Desktop" (4:5638), a 3-step
 * animation — blank canvas, brand mark fades in, then the full wordmark
 * assembles — before continuing into the app.
 */
const Splash = ({ redirectTo = '/auth', autoRedirect = true }) => {
  const [phase, setPhase] = useState(0) // 0: blank, 1: mark only, 2: full logo
  const navigate = useNavigate()

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 400)
    const t2 = setTimeout(() => setPhase(2), 1400)
    const t3 = autoRedirect ? setTimeout(() => navigate(redirectTo), 2800) : null
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      if (t3) clearTimeout(t3)
    }
  }, [autoRedirect, navigate, redirectTo])

  return (
    <div className="splash">
      <div className={`splash__content splash__content--phase-${phase}`}>
        {phase < 2 ? <Logo markOnly size={64} /> : <Logo size={56} />}
      </div>
    </div>
  )
}

export default Splash
