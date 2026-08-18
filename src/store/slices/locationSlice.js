import { createSlice } from '@reduxjs/toolkit'

const locationSlice = createSlice({
  name: 'location',
  initialState: {
    countries: [],
    // مفهرسة حسب معرّف الأب (countryId / governorateId) حتى ما تختلط قوائم
    // بعضها ببعض لو المستخدم بدّل الاختيار بسرعة قبل ما يوصل رد الطلب السابق
    governoratesByCountry: {},
    citiesByGovernorate: {},
    loading: false,
    error: null,
  },
  reducers: {
    setCountries: (state, action) => {
      state.countries = action.payload || []
    },
    setGovernorates: (state, action) => {
      state.governoratesByCountry[action.payload.countryId] = action.payload.items || []
    },
    setCities: (state, action) => {
      state.citiesByGovernorate[action.payload.governorateId] = action.payload.items || []
    },
    setLocationLoading: (state, action) => {
      state.loading = action.payload
    },
    setLocationError: (state, action) => {
      state.error = action.payload
    },
  },
})

export const { setCountries, setGovernorates, setCities, setLocationLoading, setLocationError } = locationSlice.actions
export default locationSlice.reducer
