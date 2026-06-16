const graphicTypes = ["banner", "marketing_graphic", "other"]

export default function ReviewTable({ rows, onRowChange, onRemoveRow }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full table-fixed overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <colgroup>
          <col className="w-[26%]" />
          <col className="w-[17%]" />
          <col className="w-[20%]" />
          <col className="w-[12%]" />
          <col className="w-[20%]" />
          <col className="w-[13%]" />
          <col className="w-[12%]" />
        </colgroup>
        <thead>
          <tr>
            <th className="border-b border-stone-200 bg-stone-50 px-3 py-3.5 text-left text-[13px] uppercase tracking-[0.04em] text-slate-500">
              Filename
            </th>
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
              Status
            </th>
            <th className="border-b border-stone-200 bg-stone-50 px-3 py-3.5 text-left text-[13px] uppercase tracking-[0.04em] text-slate-500"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.filename} className={row.status === "unmatched" ? "bg-red-50/60" : ""}>
              <td className="border-b border-stone-100 px-4 py-4 align-middle">
                <div className="break-words font-semibold text-slate-800">{row.filename}</div>
                {row.error ? <div className="mt-1.5 text-sm text-red-700">{row.error}</div> : null}
              </td>
              <td className="border-b border-stone-100 px-4 py-4 align-middle text-slate-700">{row.affiliate_name || "-"}</td>
              <td className="border-b border-stone-100 px-4 py-4 align-middle text-slate-700">{row.affiliate_email || "-"}</td>
              <td className="border-b border-stone-100 px-4 py-4 align-middle text-slate-700">{row.coupon_code || "-"}</td>
              <td className="border-b border-stone-100 px-4 py-4 align-middle">
                <select
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-700 shadow-sm outline-none transition focus:border-sky-500"
                  value={row.graphic_type}
                  onChange={(event) => onRowChange(index, "graphic_type", event.target.value)}
                >
                  {graphicTypes.map((type) => (
                    <option key={type} value={type}>
                      {formatType(type)}
                    </option>
                  ))}
                </select>
              </td>
              <td className="border-b border-stone-100 px-4 py-4 align-middle">
                <span
                  className={
                    row.status === "matched"
                      ? "inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-[13px] font-bold text-emerald-700"
                      : "inline-flex rounded-full bg-red-50 px-2.5 py-1 text-[13px] font-bold text-red-700"
                  }
                >
                  {row.status === "matched" ? "Matched" : "Unmatched"}
                </span>
              </td>
              <td className="border-b border-stone-100 px-4 py-4 align-middle">
                <button
                  className="cursor-pointer rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                  onClick={() => onRemoveRow(index)}
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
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
