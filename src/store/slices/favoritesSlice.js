import { createSlice } from '@reduxjs/toolkit'

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: {
    products: [],
    suppliers: [],
    loading: false,
    error: null,
  },
  reducers: {
    setFavoriteProducts: (state, action) => {
      state.products = action.payload || []
    },
    setFavoriteSuppliers: (state, action) => {
      state.suppliers = action.payload || []
    },
    setFavoritesLoading: (state, action) => {
      state.loading = action.payload
    },
    setFavoritesError: (state, action) => {
      state.error = action.payload
    },
    // منشيل عنصر محلياً فوراً بعد ما POST /v1/favorites يرجع favorited:false —
    // بدون إعادة جلب كامل القائمة من الخادم
    removeFavoriteProductLocal: (state, action) => {
      state.products = state.products.filter((item) => String(item.id ?? item.product_id ?? item.slug) !== String(action.payload))
    },
    removeFavoriteSupplierLocal: (state, action) => {
      state.suppliers = state.suppliers.filter((item) => String(item.id) !== String(action.payload))
    },
  },
})

export const {
  setFavoriteProducts,
  setFavoriteSuppliers,
  setFavoritesLoading,
  setFavoritesError,
  removeFavoriteProductLocal,
  removeFavoriteSupplierLocal,
} = favoritesSlice.actions
export default favoritesSlice.reducer
