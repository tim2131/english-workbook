// 示範資料（後台）：管理者、補習班帳號、40 位考生、訂單、代碼批次、回饋、操作紀錄
// 每個沙盒都會寫入同一套資料（固定亂數），讓管理後台和補習班端一進去就有東西可以篩選、分頁
import { randomBytes } from 'node:crypto'
import { DEFAULT_PREFS, toScaled } from '@ewb/shared'
import type { PoolConnection } from 'mysql2/promise'
import { exec, q } from '../db/pool'

const day = 86400e3
const rand = (n: number, salt: number) => {
  const x = Math.sin(n * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}
const pick = <T>(arr: readonly T[], n: number, salt: number) => arr[Math.floor(rand(n, salt) * arr.length)]

const SURNAMES = ['王', '李', '張', '劉', '陳', '楊', '黃', '吳', '趙', '周', '徐', '孫', '馬', '朱', '胡', '郭', '何', '林', '高', '羅']
const GIVEN = ['宇翔', '怡君', '冠廷', '雅婷', '承恩', '詩涵', '柏翰', '佳穎', '彥廷', '欣妤', '家豪', '品妍', '俊宏', '思妤', '子軒', '心怡', '冠宇', '筱涵', '建宏', '郁婷']
/** 隨機但固定的姓名清單 */
export const memberName = (i: number) => SURNAMES[(i * 7) % SURNAMES.length] + GIVEN[(i * 11 + Math.floor(i / 20) * 7 + 3) % GIVEN.length]

const codeOf = (prefix: string, i: number, salt: number) => {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let k = 0; k < 4; k++) s += A[Math.floor(rand(i * 17 + k, salt) * A.length)]
  let t = ''
  for (let k = 0; k < 4; k++) t += A[Math.floor(rand(i * 31 + k, salt + 5) * A.length)]
  return `${prefix}-${s}-${t}`
}
const orderNoAt = (d: Date) => 'EW' + d.toISOString().slice(2, 10).replace(/-/g, '') + randomBytes(3).toString('hex').toUpperCase()

type Fill = (conn: PoolConnection, attemptId: number, bookId: string, opts: { upto: number; rate: number; salt: number; checked?: boolean; at: (no: number) => Date }) => Promise<{ correct: number; total: number }>

