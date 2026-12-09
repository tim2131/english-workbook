// 後台共用：篩選條件存在網址（重新整理、上一頁都還在）、清單載入、狀態文字
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { get } from './api'

export interface Paged<T> { data: T[]; total: number; page: number; pages: number; per: number; counts?: Record<string, number>; facets?: Record<string, unknown> }

/** 篩選條件 ↔ 網址參數；改任何條件都回到第 1 頁 */
export function useQueryState<T extends Record<string, string>>(defaults: T) {
  const route = useRoute()
  const router = useRouter()
  // 離開這一頁的轉場期間網址已經換了，維持原本的條件，避免清單閃一下又重抓
  const name = route.name
  let last: T | null = null
  const v = computed(() => {
    if (route.name !== name && last) return last
    const o = { ...defaults } as Record<string, string>
    for (const k of Object.keys(defaults)) if (typeof route.query[k] === 'string') o[k] = route.query[k] as string
    return (last = o as T)
  })
  const set = (patch: Partial<T>) => {
    const next: Record<string, string> = { ...v.value, page: '', ...patch } as Record<string, string>
    const query: Record<string, string> = {}
    for (const [k, x] of Object.entries(next)) if (x !== '' && x != null && x !== (defaults as Record<string, string>)[k]) query[k] = x
    router.replace({ query })
  }
  const clear = (keep: (keyof T)[] = []) => {
    const query: Record<string, string> = {}
    for (const k of keep) if (route.query[k as string]) query[k as string] = route.query[k as string] as string
    router.replace({ query })
  }
  /** 有沒有套用篩選（不含頁碼與要保留的欄位） */
  const filtered = (ignore: (keyof T)[] = []) => Object.keys(defaults).some((k) => k !== 'page' && !ignore.includes(k as keyof T) && v.value[k] !== (defaults as Record<string, string>)[k])
  return { v, set, clear, filtered }
}

/** 依網址參數載入清單；條件改變自動重抓 */
export function useList<T, X extends object = object>(path: string | (() => string), q: () => Record<string, string>) {
  const d = ref<(Paged<T> & X) | null>(null) as import('vue').Ref<(Paged<T> & X) | null>
  const loading = ref(false)
  const error = ref('')
  let seq = 0
  async function load() {
    const n = ++seq
    loading.value = true
    error.value = ''
    const p = new URLSearchParams()
    for (const [k, x] of Object.entries(q())) if (x !== '' && x != null) p.set(k, x)
    const base = typeof path === 'function' ? path() : path
    try {
      const r = await get<Paged<T> & X>(base + (p.toString() ? (base.includes('?') ? '&' : '?') + p : ''))
      if (n === seq) d.value = r
    } catch (e) {
      if (n === seq) error.value = (e as Error).message
    } finally {
      if (n === seq) loading.value = false
    }
  }
  watch(() => JSON.stringify(q()) + (typeof path === 'function' ? path() : path), load, { immediate: true })
  return { d, loading, error, load }
}

export const ORDER_ST: Record<string, [string, string]> = { paid: ['已付款', 'd'], failed: ['付款失敗', 'w'], refunded: ['已退款', 'n'] }
export const CODE_ST: Record<string, [string, string]> = { unused: ['未兌換', 'i'], used: ['已兌換', 'd'], expired: ['已過期', 'n'], voided: ['已作廢', 'w'] }
export const RANGES = [['', '全部期間'], ['7d', '近 7 天'], ['30d', '近 30 天'], ['90d', '近 90 天'], ['month', '本月']] as const
export const ACTION_TONE = (a: string) => (/退款|停權|作廢|下架/.test(a) ? 'w' : /產生|上架|恢復|回覆/.test(a) ? 'd' : /修改|還原/.test(a) ? 'f' : 'n')
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
/** 依分數區間配色：700 以上藍、500～699 橘、500 以下紅 */
export const scoreTone = (s: number | null) => (s == null ? '' : s >= 700 ? 'good' : s >= 500 ? 'mid' : 'low')

/** 複製到剪貼簿（不支援時退回選取文字的做法） */
export async function copyText(t: string) {
  try {
    await navigator.clipboard.writeText(t)
    return true
  } catch {
    const el = document.createElement('textarea')
    el.value = t
    el.style.cssText = 'position:fixed;opacity:0'
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand('copy')
    el.remove()
    return ok
  }
}
/** 題本下拉選單（後台多個清單共用，只抓一次） */
let booksCache: Promise<{ id: string; name: string; kind: string }[]> | null = null
export const bookOptions = () => (booksCache ??= get<Paged<{ id: string; name: string; kind: string }>>('/admin/books').then((r) => r.data).catch(() => { booksCache = null; return [] }))
export const resetBookCache = () => (booksCache = null)
/** 相對時間：剛剛、3 小時前、2 天前，超過 7 天顯示日期 */
export function ago(iso: string | null) {
  if (!iso) return '—'
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return '剛剛'
  if (s < 3600) return `${Math.floor(s / 60)} 分鐘前`
  if (s < 86400) return `${Math.floor(s / 3600)} 小時前`
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} 天前`
  return new Date(iso).toLocaleDateString('zh-TW', { timeZone: 'Asia/Taipei', month: '2-digit', day: '2-digit' })
}
/** 答對率配色 */
export const rateTone = (r: number | null) => (r == null ? '' : r >= 75 ? 'ok' : r >= 55 ? 'warn' : 'bad')
