import { createAsyncThunk } from '@reduxjs/toolkit'
import instance from '../../services/interceptors'
import { setProducts, setLoading, setError } from '../slices/productSlice'

export const fetchProductsThunk = createAsyncThunk(
  'products/fetchAll',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      dispatch(setLoading(true))
      const response = await instance.get('/products')
      dispatch(setProducts(response.data))
      return response.data
    } catch (error) {
      dispatch(setError(error.response.data))
      return rejectWithValue(error.response.data)
    } finally {
      dispatch(setLoading(false))
    }
  }
)