import Logo from '../Logo/Logo'
import './AppLoader.css'

/** A single brand loader used for page transitions and async operations. */
const AppLoader = ({ compact = false, label = 'جاري التحميل...' }) => (
  <div className={`app-loader ${compact ? 'app-loader--compact' : ''}`} role="status" aria-live="polite">
    <span className="app-loader__orbit app-loader__orbit--outer" />
    <span className="app-loader__orbit app-loader__orbit--inner" />
    <span className="app-loader__mark">
      <Logo markOnly size={compact ? 42 : 64} />
    </span>
    <span className="app-loader__label">{label}</span>
  </div>
)

export default AppLoader
