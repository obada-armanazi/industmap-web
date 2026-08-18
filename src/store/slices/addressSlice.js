import { createSlice } from '@reduxjs/toolkit'

const addressSlice = createSlice({
  name: 'addresses',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    setAddresses: (state, action) => {
      state.items = action.payload || []
    },
    upsertAddressLocal: (state, action) => {
      const incoming = action.payload
      const index = state.items.findIndex((item) => item.id === incoming.id)
      if (index === -1) state.items.push(incoming)
      else state.items[index] = incoming
      // is_default:true بعنوان جديد لازم يلغي الافتراضي عن الباقي محلياً كمان
      // (نفس سلوك الخادم الموثّق: "Setting is_default=true un-defaults all others")
      if (incoming.is_default) {
        state.items.forEach((item) => {
          if (item.id !== incoming.id) item.is_default = false
        })
      }
    },
    removeAddressLocal: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
    setAddressesLoading: (state, action) => {
      state.loading = action.payload
    },
    setAddressesError: (state, action) => {
      state.error = action.payload
    },
  },
})

export const { setAddresses, upsertAddressLocal, removeAddressLocal, setAddressesLoading, setAddressesError } = addressSlice.actions
export default addressSlice.reducer
