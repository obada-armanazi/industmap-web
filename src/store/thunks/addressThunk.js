import { createAsyncThunk } from '@reduxjs/toolkit'
import instance from '../../services/interceptors'
import { setAddresses, upsertAddressLocal, removeAddressLocal, setAddressesLoading, setAddressesError } from '../slices/addressSlice'
import { extractApiError } from './authThunk'

// 1) دفتر عناوين المستخدم الحالي
export const fetchAddressesThunk = createAsyncThunk(
  'addresses/fetch',
  async (_, { dispatch, rejectWithValue }) => {
    dispatch(setAddressesLoading(true))
    dispatch(setAddressesError(null))
    try {
      const { data } = await instance.get('/v1/addresses', { withCredentials: true })
      const items = data?.data ?? []
      dispatch(setAddresses(items))
      return items
    } catch (error) {
      const message = extractApiError(error, 'تعذّر تحميل العناوين المحفوظة')
      dispatch(setAddressesError(message))
      return rejectWithValue(message)
    } finally {
      dispatch(setAddressesLoading(false))
    }
  }
)

// 2) إضافة عنوان جديد
export const createAddressThunk = createAsyncThunk(
  'addresses/create',
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await instance.post('/v1/addresses', payload, { withCredentials: true })
      // ⚠️ رد الإنشاء (201) موثّق بدون الـ envelope المعتاد (success/data) — العنوان
      // نفسه راجع مباشرة بالـ body، فبنجرب الشكلين تحسباً
      const address = data?.data ?? data
      dispatch(upsertAddressLocal(address))
      return address
    } catch (error) {
      const message = extractApiError(error, 'تعذّر إضافة العنوان')
      dispatch(setAddressesError(message))
      return rejectWithValue(message)
    }
  }
)

// 3) تعديل عنوان (استبدال كامل) — addressId ممكن يكون "ADDR-1" أو رقم مجرّد،
// الـ API بيقبل الاثنين
export const updateAddressThunk = createAsyncThunk(
  'addresses/update',
  async ({ addressId, payload }, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await instance.put(`/v1/addresses/${addressId}`, payload, { withCredentials: true })
      const address = data?.data ?? data
      dispatch(upsertAddressLocal(address))
      return address
    } catch (error) {
      let message = 'تعذّر تعديل العنوان'
      if (error?.response?.status === 404) message = 'هذا العنوان غير موجود'
      else message = extractApiError(error, message)
      dispatch(setAddressesError(message))
      return rejectWithValue(message)
    }
  }
)

// 4) حذف عنوان
export const deleteAddressThunk = createAsyncThunk(
  'addresses/delete',
  async (addressId, { dispatch, rejectWithValue }) => {
    try {
      await instance.delete(`/v1/addresses/${addressId}`, { withCredentials: true })
      dispatch(removeAddressLocal(addressId))
      return addressId
    } catch (error) {
      let message = 'تعذّر حذف العنوان'
      if (error?.response?.status === 404) message = 'هذا العنوان غير موجود'
      else message = extractApiError(error, message)
      dispatch(setAddressesError(message))
      return rejectWithValue(message)
    }
  }
)

// 5) حفظ عنوان شحن لتدفق "تأكيد الشراء" تبع RFQ فقط (POST /v1/user/addresses) —
// عقد مختلف تماماً عن دفتر العناوين العام (بدون title، وفيه district/building/apartment
// بدل building_no/flat_no) وموثّق إنه مخصص لـ shipping_address_id بطلب
// POST /v1/rfq/checkout تحديداً. ما بيلمس/يحدّث دفتر العناوين العام (state.addresses).
export const saveRfqAddressThunk = createAsyncThunk(
  'addresses/saveRfqAddress',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await instance.post('/v1/user/addresses', payload, { withCredentials: true })
      return data?.data
    } catch (error) {
      let message = 'تعذّر حفظ عنوان الشحن'
      if (error?.response?.status === 400) message = extractApiError(error, 'حقل مطلوب مفقود')
      else message = extractApiError(error, message)
      return rejectWithValue(message)
    }
  }
)
