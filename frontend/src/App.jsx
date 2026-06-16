import { useState } from "react"

import AdminGraphicsList from "./features/affiliateGraphics/AdminGraphicsList"
import AffiliateDashboard from "./features/affiliateGraphics/AffiliateDashboard"
import BulkUploadModal from "./features/affiliateGraphics/BulkUploadModal"
import { useAuth } from "./context/AuthContext"

export default function App() {
  const { user, login, logout, loading } = useAuth()
  const [form, setForm] = useState({ email: "", password: "" })
  const [showModal, setShowModal] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError("")
    setSubmitting(true)
    try {
      await login(form.email, form.password)
    } catch {
      setError("Login failed. Please check your email and password.")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#f8f6f1] to-[#eeece4] px-6 py-24 font-sans">
        <div className="mx-auto grid max-w-sm justify-items-center gap-3 rounded-[20px] bg-white p-6 shadow-[0_18px_40px_rgba(42,36,20,0.08)]">
          <div className="h-4 w-4 rounded-full bg-sky-600"></div>
          <p className="m-0 text-slate-500">Loading your workspace...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#f8f6f1] to-[#eeece4] px-6 py-10 font-sans">
        <div className="w-full max-w-[460px] rounded-[30px] bg-white p-8 shadow-[0_18px_40px_rgba(42,36,20,0.08)] sm:p-10">
          <div className="mb-6 text-center">
            <div className="inline-flex rounded-full bg-sky-50 px-3 py-2 text-sm font-semibold text-sky-700">
              Affiliate Graphics
            </div>
            <h2 className="m-0 mt-4 text-[32px] text-slate-800">Welcome back</h2>
            <p className="mt-2 text-slate-500">Sign in to manage or download graphics.</p>
          </div>
          <div className="flex flex-col justify-center">
            <form onSubmit={handleSubmit} className="grid gap-4">
              <label className="grid gap-2 text-sm font-semibold text-slate-700">
                <span>Email</span>
                <input
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-[15px] outline-none transition focus:border-sky-500 focus:bg-white"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-slate-700">
                <span>Password</span>
                <input
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-[15px] outline-none transition focus:border-sky-500 focus:bg-white"
                  placeholder="Enter your password"
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                />
              </label>
              {error ? <p className="m-0 text-red-700">{error}</p> : null}
              <button
                className="cursor-pointer rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_10px_18px_rgba(14,116,144,0.18)] transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-70"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Signing in..." : "Login"}
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f8f6f1] to-[#eeece4] px-6 py-6 font-sans">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex rounded-full border border-stone-200 bg-white px-3 py-2 text-[13px] font-semibold text-stone-500">
              {user.role === "admin" ? "Admin Workspace" : "Affiliate Workspace"}
            </div>
            <h1 className="mb-1 mt-3 text-4xl leading-none text-slate-800">Affiliate Graphics</h1>
            <p className="m-0 text-slate-500">Signed in as {user.full_name}</p>
          </div>
          <button
            className="cursor-pointer rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-stone-50"
            onClick={logout}
          >
            Logout
          </button>
        </div>

        {user.role === "admin" ? (
          <div className="rounded-3xl bg-white p-6 shadow-[0_18px_40px_rgba(42,36,20,0.08)]">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="m-0 text-2xl text-slate-800">Graphics Library</h2>
                <p className="mt-1 text-slate-500">
                  Review all uploaded graphics and add new batches when needed.
                </p>
              </div>
              <button
                className="cursor-pointer rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_18px_rgba(14,116,144,0.18)] transition hover:bg-sky-700"
                onClick={() => setShowModal(true)}
              >
                Bulk Upload
              </button>
            </div>
            <AdminGraphicsList refreshKey={refreshKey} />
          </div>
        ) : (
          <div className="rounded-3xl bg-white p-6 shadow-[0_18px_40px_rgba(42,36,20,0.08)]">
            <AffiliateDashboard />
          </div>
        )}

        {showModal ? (
          <BulkUploadModal
            onClose={() => setShowModal(false)}
            onSaved={() => setRefreshKey((value) => value + 1)}
          />
        ) : null}
      </div>
    </div>
  )
}
