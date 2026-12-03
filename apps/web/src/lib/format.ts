export const money = (n: number) => `NT$ ${n.toLocaleString('en-US')}`
const tz = { timeZone: 'Asia/Taipei' } as const
export const md = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('zh-TW', { ...tz, month: '2-digit', day: '2-digit' }) : '—')
export const ymd = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('zh-TW', { ...tz, year: 'numeric', month: '2-digit', day: '2-digit' }) : '—')
export const ymdhm = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('zh-TW', { ...tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }) : '—'
export const clock = (sec: number) => {
  const s = Math.max(0, Math.floor(sec))
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((v) => String(v).padStart(2, '0')).join(':')
}
export const minutes = (sec: number) => `${Math.max(1, Math.round(sec / 60))} 分鐘`
export const LETTERS = ['A', 'B', 'C', 'D']
