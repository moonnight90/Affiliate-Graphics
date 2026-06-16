import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"

import { matchGraphics, saveGraphics } from "../../api/affiliateGraphics"
import ReviewTable from "./ReviewTable"

export default function BulkUploadModal({ onClose, onSaved }) {
  const [step, setStep] = useState(0)
  const [files, setFiles] = useState([])
  const [matches, setMatches] = useState([])
  const [matching, setMatching] = useState(false)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState([])
  const [error, setError] = useState("")

  const onDrop = useCallback((acceptedFiles) => {
    setFiles(acceptedFiles)
  }, [])

  const dropzone = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxSize: 5 * 1024 * 1024,
    multiple: true,
  })

  async function handleMatch() {
    setError("")
    setMatching(true)
    try {
      const rows = await matchGraphics(files)
      setMatches(rows)
      setStep(1)
    } catch {
      setError("Failed to match files")
    } finally {
      setMatching(false)
    }
  }

  function handleRowChange(index, field, value) {
    setMatches((current) =>
      current.map((row, rowIndex) => {
        if (rowIndex !== index) {
          return row
        }
        return { ...row, [field]: value }
      }),
    )
  }

  function handleRemoveRow(index) {
    setMatches((current) => current.filter((_, rowIndex) => rowIndex !== index))
  }

  async function handleSave() {
    setSaving(true)
    setError("")
    const rows = matches.filter((row) => row.status === "matched")
    const fileMap = Object.fromEntries(files.map((file) => [file.name, file]))
    try {
      const saved = await saveGraphics(rows, fileMap)
      setResult(saved)
      setStep(2)
      onSaved?.()
    } catch {
      setError("Save failed")
    } finally {
      setSaving(false)
    }
  }

  const matchedCount = matches.filter((row) => row.status === "matched").length
  const unmatchedCount = matches.filter((row) => row.status === "unmatched").length
  const totalSize = files.reduce((sum, file) => sum + file.size, 0)
  const totalSaved = result.reduce((sum, batch) => sum + batch.saved.length, 0)
  const totalErrors = result.reduce((sum, batch) => sum + batch.errors.length, 0)

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/55 p-4">
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,0.18)]">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="m-0 text-2xl text-slate-800">Bulk Upload Graphics</h2>
            <p className="mt-1 text-slate-500">
              Upload a batch, review matches, and save only the right files.
            </p>
          </div>
          <button
            className="cursor-pointer rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-stone-50"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {["Upload", "Review", "Done"].map((label, index) => (
            <div
              key={label}
              className={
                index === step
                  ? "rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white"
                  : "rounded-full bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-500"
              }
            >
              {index + 1}. {label}
            </div>
          ))}
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            {error}
          </div>
        ) : null}

        {step === 0 ? (
          <div>
            <div
              {...dropzone.getRootProps()}
              className={
                dropzone.isDragActive
                  ? "cursor-pointer rounded-[20px] border-2 border-dashed border-sky-600 bg-sky-50 px-6 py-11 text-center"
                  : "cursor-pointer rounded-[20px] border-2 border-dashed border-stone-300 bg-stone-50 px-6 py-11 text-center"
              }
            >
              <input {...dropzone.getInputProps()} />
              <div className="mx-auto mb-4 grid h-13 w-13 place-items-center rounded-full bg-white text-2xl text-sky-600 shadow-[0_10px_22px_rgba(14,116,144,0.12)]">
                ↑
              </div>
              <p className="m-0 text-xl font-bold text-slate-800">Drag and drop files here</p>
              <p className="mt-2 text-slate-500">or click to browse from your computer</p>
              <p className="m-0 text-sm text-slate-400">Images only, max 5 MB each</p>
            </div>

            {files.length > 0 ? (
              <>
                <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="grid gap-1 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-slate-500">
                    <strong className="text-2xl text-slate-800">{files.length}</strong>
                    <span>Files selected</span>
                  </div>
                  <div className="grid gap-1 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-slate-500">
                    <strong className="text-2xl text-slate-800">{formatSize(totalSize)}</strong>
                    <span>Total size</span>
                  </div>
                </div>

                <div className="mt-3 overflow-hidden rounded-2xl border border-stone-200">
                  {files.map((file) => (
                    <div key={file.name} className="border-b border-stone-100 bg-white px-4 py-3 last:border-b-0">
                      <div className="break-words font-semibold text-slate-800">{file.name}</div>
                      <div className="mt-1 text-sm text-slate-400">{formatSize(file.size)}</div>
                    </div>
                  ))}
                </div>
              </>
            ) : null}

            <div className="mt-5 flex flex-wrap justify-end gap-3">
              <button
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                className="cursor-pointer rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_18px_rgba(14,116,144,0.18)] transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-70"
                onClick={handleMatch}
                disabled={!files.length || matching}
              >
                {matching ? "Matching..." : "Match Affiliates"}
              </button>
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div>
            <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="grid gap-1 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-slate-500">
                <strong className="text-2xl text-slate-800">{matchedCount}</strong>
                <span>Ready to save</span>
              </div>
              <div className="grid gap-1 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-slate-500">
                <strong className="text-2xl text-slate-800">{unmatchedCount}</strong>
                <span>Need review</span>
              </div>
            </div>
            <ReviewTable rows={matches} onRowChange={handleRowChange} onRemoveRow={handleRemoveRow} />
            <div className="mt-5 flex flex-wrap justify-end gap-3">
              <button
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                onClick={() => setStep(0)}
              >
                Back
              </button>
              <button
                className="cursor-pointer rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_18px_rgba(14,116,144,0.18)] transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-70"
                onClick={handleSave}
                disabled={saving || matchedCount === 0}
              >
                {saving ? "Saving..." : "Save Graphics"}
              </button>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div>
            <h3 className="m-0 text-xl text-slate-800">Upload Complete</h3>
            <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="grid gap-1 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-slate-500">
                <strong className="text-2xl text-slate-800">{totalSaved}</strong>
                <span>Files saved</span>
              </div>
              <div className="grid gap-1 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-slate-500">
                <strong className="text-2xl text-slate-800">{totalErrors}</strong>
                <span>Errors</span>
              </div>
            </div>
            {result.map((batch, index) => (
              <div key={index} className="mb-3 rounded-2xl border border-stone-200 bg-stone-50 p-4">
                <p className="m-0 text-slate-700">{batch.saved.length} file(s) saved in this batch</p>
                {batch.errors.length ? (
                  <ul className="mb-0 mt-2 list-disc pl-5">
                    {batch.errors.map((item) => (
                      <li key={`${item.filename}-${item.error}`}>
                        {item.filename}: {item.error}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
            <button
              className="cursor-pointer rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_18px_rgba(14,116,144,0.18)] transition hover:bg-sky-700"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function formatSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
