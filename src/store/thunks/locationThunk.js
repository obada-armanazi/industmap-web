import { createAsyncThunk } from '@reduxjs/toolkit'
import instance from '../../services/interceptors'
import { setCountries, setGovernorates, setCities, setLocationLoading, setLocationError } from '../slices/locationSlice'
import { extractApiError } from './authThunk'

// دول/محافظات/مدن — بيانات عامة (endpoints مفتوحة بدون توثيق 401)، مستخدمة
// بشكل رئيسي بنماذج العناوين (اختيار دولة → محافظة → مدينة بشكل متتالي)

export const fetchCountriesThunk = createAsyncThunk(
  'location/fetchCountries',
  async (_, { dispatch, rejectWithValue }) => {
    dispatch(setLocationLoading(true))
    dispatch(setLocationError(null))
    try {
      const { data } = await instance.get('/v1/countries')
      const items = data?.data?.countries ?? []
      dispatch(setCountries(items))
      return items
    } catch (error) {
      const message = extractApiError(error, 'تعذّر تحميل قائمة الدول')
      dispatch(setLocationError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setLocationLoading(false))
    }
  }
)

export const fetchGovernoratesThunk = createAsyncThunk(
  'location/fetchGovernorates',
  async (countryId, { dispatch, rejectWithValue }) => {
    dispatch(setLocationLoading(true))
    dispatch(setLocationError(null))
    try {
      const { data } = await instance.get(`/v1/countries/${countryId}/governorates`)
      const items = data?.data?.governorates ?? []
      dispatch(setGovernorates({ countryId, items }))
      return items
    } catch (error) {
      let message = 'تعذّر تحميل قائمة المحافظات'
      if (error?.response?.status === 404) message = 'هذه الدولة غير موجودة'
      else message = extractApiError(error, message)
      dispatch(setLocationError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setLocationLoading(false))
    }
  }
)

export const fetchCitiesThunk = createAsyncThunk(
  'location/fetchCities',
  async (governorateId, { dispatch, rejectWithValue }) => {
    dispatch(setLocationLoading(true))
    dispatch(setLocationError(null))
    try {
      const { data } = await instance.get(`/v1/governorates/${governorateId}/cities`)
      const items = data?.data?.cities ?? []
      dispatch(setCities({ governorateId, items }))
      return items
    } catch (error) {
      let message = 'تعذّر تحميل قائمة المدن'
      if (error?.response?.status === 404) message = 'هذه المحافظة غير موجودة'
      else message = extractApiError(error, message)
      dispatch(setLocationError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setLocationLoading(false))
    }
  }
)
