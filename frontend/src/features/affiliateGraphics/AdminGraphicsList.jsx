import { useEffect, useState } from "react"

import { deleteGraphic, listGraphics } from "../../api/affiliateGraphics"

export default function AdminGraphicsList({ refreshKey }) {
  const [graphics, setGraphics] = useState([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)
  const [confirmId, setConfirmId] = useState(null)

  useEffect(() => {
    setLoading(true)
    listGraphics()
      .then((data) => setGraphics(data))
      .finally(() => setLoading(false))
  }, [refreshKey])

  async function handleDelete(id) {
    setDeletingId(id)
    try {
      await deleteGraphic(id)
      setGraphics((current) => current.filter((item) => item.id !== id))
      setConfirmId(null)
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return (
      <div className="rounded-[20px] border border-stone-200 bg-stone-50 p-7 text-center text-slate-500">
        Loading graphics...
      </div>
    )
  }

  if (!graphics.length) {
    return (
      <div className="rounded-[20px] border border-stone-200 bg-stone-50 p-7 text-center text-slate-500">
        <h3 className="m-0 text-lg text-slate-800">No graphics uploaded yet</h3>
        <p className="mb-0 mt-2">Start with a bulk upload to build the library.</p>
      </div>
    )
  }

  const bannerCount = graphics.filter((item) => item.graphic_type === "banner").length
  const marketingCount = graphics.filter((item) => item.graphic_type === "marketing_graphic").length

  return (
    <div>
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="grid gap-1 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-slate-500">
          <strong className="text-2xl text-slate-800">{graphics.length}</strong>
          <span>Total graphics</span>
        </div>
        <div className="grid gap-1 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-slate-500">
          <strong className="text-2xl text-slate-800">{bannerCount}</strong>
          <span>Banners</span>
        </div>
        <div className="grid gap-1 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-slate-500">
          <strong className="text-2xl text-slate-800">{marketingCount}</strong>
          <span>Marketing graphics</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full rounded-2xl border border-stone-200 bg-white">
          <thead>
            <tr>
              <th className="border-b border-stone-200 bg-stone-50 px-3 py-3.5 text-left text-[13px] uppercase tracking-[0.04em] text-slate-500">
                Affiliate
              </th>
              <th className="border-b border-stone-200 bg-stone-50 px-3 py-3.5 text-left text-[13px] uppercase tracking-[0.04em] text-slate-500">
                Email
              </th>
              <th className="border-b border-stone-200 bg-stone-50 px-3 py-3.5 text-left text-[13px] uppercase tracking-[0.04em] text-slate-500">
                Coupon
              </th>
              <th className="border-b border-stone-200 bg-stone-50 px-3 py-3.5 text-left text-[13px] uppercase tracking-[0.04em] text-slate-500">
                Type
              </th>
              <th className="border-b border-stone-200 bg-stone-50 px-3 py-3.5 text-left text-[13px] uppercase tracking-[0.04em] text-slate-500">
                File
              </th>
              <th className="border-b border-stone-200 bg-stone-50 px-3 py-3.5 text-left text-[13px] uppercase tracking-[0.04em] text-slate-500">
                Uploaded
              </th>
              <th className="border-b border-stone-200 bg-stone-50 px-3 py-3.5 text-left text-[13px] uppercase tracking-[0.04em] text-slate-500">
                Preview
              </th>
              <th className="border-b border-stone-200 bg-stone-50 px-3 py-3.5 text-left text-[13px] uppercase tracking-[0.04em] text-slate-500"></th>
            </tr>
          </thead>
          <tbody>
            {graphics.map((graphic) => (
              <tr key={graphic.id}>
                <td className="border-b border-stone-100 px-3 py-3.5 align-top">
                  <div className="break-words font-semibold text-slate-800">{graphic.affiliate_name}</div>
                </td>
                <td className="border-b border-stone-100 px-3 py-3.5 align-top">{graphic.affiliate_email}</td>
                <td className="border-b border-stone-100 px-3 py-3.5 align-top">{graphic.coupon_code}</td>
                <td className="border-b border-stone-100 px-3 py-3.5 align-top">
                  <span className="inline-flex rounded-full bg-sky-50 px-3 py-1.5 text-[13px] font-bold text-sky-700">
                    {formatType(graphic.graphic_type)}
                  </span>
                </td>
                <td className="border-b border-stone-100 px-3 py-3.5 align-top">
                  <div className="break-words font-semibold text-slate-800">{graphic.original_filename}</div>
                </td>
                <td className="border-b border-stone-100 px-3 py-3.5 align-top">
                  {new Date(graphic.created_at).toLocaleDateString()}
                </td>
                <td className="border-b border-stone-100 px-3 py-3.5 align-top">
                  <a
                    className="font-semibold text-sky-700 no-underline hover:text-sky-800"
                    href={graphic.preview_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Preview
                  </a>
                </td>
                <td className="border-b border-stone-100 px-3 py-3.5 align-top">
                  <button
                    className="cursor-pointer rounded-xl bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-70"
                    onClick={() => setConfirmId((current) => current === graphic.id ? null : graphic.id)}
                    disabled={deletingId === graphic.id}
                  >
                    {deletingId === graphic.id ? "Deleting..." : "Delete"}
                  </button>
                  {confirmId === graphic.id ? (
                    <div className="mt-2 w-48 rounded-2xl border border-stone-200 bg-white p-3 shadow-[0_14px_30px_rgba(15,23,42,0.12)]">
                      <p className="m-0 text-sm text-slate-600">Delete this image?</p>
                      <div className="mt-3 flex gap-2">
                        <button
                          className="cursor-pointer flex-1 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-stone-50"
                          onClick={() => setConfirmId(null)}
                        >
                          Cancel
                        </button>
                        <button
                          className="cursor-pointer flex-1 rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-rose-700"
                          onClick={() => handleDelete(graphic.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function formatType(type) {
  if (type === "marketing_graphic") {
    return "Marketing Graphic"
  }
  if (type === "banner") {
    return "Banner"
  }
  return "Other"
}
