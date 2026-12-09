// API 呼叫：同網域 cookie、每個寫入請求帶 CSRF token；錯誤統一轉成 ApiError
export class ApiError extends Error {
  constructor(public status: number, message: string, public code = 'ERROR', public fields: Record<string, string> = {}, public details?: unknown) {
    super(message)
  }
}
let csrf = ''
export const setCsrf = (t: string) => (csrf = t)
let onUnauthorized: (() => void) | null = null
export const setUnauthorizedHandler = (fn: () => void) => (onUnauthorized = fn)

export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const method = opts.method ?? 'GET'
  let res: Response
  try {
    res = await fetch('/api' + path, {
      method,
      credentials: 'same-origin',
      headers: { ...(opts.body !== undefined ? { 'content-type': 'application/json' } : {}), ...(method !== 'GET' ? { 'x-csrf-token': csrf } : {}) },
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    })
  } catch {
    throw new ApiError(0, '網路連線不穩，請檢查網路後再試一次', 'NETWORK')
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) {
    const e = data?.error ?? {}
    const fields = e.details && typeof e.details === 'object' && !Array.isArray(e.details) ? (e.details as Record<string, string>) : {}
    const err = new ApiError(res.status, e.message ?? '系統發生錯誤，請稍後再試', e.code, fields, e.details)
    if (res.status === 401 && e.code === 'UNAUTHORIZED' && path !== '/auth/login' && onUnauthorized) onUnauthorized()
    throw err
  }
  return data as T
}
export const get = <T>(p: string) => api<T>(p)
export const post = <T>(p: string, body: unknown = {}) => api<T>(p, { method: 'POST', body })
export const put = <T>(p: string, body: unknown = {}) => api<T>(p, { method: 'PUT', body })
export const del = <T>(p: string) => api<T>(p, { method: 'DELETE' })
export const patch = <T>(p: string, body: unknown = {}) => api<T>(p, { method: 'PATCH', body })
