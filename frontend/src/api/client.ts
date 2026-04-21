import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
})

client.interceptors.response.use(
  res => res,
  async err => {
    const isAuthPage = ['/login', '/register', '/verify'].includes(window.location.pathname)
    if (err.response?.status === 401 && !isAuthPage) {
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default client
