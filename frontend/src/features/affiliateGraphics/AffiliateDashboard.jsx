import { useEffect, useState } from "react"

import { downloadGraphics, fetchMyGraphics } from "../../api/affiliateGraphics"

export default function AffiliateDashboard() {
  const [graphics, setGraphics] = useState({
    banner: null,
    marketing_graphic: null,
  })
  const [loading, setLoading] = useState(true)
  const [downloadingId, setDownloadingId] = useState(null)

  useEffect(() => {
    fetchMyGraphics()
      .then((data) => setGraphics(data))
      .finally(() => setLoading(false))
  }, [])

  async function handleDownload(id, filename) {
    setDownloadingId(id)
    try {
      const items = await downloadGraphics([id])
      if (items.length) {
        const link = document.createElement("a")
        link.href = items[0].download_url
        link.download = filename
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } finally {
      setDownloadingId(null)
    }
  }

  if (loading) {
    return (
      <div className="rounded-[20px] border border-stone-200 bg-stone-50 p-7 text-center text-slate-500">
        Loading your graphics...
      </div>
    )
  }

  const availableCount = ["banner", "marketing_graphic"].filter((type) => graphics[type]).length

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="m-0 text-2xl text-slate-800">Your Graphics</h2>
          <p className="mt-1 text-slate-500">Download the latest files assigned to your account.</p>
        </div>
        <div className="rounded-full bg-stone-100 px-4 py-2.5 text-sm font-bold text-stone-500">
          {availableCount} of 2 available
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {["banner", "marketing_graphic"].map((type) => {
          const graphic = graphics[type]
          return (
            <div
              key={type}
              className="rounded-[20px] border border-stone-200 bg-white p-4 shadow-[0_12px_24px_rgba(42,36,20,0.05)]"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="m-0 text-xl text-slate-800">
                  {type === "banner" ? "Banner" : "Marketing Graphic"}
                </h3>
                <span
                  className={
                    graphic
                      ? "inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-[13px] font-bold text-emerald-700"
                      : "inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[13px] font-bold text-slate-500"
                  }
                >
                  {graphic ? "Ready" : "Waiting"}
                </span>
              </div>
              {graphic ? (
                <>
                  <img
                    src={graphic.url}
                    alt={graphic.filename}
                    className="mb-3 block aspect-video w-full rounded-[14px] bg-slate-100 object-cover"
                  />
                  <p className="m-0 break-words font-semibold text-slate-800">{graphic.filename}</p>
                  <p className="mb-4 mt-1.5 text-sm text-slate-400">
                    Added {new Date(graphic.created_at).toLocaleDateString()}
                  </p>
                  <button
                    className="cursor-pointer rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_18px_rgba(14,116,144,0.18)] transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-70"
                    onClick={() => handleDownload(graphic.id, graphic.filename)}
                    disabled={downloadingId === graphic.id}
                  >
                    {downloadingId === graphic.id ? "Preparing..." : "Download"}
                  </button>
                </>
              ) : (
                <div className="rounded-[14px] border border-dashed border-slate-200 bg-slate-50 px-4 py-6">
                  <p className="m-0 font-semibold text-slate-800">No file available yet</p>
                  <p className="mb-0 mt-2 text-slate-400">
                    Your admin has not assigned this graphic yet.
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
