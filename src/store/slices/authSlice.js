import { createSlice } from '@reduxjs/toolkit'

const USER_STORAGE_KEY = 'industmap-auth-user'
const ACCESS_TOKEN_KEY = 'token'
const REFRESH_TOKEN_KEY = 'industmap_refresh_token'

const canUseStorage = typeof window !== 'undefined'
const storedUser = canUseStorage ? (() => { try { return JSON.parse(window.localStorage.getItem(USER_STORAGE_KEY) || 'null') } catch { return null } })() : null
const storedToken = canUseStorage ? window.localStorage.getItem(ACCESS_TOKEN_KEY) : null
const storedRefreshToken = canUseStorage ? window.localStorage.getItem(REFRESH_TOKEN_KEY) : null

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: storedUser,
    token: storedToken,
    refreshToken: storedRefreshToken,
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
      if (canUseStorage) window.localStorage.setItem(ACCESS_TOKEN_KEY, action.payload)
    },
    setRefreshToken: (state, action) => {
      state.refreshToken = action.payload
      if (canUseStorage) window.localStorage.setItem(REFRESH_TOKEN_KEY, action.payload)
    },
    setAuthLoading: (state, action) => {
      state.loading = action.payload
    },
    setAuthError: (state, action) => {
      state.error = action.payload
    },
    logout: (state) => {
      state.user = null
      state.token = null
      state.refreshToken = null
      state.error = null
      if (canUseStorage) {
        window.localStorage.removeItem(USER_STORAGE_KEY)
        window.localStorage.removeItem(ACCESS_TOKEN_KEY)
        window.localStorage.removeItem(REFRESH_TOKEN_KEY)
      }
    }
  }
})

export const { setUser, setToken, setRefreshToken, setAuthLoading, setAuthError, logout } = authSlice.actions
export default authSlice.reducer