export async function seedAdmin(conn: PoolConnection, sbx: string, hash: string, demoUserId: number, fill: Fill) {
  const now = Date.now()
  const at = (days: number, hours = 10) => new Date(now - days * day + (hours - 10) * 3600e3)
  const books = await q<{ id: string; price: number; name: string }>(conn, 'SELECT id, price, name FROM books ORDER BY sort')
  const price = Object.fromEntries(books.map((b) => [b.id, b.price]))

  // ---- 通路：補習班（有後台帳號）、合作高中、示範活動
  const ch1 = (await exec(conn, "INSERT INTO channels (sandbox_id, name, kind, contact, phone, created_at) VALUES (?, '示範補習班 信義分校', '補習班', '陳主任', '02-2700-0000', ?)", [sbx, at(200)])).insertId
  const ch2 = (await exec(conn, "INSERT INTO channels (sandbox_id, name, kind, contact, phone, created_at) VALUES (?, '合作高中 英文科', '學校', '黃老師', '02-2311-0000', ?)", [sbx, at(180)])).insertId
  const ch3 = (await exec(conn, "INSERT INTO channels (sandbox_id, name, kind, contact, phone, created_at) VALUES (?, '示範活動', '活動', '行銷部', '02-0000-0000', ?)", [sbx, at(60)])).insertId

  // ---- 後台帳號
  const admin = (await exec(conn, "INSERT INTO users (sandbox_id, email, name, phone, password_hash, verified, prefs, role, created_at, last_login_at) VALUES (?, 'admin@example.com', '林雅婷', '0911-000-111', ?, 1, ?, 'admin', ?, ?)", [sbx, hash, JSON.stringify(DEFAULT_PREFS), at(300), at(1, 9)])).insertId
  await exec(conn, "INSERT INTO users (sandbox_id, email, name, phone, password_hash, verified, prefs, role, channel_id, created_at, last_login_at) VALUES (?, 'partner@example.com', '陳主任', '0922-000-222', ?, 1, ?, 'partner', ?, ?, ?)", [sbx, hash, JSON.stringify(DEFAULT_PREFS), ch1, at(200), at(2, 14)])

  // ---- 40 位考生（第 0～19 位是信義分校的學生）
  // 一次寫入 40 筆，再依信箱對回 id（少 39 次往返，雲端資料庫建立沙盒比較快）
  const rows40 = Array.from({ length: 40 }, (_, i) => {
    const created = at(Math.floor(5 + rand(i, 1) * 170), 9 + (i % 9))
    const verified = i % 13 === 7 ? 0 : 1
    const status = i === 33 ? 'suspended' : 'active'
    return [sbx, `student${String(i + 1).padStart(2, '0')}@example.com`, memberName(i), `09${String(10 + i).padStart(2, '0')}-${String(100 + i * 7).slice(-3)}-${String(300 + i * 13).slice(-3)}`,
      hash, verified, JSON.stringify(DEFAULT_PREFS), 'member', status, created, verified ? at(1 + Math.floor(rand(i, 2) * 20), 20) : null]
  })
  await exec(conn, 'INSERT INTO users (sandbox_id, email, name, phone, password_hash, verified, prefs, role, status, created_at, last_login_at) VALUES ?', [rows40])
  const byEmail = new Map((await q<{ id: number; email: string }>(conn, "SELECT id, email FROM users WHERE sandbox_id = ? AND email LIKE 'student%@example.com'", [sbx])).map((r) => [r.email, r.id]))
  const ids = rows40.map((r) => byEmail.get(r[1] as string)!)

  // ---- 訂單：第 15～39 位有人買過（含 3 筆付款失敗、2 筆已退款）
  const methods = ['信用卡', 'LINE Pay', '超商代碼繳費', 'ATM 轉帳']
  let ord = 0
  for (let i = 15; i < 40; i++) {
    const n = rand(i, 3) < 0.35 ? 2 : 1
    for (let k = 0; k < n; k++) {
      ord++
      const d = at(Math.floor(1 + rand(ord, 4) * 88), 8 + (ord % 13))
      const two = rand(ord, 5) < 0.3
      const pool = two ? [pick(['m3', 'm4'], ord, 6), pick(['p1', 'p2'], ord, 7)] : [pick(['m3', 'm4', 'p1', 'p2'], ord, 8)]
      const items = [...new Set(pool)]
      const subtotal = items.reduce((s, b) => s + price[b], 0)
      const discount = items.length >= 2 ? 30 : 0
      const status = ord % 17 === 5 ? 'failed' : ord % 19 === 11 ? 'refunded' : 'paid'
      const no = orderNoAt(d)
      const o = await exec(conn, 'INSERT INTO orders (user_id, order_no, status, method, invoice, subtotal, discount, total, created_at, refunded_at, refund_reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
        ids[i], no, status, pick(methods, ord, 9), pick(['會員載具', '會員載具', '捐贈發票', '統一編號'], ord, 10), subtotal, discount, subtotal - discount, d,
        status === 'refunded' ? new Date(d.getTime() + 2 * day) : null, status === 'refunded' ? '重複購買，學生已有代碼' : null,
      ])
      await exec(conn, 'INSERT INTO order_items (order_id, book_id, price) VALUES ?', [items.map((b) => [o.insertId, b, price[b]])])
      if (status === 'paid') await exec(conn, 'INSERT IGNORE INTO owned (user_id, book_id, source, ref, created_at) VALUES ?', [items.map((b) => [ids[i], b, 'purchase', no, d])])
    }
  }

  // ---- 代碼批次
  const batches: { id: number; ch: number; book: string; name: string; qty: number; used: number; prefix: string; days: number; exp: number | null; users: number[] }[] = [
    { id: 0, ch: ch1, book: 'p1', name: '信義分校 Part 3 衝刺班', qty: 30, used: 18, prefix: 'XYPT', days: 70, exp: 120, users: ids.slice(0, 18) },
    { id: 0, ch: ch1, book: 'm3', name: '信義分校 模考週', qty: 20, used: 9, prefix: 'XYMK', days: 40, exp: 60, users: [0, 2, 3, 5, 7, 8, 11, 13, 19].map((x) => ids[x]) },
    { id: 0, ch: ch2, book: 'p1', name: '合作高中 Part 3 練習', qty: 40, used: 21, prefix: 'SCHL', days: 95, exp: 200, users: [demoUserId, ...ids.slice(20, 41).filter((_, k) => k < 21)] },
    { id: 0, ch: ch2, book: 'p2', name: '合作高中 高二文法', qty: 25, used: 6, prefix: 'SCGR', days: 30, exp: 150, users: ids.slice(26, 32) },
    { id: 0, ch: ch3, book: 'p2', name: '春季試用活動', qty: 12, used: 3, prefix: 'DEMO', days: 18, exp: 45, users: [ids[36], ids[37], ids[38]] },
  ]
  let bi = 0
  for (const b of batches) {
    bi++
    const created = at(b.days, 11)
    b.id = (await exec(conn, 'INSERT INTO code_batches (sandbox_id, channel_id, book_id, name, qty, expires_at, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
      sbx, b.ch, b.book, b.name, b.qty, b.exp ? new Date(created.getTime() + b.exp * day) : null, admin, created,
    ])).insertId
    const rows: unknown[][] = []
    for (let k = 0; k < b.qty; k++) {
      let code = codeOf(b.prefix, k, bi * 10)
      if (b.prefix === 'SCHL' && k === 0) code = 'SCHL-2026-A1B2'
      if (b.prefix === 'DEMO' && k === b.qty - 1) code = 'DEMO-2026-7K4M'
      const u = k < b.used ? b.users[k] : null
      const usedAt = u ? new Date(created.getTime() + (1 + Math.floor(rand(k, bi) * Math.min(b.days - 1, 30))) * day) : null
      rows.push([sbx, code, b.book, b.name, u, usedAt, b.id, b.exp ? new Date(created.getTime() + b.exp * day) : null, k === b.qty - 2 && b.prefix === 'SCGR' ? 1 : 0])
    }
    await exec(conn, 'INSERT INTO codes (sandbox_id, code, book_id, issuer, used_by, used_at, batch_id, expires_at, voided) VALUES ?', [rows])
    const owners = rows.filter((r) => r[4] && r[4] !== demoUserId).map((r) => [r[4], b.book, 'code', r[1], r[5]])
    if (owners.length) await exec(conn, 'INSERT IGNORE INTO owned (user_id, book_id, source, ref, created_at) VALUES ?', [owners])
  }

  // ---- 信義分校學生的作答（補習班端看得到成績與弱點）
  for (let i = 0; i < 20; i++) {
    const uid = ids[i]
    const ownP1 = i < 18
    if (ownP1) {
      const st = at(Math.floor(3 + rand(i, 11) * 40), 19)
      const a = await exec(conn, "INSERT INTO attempts (user_id, book_id, mode, status, started_at, current_no) VALUES (?, 'p1', 'practice', 'in_progress', ?, 39)", [uid, st])
      const r = await fill(conn, a.insertId, 'p1', { upto: i % 5 === 4 ? 24 : 999, rate: 0.45 + rand(i, 12) * 0.45, salt: 100 + i, checked: true, at: (n) => new Date(st.getTime() + n * 70e3) })
      if (i % 5 !== 4) await exec(conn, "UPDATE attempts SET status = 'submitted', submitted_at = ?, correct = ?, total = ? WHERE id = ?", [new Date(st.getTime() + 45 * 60e3), r.correct, r.total, a.insertId])
    }
    if ([0, 2, 3, 5, 7, 8, 11, 13, 19].includes(i)) {
      const tries = i % 3 === 0 ? 2 : 1
      for (let t = 0; t < tries; t++) {
        const st = at(Math.floor(2 + rand(i * 3 + t, 13) * 30) + (tries - 1 - t) * 14, 18)
        const a = await exec(conn, "INSERT INTO attempts (user_id, book_id, mode, status, started_at, deadline_at, current_no) VALUES (?, 'm3', 'exam', 'in_progress', ?, ?, 100)", [uid, st, new Date(st.getTime() + 75 * 60e3)])
        const r = await fill(conn, a.insertId, 'm3', { upto: 100, rate: 0.42 + rand(i, 14) * 0.4 + t * 0.06, salt: 200 + i * 2 + t, at: (n) => new Date(st.getTime() + n * 42e3) })
        await exec(conn, "UPDATE attempts SET status = 'submitted', submitted_at = ?, correct = ?, total = ?, score = ? WHERE id = ?", [new Date(st.getTime() + 72 * 60e3), r.correct, r.total, toScaled(r.correct, r.total), a.insertId])
      }
    }
  }

  // ---- 問題回饋（待回覆 6 筆、已回覆 8 筆）
  const FB: [number, string, string | null, number | null, string, string | null][] = [
    [3, '題目有誤', 'p1', 12, '第 12 題選項 B 和 C 好像一樣，請幫忙確認。', null],
    [8, '音檔問題', 'm3', 41, '第 41 題的錄音在手機上播放到一半就停了。', null],
    [21, '解析不清楚', 'p1', 27, '第 27 題為什麼不能選 A？解析沒有說明。', null],
    [17, '系統問題', null, null, '用平板作答時，題目導覽偶爾要點兩次才會關起來。', null],
    [27, '其他建議', null, null, '希望可以把錯題整理成一個清單一起複習。', null],
    [5, '題目有誤', 'm3', 66, 'Question 66 的圖表數字和題目對不起來。', null],
    [12, '解析不清楚', 'm3', 18, 'Part 2 第 18 題的解析可以附上中文翻譯嗎？', '已在解析補上完整中文翻譯，感謝建議！'],
    [30, '系統問題', null, null, '超商繳費後多久會開通？', '繳費後約 5～10 分鐘會自動開通，若超過 30 分鐘請來信客服。'],
    [1, '音檔問題', 'p1', 5, '第 5 題的男聲音量比較小。', '已重新調整這題的音量，重新整理頁面即可。'],
    [24, '其他建議', null, null, '可以增加深色模式嗎？', '已列入下一版的規劃，謝謝你的建議。'],
    [9, '題目有誤', 'p1', 33, '第 33 題的答案應該是 D？', '經確認原答案 B 正確，已在解析補充判斷依據。'],
    [35, '系統問題', null, null, '換手機後要重新登入嗎？', '同一個帳號登入就會同步進度，不需要重新購買。'],
    [14, '解析不清楚', 'm3', 52, '第 52 題的 imply 題型有沒有解題技巧？', '已在解析補上「先看選項、再聽關鍵字」的作法。'],
    [2, '其他建議', null, null, '希望模擬測驗可以暫停。', '模擬測驗比照正式考試不能暫停；練習模式可以隨時中斷。'],
  ]
  const fbRows = FB.map(([i, cat, book, qno, content, reply], k) => {
    const created = at(Math.floor(1 + rand(k + 1, 15) * 25), 9 + ((k + 1) % 10))
    return [ids[i], cat, book, qno, content, reply, created, reply ? new Date(created.getTime() + day) : null, reply ? admin : null]
  })
  await exec(conn, 'INSERT INTO feedback (user_id, category, book_id, qno, content, reply, created_at, replied_at, replied_by) VALUES ?', [fbRows])

  // ---- 操作紀錄
  const LOGS: [number, string, string, string][] = [
    [95, '產生代碼', '合作高中 Part 3 練習', '40 組・Part 3 強化練習題本'],
    [70, '產生代碼', '信義分校 Part 3 衝刺班', '30 組・Part 3 強化練習題本'],
    [64, '修改題本', '全真模擬測驗 第 4 回', '價格 NT$ 200 → NT$ 180'],
    [52, '回覆回饋', '王怡君', '音檔問題・Part 3 第 5 題'],
    [40, '產生代碼', '信義分校 模考週', '20 組・全真模擬測驗 第 3 回'],
    [33, '退款', '訂單（重複購買）', '重複購買，學生已有代碼'],
    [30, '產生代碼', '合作高中 高二文法', '25 組・Part 5 文法專練題本'],
    [26, '修改題目', 'Part 3 強化練習題本 第 33 題', '補充解析'],
    [21, '停權', memberName(33), '多次分享帳號'],
    [18, '產生代碼', '春季試用活動', '12 組・Part 5 文法專練題本'],
    [12, '作廢代碼', 'SCGR 批次', '1 組・學生轉班'],
    [9, '回覆回饋', memberName(14), '解析不清楚・第 52 題'],
    [6, '下架題本', 'Part 5 文法專練題本', '調整內容後重新上架'],
    [6, '上架題本', 'Part 5 文法專練題本', '內容調整完成'],
    [3, '回覆回饋', memberName(2), '其他建議'],
    [1, '登入', '林雅婷', '後台登入'],
  ]
  await exec(conn, 'INSERT INTO admin_logs (sandbox_id, user_id, action, target, detail, created_at) VALUES ?', [LOGS.map(([d, a, t, x], k) => [sbx, admin, a, t, x, at(d, 9 + (k % 8))])])
}
