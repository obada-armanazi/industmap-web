import { useNavigate } from 'react-router-dom'

const NotFound = () => {
  const navigate = useNavigate()

  return (
    <div>
      <h1>404</h1>
      <p>الصفحة مش موجودة</p>
      <button onClick={() => navigate('/')}>ارجع للرئيسية</button>
    </div>
  )
}

export default NotFound