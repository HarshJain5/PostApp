// Thin client for the PostApp Express API.

// Backend ka base URL. Dev me khaali rehta hai (vite proxy use hota hai).
// Live me VITE_API_URL env me backend ka URL do, jaise https://xyz.onrender.com
const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

async function parseBody(res) {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return { message: text }
  }
}

export async function api(path, { method = 'GET', body, token, form } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  const init = { method, headers }
  if (form) {
    init.body = form // browser sets the multipart boundary itself
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }
  let res
  try {
    res = await fetch(`${API_BASE}${path}`, init)
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is the backend running on port 8000?')
  }
  const data = await parseBody(res)
  if (!res.ok) {
    const message = (data && data.message) || `Request failed (${res.status})`
    throw new ApiError(res.status, message)
  }
  return data
}

// The API stores multer disk paths, either relative ("public\171234..jpg",
// from older uploads) or absolute ("D:\..\Backend\public\171234..jpg").
// Normalize both to a same-origin URL served by the backend ("/public/..").
export function imageUrl(stored) {
  if (!stored) return null
  if (/^https?:\/\//i.test(stored) || stored.startsWith('data:')) return stored
  const clean = String(stored).replace(/\\/g, '/')
  const marker = '/public/'
  const idx = clean.toLowerCase().lastIndexOf(marker)
  const file = (idx >= 0 ? clean.slice(idx + marker.length) : clean.split('/').pop() || '').replace(
    /^\//,
    ''
  )
  if (!file) return null
  return `${API_BASE}/public/${file}`
}

export function timeAgo(iso) {
  if (!iso) return ''
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const seconds = Math.max(0, Math.floor((Date.now() - then) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return days === 1 ? 'yesterday' : `${days} days ago`
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

export function fullDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })
}
