import { useEffect, useRef, useState } from 'react'
import ProductCardWeb from '../ProductCardWeb/ProductCardWeb'
import { PRODUCTS } from '../../data/products'
import './AllProductsSection.css'

const PAGE_SIZE = 8
const MAX_ITEMS = 64

// نفس معرّف المنتج (id) بيتكرر كل ما دار على القائمة من جديد (سكرول لانهائي
// تجريبي) — بس كل نسخة إلها مفتاح React خاص فيها (cardKey) حتى ما تصير مشاكل
// بالعرض، وبتفتح لنفس صفحة تفاصيل المنتج الأصلي لأنها نفس الـ id بالضبط.
const buildPage = (page) => {
  const start = page * PAGE_SIZE
  return Array.from({ length: PAGE_SIZE }, (_, i) => {
    const globalIndex = start + i
    const base = PRODUCTS[globalIndex % PRODUCTS.length]
    return { ...base, cardKey: globalIndex }
  })
}

const AllProductsSection = () => {
  const [items, setItems] = useState(() => buildPage(0))
  const [loading, setLoading] = useState(false)
  const sentinelRef = useRef(null)
  const pageRef = useRef(1)

  const hasMore = items.length < MAX_ITEMS

  useEffect(() => {
    if (!hasMore) return undefined

    const node = sentinelRef.current
    if (!node) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setLoading(true)
          window.setTimeout(() => {
            setItems((prev) => [...prev, ...buildPage(pageRef.current)])
            pageRef.current += 1
            setLoading(false)
          }, 500)
        }
      },
      { rootMargin: '400px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMore, items.length])

  return (
    <section className="all-products" dir="rtl">
      <div className="all-products__header">
        <h2 className="all-products__title">المنتجات</h2>
      </div>

      <div className="all-products__grid">
        {items.map((item) => (
          <ProductCardWeb key={item.cardKey} product={item} />
        ))}
      </div>

      {hasMore ? (
        <div ref={sentinelRef} className="all-products__sentinel">
          {loading && (
            <>
              <span className="all-products__spinner" aria-hidden="true" />
              <span>جاري تحميل المزيد من المنتجات...</span>
            </>
          )}
        </div>
      ) : (
        <div className="all-products__end">وصلت إلى نهاية المنتجات</div>
      )}
    </section>
  )
}

export default AllProductsSection
