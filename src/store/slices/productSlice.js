import { createSlice } from '@reduxjs/toolkit'

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: [], // نتيجة آخر بحث/تصفح (GET /v1/products)
    meta: null, // بيانات الصفحات (current_page, last_page, total...)
    current: null, // تفاصيل المنتج المفتوح حالياً (GET /v1/products/{product})
    similar: [], // منتجات مشابهة لنفس الفئة (لصفحة تفاصيل المنتج)
    topRated: [],
    searchHistory: [],
    loading: false,
    detailLoading: false,
    error: null,
    detailError: null,
  },
  reducers: {
    setProducts: (state, action) => {
      state.items = action.payload?.items || []
      state.meta = action.payload?.meta || null
    },
    setCurrentProduct: (state, action) => {
      state.current = action.payload
    },
    setSimilarProducts: (state, action) => {
      state.similar = action.payload || []
    },
    setTopRatedProducts: (state, action) => {
      state.topRated = action.payload || []
    },
    setSearchHistory: (state, action) => {
      state.searchHistory = action.payload || []
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setDetailLoading: (state, action) => {
      state.detailLoading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },
    setDetailError: (state, action) => {
      state.detailError = action.payload
    },
  },
})

export const {
  setProducts,
  setCurrentProduct,
  setSimilarProducts,
  setTopRatedProducts,
  setSearchHistory,
  setLoading,
  setDetailLoading,
  setError,
  setDetailError,
} = productSlice.actions
export default productSlice.reducer
