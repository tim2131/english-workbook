// 前後端共用：常數、驗證規則、資料型別、計分
import { z } from 'zod'

/* ------------------------------------------------------------ 常數 */
/** 示範帳號：每位訪客的沙盒都有一組，登入頁直接帶入 */
export const DEMO = { email: 'member@example.com', password: 'Demo1234!' } as const
/** 三種身分的示範帳號（密碼相同）：考生、管理者、通路（補習班） */
export const ROLES = ['member', 'admin', 'partner'] as const
export type Role = (typeof ROLES)[number]
export const DEMO_ACCOUNTS = [
  { role: 'member', email: 'member@example.com', label: '考生', name: '蔡小明' },
  { role: 'admin', email: 'admin@example.com', label: '管理者', name: '林雅婷' },
  { role: 'partner', email: 'partner@example.com', label: '補習班', name: '陳主任' },
] as const

export const PARTS = [
  { id: 1, name: 'Part 1 · 照片描述', short: '照片描述', from: 1, to: 6 },
  { id: 2, name: 'Part 2 · 應答問題', short: '應答問題', from: 7, to: 31 },
  { id: 3, name: 'Part 3 · 簡短對話', short: '簡短對話', from: 32, to: 70 },
  { id: 4, name: 'Part 4 · 簡短獨白', short: '簡短獨白', from: 71, to: 100 },
  { id: 5, name: 'Part 5 · 句子填空', short: '句子填空', from: 1, to: 60 },
] as const

export const PAY_METHODS = ['信用卡', 'LINE Pay', '超商代碼繳費', 'ATM 轉帳'] as const
export const INVOICE_TYPES = ['會員載具', '捐贈發票', '統一編號'] as const
export const FEEDBACK_TYPES = ['題目有誤', '解析不清楚', '音檔問題', '系統問題', '其他建議'] as const
/** 一次買 2 本以上折抵 */
export const COMBO_DISCOUNT = 30
export const FONT_SIZES = ['小', '標準', '大'] as const

/** 換算總分：答對題數 → 10～990（滿分 990，與常見英檢量尺一致的顯示方式） */
export const toScaled = (correct: number, total: number) =>
  total ? Math.round((10 + (980 * correct) / total) / 5) * 5 : 0

/* ------------------------------------------------------------ 驗證規則 */
const email = z.string().trim().toLowerCase().email('電子信箱格式不正確').max(120)
const password = z
  .string()
  .min(8, '密碼至少 8 個字元')
  .max(64, '密碼最多 64 個字元')
  .regex(/[A-Za-z]/, '密碼需包含英文字母')
  .regex(/\d/, '密碼需包含數字')

export const loginSchema = z.object({ email, password: z.string().min(1, '請輸入密碼').max(64), remember: z.boolean().optional() })
export const registerSchema = z.object({
  email,
  password,
  name: z.string().trim().min(1, '請輸入姓名').max(20, '姓名最多 20 個字'),
  phone: z
    .string()
    .trim()
    .regex(/^09\d{2}-?\d{3}-?\d{3}$/, '手機格式例如 0912-345-678'),
  agree: z.literal(true, { error: '請先同意服務條款' }),
})
export const forgotSchema = z.object({ email })
export const resetSchema = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{20,64}$/), password })
export const verifySchema = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{20,64}$/) })
export const changePasswordSchema = z
  .object({ current: z.string().min(1, '請輸入目前密碼').max(64), next: password })
  .refine((v) => v.current !== v.next, { message: '新密碼不能和目前密碼相同', path: ['next'] })
export const profileSchema = z.object({
  name: z.string().trim().min(1, '請輸入姓名').max(20, '姓名最多 20 個字'),
  phone: z
    .string()
    .trim()
    .regex(/^09\d{2}-?\d{3}-?\d{3}$/, '手機格式例如 0912-345-678'),
})
export const prefsSchema = z.object({
  remindExpire: z.boolean(),
  remindDaily: z.boolean(),
  promo: z.boolean(),
  autoCheck: z.boolean(),
  fontSize: z.enum(FONT_SIZES),
})
export type Prefs = z.infer<typeof prefsSchema>
export const DEFAULT_PREFS: Prefs = { remindExpire: true, remindDaily: true, promo: false, autoCheck: true, fontSize: '標準' }

