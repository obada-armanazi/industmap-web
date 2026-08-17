import Logo from '../../components/Logo/Logo'
import './Auth.css'

/**
 * Shared shell for every Auth screen: a teal-tinted image/video panel on one
 * side, and a scrollable content column (top nav + heading + form/content)
 * on the other. Figma: Auth section (4:5645) — desktop sign up / log In /
 * forget passward / Reset Passward frames all share this same structure.
 */
const AuthLayout = ({ topNav, children, video }) => {
  return (
    <div className="auth-page" dir="ltr" lang="ar">
      <div className="auth-layout">
        <div
          className="auth-layout__panel"
          style={video ? {
            backgroundImage: `url(${video})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          } : undefined}
        >
          {video && <img src={video} alt="" className="auth-layout__panel-media" />}
          {!video && (
            <div className="auth-layout__panel-placeholder">
              <Logo size={72} />
            </div>
          )}
          <div className="auth-layout__panel-tint" />
        </div>

        <div className="auth-layout__content" dir="rtl">
          <div className="auth-layout__topnav">{topNav}</div>
          <div className="auth-layout__body">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuthLayout
