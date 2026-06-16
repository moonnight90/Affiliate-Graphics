import { createContext, useContext, useEffect, useState } from "react"

import api from "../api/axios"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("access_token")
    if (!token) {
      setLoading(false)
      return
    }

    api
      .get("/auth/me/")
      .then((response) => setUser(response.data))
      .catch(() => localStorage.clear())
      .finally(() => setLoading(false))
  }, [])

  async function login(email, password) {
    const auth = await api.post("/auth/login/", { email, password })
    localStorage.setItem("access_token", auth.data.access)
    localStorage.setItem("refresh_token", auth.data.refresh)
    const me = await api.get("/auth/me/")
    setUser(me.data)
    return me.data
  }

  function logout() {
    localStorage.clear()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
