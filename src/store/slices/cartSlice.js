import { createSlice } from '@reduxjs/toolkit'

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    loading: false,
    error: null,
    // نتيجة آخر عملية Checkout ناجحة (order_group_id + orders[]) — بتنعرض بصفحة
    // تأكيد الطلب بعد الدفع مباشرة
    checkoutResult: null,
  },
  reducers: {
    setCartItems: (state, action) => {
      state.items = action.payload || []
    },
    setCartLoading: (state, action) => {
      state.loading = action.payload
    },
    setCartError: (state, action) => {
      state.error = action.payload
    },
    setCheckoutResult: (state, action) => {
      state.checkoutResult = action.payload
    },
  },
})

export const { setCartItems, setCartLoading, setCartError, setCheckoutResult } = cartSlice.actions
export default cartSlice.reducer
