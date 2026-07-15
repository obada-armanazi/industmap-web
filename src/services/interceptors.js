import instance from './axios'

// قبل ما يبعت الـ request
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// لما يرجع الـ response
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // انتهت الجلسة، ارجع للـ login
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default instance