import { useState } from 'react'
import axios from 'axios'
import { getProductById } from '../data/products'

// ⚠️ نفس نمط بقية استدعاءات n8n بالتطبيق (شوف useExpertChat.js) — اتصال مباشر
// بالـ webhook لحد ما يصير عنا endpoint نسبي عبر VITE_API_URL
export const IMAGE_SEARCH_ENDPOINT = 'https://n8n.teknovex.io/webhook/products/image-search'

// بيحوّل ملف صورة (من input type="file") لـ data URI جاهز — نفس الصيغة يلي
// الـ n8n workflow (فهرسة/بحث الصور) قادر يستقبلها مباشرة
export const fileToDataUri = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

// بيحوّل منتج من قاعدة البيانات المشتركة (products.js) + درجة التشابه المرجعة
// من n8n لنفس شكل الحقول يلي كرت HomeProductCard متوقعها (moq/experience كنص
// جاهز، اسم البلد، وشارة نسبة التطابق الجديدة)
const toCardProduct = (product, score) => ({
  ...product,
  moq: `الحد الأدنى: ${product.moq} قطعة`,
  experience: `${product.supplierYears}+ سنوات`,
  countryName: product.originCountry,
  countryFlag: product.originFlag,
  matchScore: Math.round(Math.max(0, Math.min(1, score || 0)) * 100),
})

export const searchProductsByDataUri = async (dataUri, mimeType) => {
  const base64 = (dataUri || '').split(',')[1] || ''
  const { data } = await axios.post(IMAGE_SEARCH_ENDPOINT, {
    imageBase64: base64,
    mimeType: mimeType || 'image/jpeg',
  })
  const matches = Array.isArray(data?.matches) ? data.matches : []
  return matches
    .map((m) => {
      const product = getProductById(m.productId)
      return product ? toCardProduct(product, m.score) : null
    })
    .filter(Boolean)
}

// هوك بحث المنتجات بالصورة — بيستدعي workflow البحث بـ n8n ويرجع منتجات
// حقيقية من الكتالوج (مش بيانات وهمية)، مرتّبة حسب أعلى تشابه
export const useImageSearch = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const runSearch = async (dataUri, mimeType) => {
    setLoading(true)
    setError(null)
    try {
      const products = await searchProductsByDataUri(dataUri, mimeType)
      return products
    } catch {
      setError('تعذّر تنفيذ البحث بالصورة، حاول مرة ثانية')
      return []
    } finally {
      setLoading(false)
    }
  }

  return { runSearch, loading, error }
}
