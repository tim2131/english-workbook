// 訪客沙盒：每位訪客第一次進站時建立一份示範資料（會員、已購題本、作答紀錄…），閒置超過期限自動清除
import { createHash, randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { DEFAULT_PREFS, DEMO, toScaled } from '@ewb/shared'
import type { PoolConnection } from 'mysql2/promise'
import { config } from '../config'
import { exec, pool, q, tx } from '../db/pool'
import { HttpError } from '../lib/errors'
import { logger } from '../lib/logger'
import { seedAdmin } from './seedAdmin'

export const BCRYPT_COST = config.isTest ? 4 : 12
let demoHash: Promise<string> | null = null
const getDemoHash = () => (demoHash ??= bcrypt.hash(DEMO.password, BCRYPT_COST))

const day = 86400e3
/** 固定亂數：同一題每個沙盒的示範作答都一樣 */
const rand = (n: number, salt: number) => {
  const x = Math.sin(n * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

// 題目答案是全站共用的唯讀內容，建立沙盒時重複用到，快取起來
const keyCache = new Map<string, Promise<{ no: number; answer: number }[]>>()
async function answersFor(conn: PoolConnection, bookId: string) {
  if (!keyCache.has(bookId)) keyCache.set(bookId, q<{ no: number; answer: number }>(conn, 'SELECT no, answer FROM questions WHERE book_id = ? ORDER BY no', [bookId]).catch((e) => { keyCache.delete(bookId); throw e }))
  return keyCache.get(bookId)!
}
/** 依答對率產生作答；回傳答對題數 */
async function fillAnswers(conn: PoolConnection, attemptId: number, bookId: string, opts: { upto: number; rate: number; salt: number; flags?: number[]; checked?: boolean; at: (no: number) => Date }) {
  const keys = await answersFor(conn, bookId)
  let correct = 0
  const rows: unknown[][] = []
  for (const k of keys) {
    const flagged = opts.flags?.includes(k.no) ? 1 : 0
    if (k.no > opts.upto) {
      if (flagged) rows.push([attemptId, k.no, null, 1, 0, opts.at(k.no)])
      continue
    }
    const ok = rand(k.no, opts.salt) < opts.rate
    const choice = ok ? k.answer : (k.answer + 1 + Math.floor(rand(k.no, opts.salt + 7) * 3)) % 4
    if (ok) correct++
    rows.push([attemptId, k.no, choice, flagged, opts.checked ? 1 : 0, opts.at(k.no)])
  }
  if (rows.length) await exec(conn, 'INSERT INTO answers (attempt_id, no, choice, flagged, checked, updated_at) VALUES ?', [rows])
  return { correct, total: keys.length }
}

export async function seedSandbox(conn: PoolConnection, sbx: string) {
  const now = Date.now()
  const u = await exec(conn, 'INSERT INTO users (sandbox_id, email, name, phone, password_hash, verified, prefs, created_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)', [
    sbx, DEMO.email, '蔡小明', '0900-000-000', await getDemoHash(), JSON.stringify(DEFAULT_PREFS), new Date(now - 120 * day),
  ])
  const uid = u.insertId
  // 已購：第 3 回（信用卡）；Part 3 練習題本（學校代碼）
  const orderNo = 'EW' + new Date(now - 31 * day).toISOString().slice(2, 10).replace(/-/g, '') + randomBytes(3).toString('hex').toUpperCase()
  const o = await exec(conn, "INSERT INTO orders (user_id, order_no, status, method, invoice, subtotal, discount, total, created_at) VALUES (?, ?, 'paid', '信用卡', '會員載具', 180, 0, 180, ?)", [uid, orderNo, new Date(now - 31 * day)])
  await exec(conn, 'INSERT INTO order_items (order_id, book_id, price) VALUES (?, ?, ?)', [o.insertId, 'm3', 180])
  await exec(conn, 'INSERT INTO owned (user_id, book_id, source, ref, created_at) VALUES ?', [[
    [uid, 'm3', 'purchase', orderNo, new Date(now - 31 * day)],
    [uid, 'p1', 'code', 'SCHL-2026-A1B2', new Date(now - 31 * day)],
  ]])
  // 購物車：第 4 回＋Part 5 文法
  await exec(conn, 'INSERT INTO cart_items (user_id, book_id, selected, added_at) VALUES ?', [[
    [uid, 'm4', 1, new Date(now - 2 * day)],
    [uid, 'p2', 1, new Date(now - 2 * day)],
  ]])
  // 作答紀錄：第 3 回第一次已交卷；第二次作答中（剩 42 分鐘）；Part 3 練習做完一輪
  const started1 = new Date(now - 15 * day)
  const a1 = await exec(conn, "INSERT INTO attempts (user_id, book_id, mode, status, started_at, deadline_at, current_no) VALUES (?, 'm3', 'exam', 'in_progress', ?, ?, 100)", [uid, started1, new Date(started1.getTime() + 75 * 60e3)])
  const r1 = await fillAnswers(conn, a1.insertId, 'm3', { upto: 100, rate: 0.64, salt: 1, at: (n) => new Date(started1.getTime() + n * 40e3) })
  await exec(conn, "UPDATE attempts SET status = 'submitted', submitted_at = ?, correct = ?, total = ?, score = ? WHERE id = ?", [new Date(started1.getTime() + 71 * 60e3), r1.correct, r1.total, toScaled(r1.correct, r1.total), a1.insertId])

  const started2 = new Date(now - (75 * 60 - (42 * 60 + 15)) * 1000)
  const a2 = await exec(conn, "INSERT INTO attempts (user_id, book_id, mode, status, started_at, deadline_at, current_no) VALUES (?, 'm3', 'exam', 'in_progress', ?, ?, 32)", [uid, started2, new Date(started2.getTime() + 75 * 60e3)])
  await fillAnswers(conn, a2.insertId, 'm3', { upto: 31, rate: 0.72, salt: 2, flags: [12, 27, 41, 58, 63], at: (n) => new Date(started2.getTime() + n * 60e3) })

  const started3 = new Date(now - 6 * day)
  const a3 = await exec(conn, "INSERT INTO attempts (user_id, book_id, mode, status, started_at, current_no) VALUES (?, 'p1', 'practice', 'in_progress', ?, 39)", [uid, started3])
  const r3 = await fillAnswers(conn, a3.insertId, 'p1', { upto: 999, rate: 0.7, salt: 3, checked: true, at: (n) => new Date(now - (6 - Math.floor((n - 1) / 8)) * day + n * 60e3) })
  await exec(conn, "UPDATE attempts SET status = 'submitted', submitted_at = ?, correct = ?, total = ? WHERE id = ?", [new Date(started3.getTime() + 38 * 60e3), r3.correct, r3.total, a3.insertId])

  await exec(conn, 'INSERT INTO feedback (user_id, category, book_id, qno, content, reply, created_at, replied_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
    uid, '解析不清楚', 'm3', 34, '第 34 題的解析可以再多說明 given 的用法嗎？', '感謝回饋！已在解析補充 given 當介系詞「考慮到…」的用法，重新整理頁面即可看到。',
    new Date(now - 10 * day), new Date(now - 9 * day),
  ])
  // 後台示範資料：管理者、補習班、其他考生、訂單、代碼批次、回饋、操作紀錄（兌換代碼 SCHL-2026-A1B2、DEMO-2026-7K4M 在這裡建立）
  await seedAdmin(conn, sbx, await getDemoHash(), uid, fillAnswers)
}

export interface Sandbox { id: string; lastSeenAt: Date }

export async function createSandbox(ip: string): Promise<Sandbox> {
  const [{ n }] = await q<{ n: number }>(pool, 'SELECT COUNT(*) AS n FROM sandboxes')
  if (Number(n) >= config.MAX_SANDBOXES) {
    await purgeExpired()
    const [{ n: m }] = await q<{ n: number }>(pool, 'SELECT COUNT(*) AS n FROM sandboxes')
    if (Number(m) >= config.MAX_SANDBOXES) throw new HttpError(503, '目前示範人數較多，請稍後再試', 'BUSY')
  }
  const id = randomBytes(16).toString('base64url')
  const ipHash = createHash('sha256').update(ip + config.JWT_SECRET).digest('hex').slice(0, 16)
  await tx(async (conn) => {
    await exec(conn, 'INSERT INTO sandboxes (id, ip_hash) VALUES (?, ?)', [id, ipHash])
    await seedSandbox(conn, id)
  })
  logger.info({ sbx: id.slice(0, 6) }, '建立訪客沙盒')
  return { id, lastSeenAt: new Date() }
}

export async function findSandbox(id: string): Promise<Sandbox | null> {
  // 舊版沙盒（加入管理者、補習班身分之前建立的）沒有後台示範資料，當成過期，重新建立一個
  const [r] = await q(pool, "SELECT s.id, s.last_seen_at, EXISTS (SELECT 1 FROM users u WHERE u.sandbox_id = s.id AND u.role = 'admin') AS v2 FROM sandboxes s WHERE s.id = ?", [id])
  if (!r || !Number(r.v2)) return null
  const last = new Date(String(r.last_seen_at).replace(' ', 'T') + 'Z')
  if (Date.now() - last.getTime() > config.SANDBOX_TTL_HOURS * 3600e3) return null
  return { id: r.id as string, lastSeenAt: last }
}

export const touchSandbox = (id: string) => exec(pool, 'UPDATE sandboxes SET last_seen_at = ? WHERE id = ?', [new Date(), id])

/** 重設示範資料：刪掉整個沙盒的資料重新寫入 */
export async function resetSandbox(id: string) {
  await tx(async (conn) => {
    await exec(conn, 'DELETE FROM users WHERE sandbox_id = ?', [id])
    for (const t of ['codes', 'code_batches', 'channels', 'book_overrides', 'question_overrides', 'admin_logs']) await exec(conn, `DELETE FROM ${t} WHERE sandbox_id = ?`, [id])
    await seedSandbox(conn, id)
  })
}

export async function purgeExpired() {
  const before = new Date(Date.now() - config.SANDBOX_TTL_HOURS * 3600e3)
  const res = await exec(pool, 'DELETE FROM sandboxes WHERE last_seen_at < ?', [before])
  if (res.affectedRows) logger.info({ count: res.affectedRows }, '已清除過期沙盒')
  return res.affectedRows
}

export const sandboxExpiresAt = (lastSeenAt: Date) => new Date(lastSeenAt.getTime() + config.SANDBOX_TTL_HOURS * 3600e3).toISOString()
