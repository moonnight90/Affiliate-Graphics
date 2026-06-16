import axios from "axios"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/",
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original?._retry) {
      original._retry = true
      try {
        const refresh = localStorage.getItem("refresh_token")
        const response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/auth/refresh/`,
          { refresh },
        )
        localStorage.setItem("access_token", response.data.access)
        original.headers.Authorization = `Bearer ${response.data.access}`
        return api(original)
      } catch {
        localStorage.clear()
        window.location.href = "/"
      }
    }
    return Promise.reject(error)
  },
)

export default api