const bookId = z.string().regex(/^[a-z0-9]{2,8}$/, '題本代碼不正確')
export const cartAddSchema = z.object({ bookId })
export const cartSelectSchema = z.object({ bookIds: z.array(bookId).max(20) })
export const checkoutSchema = z.object({
  bookIds: z.array(bookId).min(1, '請至少選一本題本').max(20),
  method: z.enum(PAY_METHODS),
  invoice: z.enum(INVOICE_TYPES),
  /** 示範用：模擬付款失敗的畫面 */
  simulateFail: z.boolean().optional(),
})
export const redeemSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/, '代碼格式為 XXXX-XXXX-XXXX'),
})
export const startSchema = z.object({ bookId, mode: z.enum(['exam', 'practice']) })
export const answerSchema = z.object({
  no: z.number().int().min(1).max(200),
  choice: z.number().int().min(0).max(3).nullable().optional(),
  flagged: z.boolean().optional(),
  checked: z.boolean().optional(),
})
export const feedbackSchema = z.object({
  category: z.enum(FEEDBACK_TYPES),
  bookId: bookId.nullable().optional(),
  qno: z.number().int().min(1).max(200).nullable().optional(),
  content: z.string().trim().min(5, '請至少輸入 5 個字').max(500, '最多 500 字'),
})

/* ------------------------------------------------------------ 後台驗證規則 */
export const ORDER_STATUS = { paid: '已付款', failed: '付款失敗', refunded: '已退款' } as const
export const bookUpdateSchema = z.object({
  name: z.string().trim().min(2, '題本名稱至少 2 個字').max(40, '題本名稱最多 40 個字'),
  price: z.coerce.number().int('價格請輸入整數').min(0, '價格不能小於 0').max(9999, '價格最多 9,999'),
  onSale: z.boolean(),
  intro: z.string().trim().min(10, '介紹至少 10 個字').max(400, '介紹最多 400 個字'),
})
export const questionUpdateSchema = z.object({
  prompt: z.string().trim().max(400, '題幹最多 400 個字').nullable(),
  options: z.array(z.string().trim().min(1, '選項不能空白').max(160, '選項最多 160 個字')).min(3).max(4),
  answer: z.coerce.number().int().min(0).max(3),
  explain: z.string().trim().min(10, '解析至少 10 個字').max(600, '解析最多 600 個字'),
})
export const refundSchema = z.object({ reason: z.string().trim().min(2, '請填寫退款原因').max(100, '最多 100 個字') })
export const batchCreateSchema = z.object({
  name: z.string().trim().min(2, '請填寫批次名稱').max(30, '批次名稱最多 30 個字'),
  bookId: z.string().regex(/^[a-z0-9]{1,8}$/, '請選擇題本'),
  channelId: z.coerce.number().int().positive('請選擇通路'),
  qty: z.coerce.number().int('數量請輸入整數').min(1, '至少 1 組').max(200, '一次最多 200 組'),
  days: z.coerce.number().int().min(0).max(730),
})
export const replySchema = z.object({ reply: z.string().trim().min(5, '回覆至少 5 個字').max(500, '回覆最多 500 個字') })
export const memberStatusSchema = z.object({ status: z.enum(['active', 'suspended']), reason: z.string().trim().max(100).optional() })

/* ------------------------------------------------------------ 資料型別 */
export interface Me {
  email: string
  name: string
  phone: string
  verified: boolean
  createdAt: string
  prefs: Prefs
  role: Role
  /** 通路帳號所屬的補習班／學校 */
  channel?: string | null
}
export interface Book {
  id: string
  name: string
  kind: '模擬測驗' | '練習題本'
  qcount: number
  minutes: number
  price: number
  onSale: boolean
  intro: string
  points: string[]
  parts: { name: string; from: number; to: number; count: number }[]
  skin: [string, string, string]
  owned?: boolean
}
export interface Question {
  no: number
  part: number
  type: string
  groupId: number
  /** 聽力：題目文字只在作答後（解答）顯示；閱讀：直接顯示 */
  prompt: string | null
  options: string[]
  /** Part 1 圖片代碼、Part 3/4 對話所屬的組 */
  scene: string | null
  directions: string | null
  audio: string | null
}
export interface QuestionReview extends Question {
  answer: number
  explain: string
  script: string | null
  optionsZh: string[] | null
}
export interface AttemptState {
  id: number
  bookId: string
  mode: 'exam' | 'practice'
  status: 'in_progress' | 'submitted'
  startedAt: string
  deadlineAt: string | null
  remainingSec: number | null
  currentNo: number
  answers: Record<number, { choice: number | null; flagged: boolean; checked: boolean }>
}
export interface AttemptResult {
  id: number
  bookId: string
  bookName: string
  mode: 'exam' | 'practice'
  submittedAt: string
  correct: number
  total: number
  answered: number
  score: number | null
  durationSec: number
  parts: { part: number; name: string; correct: number; total: number }[]
  types: { type: string; part: number; correct: number; total: number }[]
  previousScore: number | null
}
