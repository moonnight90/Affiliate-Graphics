import api from "./axios"

export async function matchGraphics(files) {
  const form = new FormData()
  files.forEach((file) => form.append("files", file))
  const response = await api.post("/affiliate-image/match/", form)
  return response.data
}

export async function saveGraphics(rows, fileMap) {
  const maxBytes = 4.5 * 1024 * 1024
  const batches = []
  let current = { items: [], files: [], size: 0 }

  for (const row of rows) {
    const file = fileMap[row.filename]
    if (!file) {
      continue
    }
    if (current.size + file.size > maxBytes && current.files.length > 0) {
      batches.push(current)
      current = { items: [], files: [], size: 0 }
    }
    current.items.push({
      affiliate_id: row.affiliate_id,
      graphic_type: row.graphic_type,
      original_filename: row.filename,
    })
    current.files.push(file)
    current.size += file.size
  }

  if (current.files.length > 0) {
    batches.push(current)
  }

  const results = []
  for (const batch of batches) {
    const form = new FormData()
    form.append("items", JSON.stringify(batch.items))
    batch.files.forEach((file) => form.append("files", file))
    const response = await api.post("/affiliate-image/", form)
    results.push(response.data)
  }
  return results
}

export async function listGraphics() {
  const response = await api.get("/affiliate-image/")
  return response.data
}

export async function deleteGraphic(id) {
  await api.delete(`/affiliate-image/${id}/`)
}

export async function fetchMyGraphics() {
  const response = await api.get("/affiliate-my-graphic/")
  return response.data
}

export async function downloadGraphics(ids) {
  const response = await api.get("/affiliate-my-graphic/download/", {
    params: { ids: ids.join(",") },
  })
  return response.data
}
