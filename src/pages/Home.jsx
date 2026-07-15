import { useEffect } from 'react'
import { useAppDispatch } from '../hooks/useDispatch'
import { useAppSelector } from '../hooks/useSelector'
import { fetchProductsThunk } from '../store/thunks'
import { selectProducts, selectProductLoading } from '../store/selectors/productSelector'

const Home = () => {
  const dispatch = useAppDispatch()
  const products = useAppSelector(selectProducts)
  const loading = useAppSelector(selectProductLoading)

  useEffect(() => {
    dispatch(fetchProductsThunk())
  }, [dispatch])

  if (loading) return <p>جاري التحميل...</p>

  return (
    <div>
      <h1>الرئيسية</h1>
      {products.map(product => (
        <div key={product.id}>
          <h2>{product.title}</h2>
        </div>
      ))}
    </div>
  )
}

export default Home
