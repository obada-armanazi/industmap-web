import logoLight from '../../assets/logo/logo-light.png'
import logoDark from '../../assets/logo/logo-dark.png'
import logoIcon from '../../assets/logo/icon.png'
import './Logo.css'

const Logo = ({ size = 40, markOnly = false, variant = 'light' }) => {
  if (markOnly) {
    return (
      <div className="logo-mark" style={{ width: size, height: size }}>
        <img src={logoIcon} alt="Industmap" />
      </div>
    )
  }

  return (
    <div className="logo" style={{ height: size }}>
      <img src={variant === 'dark' ? logoDark : logoLight} alt="Industmap" />
    </div>
  )
}

export default Logo
