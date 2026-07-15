import { createAsyncThunk } from '@reduxjs/toolkit'
import instance from '../../services/interceptors'
import { setUser, setToken, logout } from '../slices/authSlice'

export const loginThunk = createAsyncThunk(
  'auth/login',
  async (credentials, { dispatch, rejectWithValue }) => {
    try {
      const response = await instance.post('/auth/login', credentials)
      dispatch(setUser(response.data.user))
      dispatch(setToken(response.data.token))
      localStorage.setItem('token', response.data.token)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response.data)
    }
  }
)

export const logoutThunk = createAsyncThunk(
  'auth/logout',
  async (_, { dispatch }) => {
    localStorage.removeItem('token')
    dispatch(logout())
  }
)