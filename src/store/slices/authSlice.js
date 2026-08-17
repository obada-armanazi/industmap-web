import { createSlice } from '@reduxjs/toolkit'

const USER_STORAGE_KEY = 'industmap-auth-user'
const canUseStorage = typeof window !== 'undefined'
const storedUser = canUseStorage ? (() => { try { return JSON.parse(window.localStorage.getItem(USER_STORAGE_KEY) || 'null') } catch { return null } })() : null
const storedToken = canUseStorage ? window.localStorage.getItem('token') : null

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: storedUser,
    token: storedToken,
    loading: false,
    error: null
  },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload
      if (canUseStorage) window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(action.payload))
    },
    setToken: (state, action) => {
      state.token = action.payload
      if (canUseStorage) window.localStorage.setItem('token', action.payload)
    },
    logout: (state) => {
      state.user = null
      state.token = null
      if (canUseStorage) { window.localStorage.removeItem(USER_STORAGE_KEY); window.localStorage.removeItem('token') }
    }
  }
})

export const { setUser, setToken, logout } = authSlice.actions
export default authSlice.reducer
