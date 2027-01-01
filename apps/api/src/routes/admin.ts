// 管理後台：營運總覽、題本、題庫、訂單與退款、兌換代碼批次、會員、問題回饋、操作紀錄
// 所有清單都支援搜尋、篩選、分頁；所有寫入都只影響目前的示範沙盒，並寫一筆操作紀錄
import { randomBytes } from 'node:crypto'
import { Router, type Request } from 'express'
import {
  batchCreateSchema, bookUpdateSchema, memberStatusSchema, PARTS, questionUpdateSchema, refundSchema, replySchema,
} from '@ewb/shared'
import { exec, json, pool, q, tx, type Row } from '../db/pool'
import { badRequest, conflict, HttpError, notFound } from '../lib/errors'
import { requireRole } from '../middleware/auth'
import { body } from '../middleware/validate'
import { B, Q } from '../services/overrides'

export const adminRouter = Router()
adminRouter.use(requireRole('admin'))

const iso = (v: unknown) => (v ? new Date(String(v).replace(' ', 'T') + 'Z').toISOString() : null)
const sbx = (req: Request) => req.sandbox!.id
const str = (v: unknown, max = 40) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const PER = 12
/** 分頁參數 */
const pg = (req: Request, per = PER) => {
  const page = Math.max(1, Math.min(9999, Number(req.query.page) || 1))
  return { page, per, offset: (page - 1) * per }
}
const out = <T>(rows: T[], total: number, page: number, per: number) => ({ data: rows, total, page: Math.min(page, Math.max(1, Math.ceil(total / per))), pages: Math.max(1, Math.ceil(total / per)), per })
/** 期間篩選 */
// 台灣全年固定 +8 小時；日、月的起點都用台灣時間算
const TW = 8 * 3600e3
const RANGE: Record<string, () => Date> = {
  '7d': () => new Date(Date.now() - 7 * 86400e3),
  '30d': () => new Date(Date.now() - 30 * 86400e3),
  '90d': () => new Date(Date.now() - 90 * 86400e3),
  month: () => { const d = new Date(Date.now() + TW); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) - TW) },
}
const like = (s: string) => '%' + s.replace(/[\\%_]/g, (c) => '\\' + c) + '%'

export async function log(req: Request, action: string, target: string, detail: string) {
  await exec(pool, 'INSERT INTO admin_logs (sandbox_id, user_id, action, target, detail) VALUES (?, ?, ?, ?, ?)', [sbx(req), req.user!.id, action, target.slice(0, 40), detail.slice(0, 200)])
}
const membersOf = (req: Request) => `(SELECT * FROM users WHERE sandbox_id = ${pool.escape(sbx(req))} AND role = 'member')`

/* ================================================================ 營運總覽 */
adminRouter.get('/overview', async (req, res) => {
  const S = sbx(req)
  // 用「近 30 天」和「再往前 30 天」比，月初也看得出趨勢（用當月算的話，1 號一定是 0）
  const since30 = RANGE['30d']()
  const prev30 = new Date(since30.getTime() - 30 * 86400e3)
  const [k] = await q(pool, `
    SELECT
      (SELECT COALESCE(SUM(o.total), 0) FROM orders o JOIN users u ON u.id = o.user_id WHERE u.sandbox_id = ? AND o.status = 'paid' AND o.created_at >= ?) AS rev,
      (SELECT COALESCE(SUM(o.total), 0) FROM orders o JOIN users u ON u.id = o.user_id WHERE u.sandbox_id = ? AND o.status = 'paid' AND o.created_at >= ? AND o.created_at < ?) AS revLast,
      (SELECT COUNT(*) FROM orders o JOIN users u ON u.id = o.user_id WHERE u.sandbox_id = ? AND o.status = 'paid' AND o.created_at >= ?) AS orders,
      (SELECT COUNT(*) FROM users WHERE sandbox_id = ? AND role = 'member' AND created_at >= ?) AS newMembers,
      (SELECT COUNT(*) FROM users WHERE sandbox_id = ? AND role = 'member') AS members,
      (SELECT COUNT(*) FROM codes WHERE sandbox_id = ? AND used_by IS NOT NULL) AS codesUsed,
      (SELECT COUNT(*) FROM codes WHERE sandbox_id = ? AND voided = 0) AS codesAll,
      (SELECT COUNT(*) FROM feedback f JOIN users u ON u.id = f.user_id WHERE u.sandbox_id = ? AND f.reply IS NULL) AS pendingFb,
      (SELECT COUNT(*) FROM orders o JOIN users u ON u.id = o.user_id WHERE u.sandbox_id = ? AND o.status = 'failed' AND o.created_at >= ?) AS failed7`,
  [S, since30, S, prev30, since30, S, since30, S, since30, S, S, S, S, S, RANGE['7d']()])
  const today = new Date(Date.now() + TW).toISOString().slice(0, 10)
  const since = new Date(Date.parse(today) - TW - 13 * 86400e3)
  const days = await q(pool, `SELECT DATE(DATE_ADD(o.created_at, INTERVAL 8 HOUR)) AS d, SUM(o.total) AS t, COUNT(*) AS n FROM orders o JOIN users u ON u.id = o.user_id
    WHERE u.sandbox_id = ? AND o.status = 'paid' AND o.created_at >= ? GROUP BY DATE(DATE_ADD(o.created_at, INTERVAL 8 HOUR))`, [S, since])
  const revenue14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(since.getTime() + TW + i * 86400e3).toISOString().slice(0, 10)
    const r = days.find((x) => String(x.d).slice(0, 10) === d)
    return { date: d, total: Number(r?.t ?? 0), orders: Number(r?.n ?? 0) }
  })
  const top = await q(pool, `SELECT b.id, b.name, b.kind, COUNT(*) AS sold, SUM(i.price) AS revenue FROM order_items i JOIN orders o ON o.id = i.order_id JOIN users u ON u.id = o.user_id
    JOIN ${B(S)} b ON b.id = i.book_id WHERE u.sandbox_id = ? AND o.status = 'paid' AND o.created_at >= ? GROUP BY b.id, b.name, b.kind ORDER BY revenue DESC`, [S, RANGE['90d']()])
  const recent = await q(pool, `SELECT o.order_no, o.status, o.total, o.created_at, u.name FROM orders o JOIN users u ON u.id = o.user_id WHERE u.sandbox_id = ? ORDER BY o.created_at DESC LIMIT 5`, [S])
  const fb = await q(pool, `SELECT f.id, f.category, f.content, f.created_at, u.name FROM feedback f JOIN users u ON u.id = f.user_id WHERE u.sandbox_id = ? AND f.reply IS NULL ORDER BY f.created_at LIMIT 4`, [S])
  const exp = await q(pool, `SELECT cb.id, cb.name, cb.expires_at, cb.qty, (SELECT COUNT(*) FROM codes c WHERE c.batch_id = cb.id AND c.used_by IS NULL AND c.voided = 0) AS left_
    FROM code_batches cb WHERE cb.sandbox_id = ? AND cb.expires_at IS NOT NULL AND cb.expires_at BETWEEN ? AND ? ORDER BY cb.expires_at`, [S, new Date(), new Date(Date.now() + 45 * 86400e3)])
  res.json({
    kpi: {
      revenue: Number(k.rev), revenueLast: Number(k.revLast), orders: Number(k.orders), newMembers: Number(k.newMembers), members: Number(k.members),
      redeemRate: Number(k.codesAll) ? Math.round((Number(k.codesUsed) / Number(k.codesAll)) * 100) : 0, codesUsed: Number(k.codesUsed), codesAll: Number(k.codesAll),
      pendingFeedback: Number(k.pendingFb), failed7: Number(k.failed7),
    },
    revenue14,
    top: top.map((r) => ({ id: r.id, name: r.name, kind: r.kind, sold: Number(r.sold), revenue: Number(r.revenue) })),
    recentOrders: recent.map((r) => ({ orderNo: r.order_no, status: r.status, total: r.total, createdAt: iso(r.created_at), member: r.name })),
    pendingFeedback: fb.map((r) => ({ id: r.id, category: r.category, content: r.content, createdAt: iso(r.created_at), member: r.name })),
    expiring: exp.map((r) => ({ id: r.id, name: r.name, expiresAt: iso(r.expires_at), qty: r.qty, left: Number(r.left_) })),
  })
})

/* ================================================================ 題本 */
const bookStats = (S: string) => `
  SELECT b.*,
    (SELECT COUNT(*) FROM owned w JOIN users u ON u.id = w.user_id WHERE u.sandbox_id = ${pool.escape(S)} AND w.book_id = b.id) AS owners,
    (SELECT COUNT(*) FROM order_items i JOIN orders o ON o.id = i.order_id JOIN users u ON u.id = o.user_id WHERE u.sandbox_id = ${pool.escape(S)} AND o.status = 'paid' AND i.book_id = b.id) AS sold,
    (SELECT COALESCE(SUM(i.price), 0) FROM order_items i JOIN orders o ON o.id = i.order_id JOIN users u ON u.id = o.user_id WHERE u.sandbox_id = ${pool.escape(S)} AND o.status = 'paid' AND i.book_id = b.id) AS revenue,
    (SELECT COUNT(*) FROM attempts a JOIN users u ON u.id = a.user_id WHERE u.sandbox_id = ${pool.escape(S)} AND a.book_id = b.id) AS attempts,
    (SELECT ROUND(AVG(a.score)) FROM attempts a JOIN users u ON u.id = a.user_id WHERE u.sandbox_id = ${pool.escape(S)} AND a.book_id = b.id AND a.status = 'submitted' AND a.mode = 'exam') AS avgScore,
    (SELECT ROUND(AVG(a.correct / a.total) * 100) FROM attempts a JOIN users u ON u.id = a.user_id WHERE u.sandbox_id = ${pool.escape(S)} AND a.book_id = b.id AND a.status = 'submitted') AS avgRate
  FROM ${B(S)} b`
const toAdminBook = (r: Row) => ({
  id: r.id, name: r.name, kind: r.kind, qcount: r.qcount, minutes: r.minutes, price: r.price, onSale: !!Number(r.on_sale), intro: r.intro,
  parts: json(r.parts, []), skin: json(r.skin, []), editedAt: iso(r.edited_at),
  owners: Number(r.owners ?? 0), sold: Number(r.sold ?? 0), revenue: Number(r.revenue ?? 0), attempts: Number(r.attempts ?? 0),
  avgScore: r.avgScore == null ? null : Number(r.avgScore), avgRate: r.avgRate == null ? null : Number(r.avgRate),
})
adminRouter.get('/books', async (req, res) => {
  const kw = str(req.query.q), kind = str(req.query.kind), sale = str(req.query.sale)
  const where: string[] = []; const p: unknown[] = []
  if (kw) { where.push('(x.name LIKE ? OR x.id = ?)'); p.push(like(kw), kw) }
  if (kind === '模擬測驗' || kind === '練習題本') { where.push('x.kind = ?'); p.push(kind) }
  if (sale === 'on') where.push('x.on_sale = 1')
  if (sale === 'off') where.push('x.on_sale = 0')
  const rows = await q(pool, `SELECT * FROM (${bookStats(sbx(req))}) x ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY x.sort`, p)
  const [all] = await q(pool, `SELECT COUNT(*) AS n, SUM(on_sale) AS onSale FROM ${B(sbx(req))} b`)
  res.json({ data: rows.map(toAdminBook), total: rows.length, page: 1, pages: 1, per: 50, counts: { all: Number(all.n), on: Number(all.onSale), off: Number(all.n) - Number(all.onSale) } })
})
adminRouter.get('/books/:id', async (req, res) => {
  const [r] = await q(pool, `SELECT * FROM (${bookStats(sbx(req))}) x WHERE x.id = ?`, [req.params.id])
  if (!r) throw notFound('找不到這本題本')
  const parts = await q(pool, `SELECT qq.part, COUNT(*) AS total, SUM(ans.choice = qq.answer) AS correct FROM attempts a JOIN users u ON u.id = a.user_id
    JOIN ${Q(sbx(req))} qq ON qq.book_id = a.book_id JOIN answers ans ON ans.attempt_id = a.id AND ans.no = qq.no
    WHERE u.sandbox_id = ? AND a.book_id = ? AND a.status = 'submitted' AND ans.choice IS NOT NULL GROUP BY qq.part ORDER BY qq.part`, [sbx(req), r.id])
  const [{ edited }] = await q(pool, 'SELECT COUNT(*) AS edited FROM question_overrides o JOIN questions x ON x.id = o.question_id WHERE o.sandbox_id = ? AND x.book_id = ?', [sbx(req), r.id])
  res.json({ book: toAdminBook(r), partRates: parts.map((p) => ({ part: p.part, name: PARTS.find((x) => x.id === p.part)?.name ?? '', rate: Math.round((Number(p.correct) / Number(p.total)) * 100), total: Number(p.total) })), editedQuestions: Number(edited) })
})
adminRouter.put('/books/:id', async (req, res) => {
  const d = body(req, bookUpdateSchema)
  const [r] = await q(pool, `SELECT * FROM ${B(sbx(req))} b WHERE b.id = ?`, [req.params.id])
  if (!r) throw notFound('找不到這本題本')
  await exec(pool, `INSERT INTO book_overrides (sandbox_id, book_id, name, price, on_sale, intro, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE name = VALUES(name), price = VALUES(price), on_sale = VALUES(on_sale), intro = VALUES(intro), updated_at = VALUES(updated_at)`,
  [sbx(req), r.id, d.name, d.price, d.onSale ? 1 : 0, d.intro, new Date()])
  const changes: string[] = []
  if (d.name !== r.name) changes.push(`名稱「${r.name}」→「${d.name}」`)
  if (d.price !== Number(r.price)) changes.push(`價格 NT$ ${r.price} → NT$ ${d.price}`)
  if (d.onSale !== !!Number(r.on_sale)) changes.push(d.onSale ? '重新上架' : '下架')
  if (d.intro !== r.intro) changes.push('介紹文字')
  if (changes.length) await log(req, d.onSale !== !!Number(r.on_sale) ? (d.onSale ? '上架題本' : '下架題本') : '修改題本', d.name, changes.join('；'))
  res.json({ ok: true, message: changes.length ? '已儲存：' + changes.join('、') : '沒有變更' })
})

/* ================================================================ 題庫 */
adminRouter.get('/questions', async (req, res) => {
  const S = sbx(req)
  const { page, per, offset } = pg(req, 15)
  const book = str(req.query.book, 8) || 'm3', part = Number(req.query.part) || 0, qtype = str(req.query.qtype, 16), kw = str(req.query.q), edited = str(req.query.edited)
  const where = ['qq.book_id = ?']; const p: unknown[] = [book]
  if (part) { where.push('qq.part = ?'); p.push(part) }
  if (qtype) { where.push('qq.qtype = ?'); p.push(qtype) }
  if (kw) { const n = Number(kw); if (n) { where.push('qq.no = ?'); p.push(n) } else { where.push('(qq.prompt LIKE ? OR CAST(qq.options AS CHAR) LIKE ? OR qq.explain_zh LIKE ?)'); p.push(like(kw), like(kw), like(kw)) } }
  if (edited === '1') where.push('qq.edited_at IS NOT NULL')
  const W = 'WHERE ' + where.join(' AND ')
  const [{ n }] = await q(pool, `SELECT COUNT(*) AS n FROM ${Q(S)} qq ${W}`, p)
  const rows = await q(pool, `SELECT qq.id, qq.no, qq.part, qq.qtype, qq.prompt, qq.options, qq.answer, qq.edited_at,
      (SELECT COUNT(*) FROM answers ans JOIN attempts a ON a.id = ans.attempt_id JOIN users u ON u.id = a.user_id WHERE u.sandbox_id = ? AND a.book_id = qq.book_id AND ans.no = qq.no AND ans.choice IS NOT NULL) AS answered,
      (SELECT SUM(ans.choice = qq.answer) FROM answers ans JOIN attempts a ON a.id = ans.attempt_id JOIN users u ON u.id = a.user_id WHERE u.sandbox_id = ? AND a.book_id = qq.book_id AND ans.no = qq.no AND ans.choice IS NOT NULL) AS correct,
      (SELECT COUNT(*) FROM feedback f JOIN users u ON u.id = f.user_id WHERE u.sandbox_id = ? AND f.book_id = qq.book_id AND f.qno = qq.no) AS feedback
    FROM ${Q(S)} qq ${W} ORDER BY qq.no LIMIT ? OFFSET ?`, [S, S, S, ...p, per, offset])
  const types = await q(pool, 'SELECT DISTINCT qtype FROM questions WHERE book_id = ? ORDER BY qtype', [book])
  const partsOf = await q(pool, 'SELECT DISTINCT part FROM questions WHERE book_id = ? ORDER BY part', [book])
  res.json({
    ...out(rows.map((r) => {
      const opts = json<string[]>(r.options, [])
      return { id: r.id, no: r.no, part: r.part, qtype: r.qtype, text: (r.prompt as string) || opts.join(' / '), answer: r.answer, edited: !!r.edited_at,
        answered: Number(r.answered), rate: Number(r.answered) ? Math.round((Number(r.correct) / Number(r.answered)) * 100) : null, feedback: Number(r.feedback) }
    }), Number(n), page, per),
    facets: { qtypes: types.map((t) => t.qtype), parts: partsOf.map((x) => ({ id: x.part, name: PARTS.find((pp) => pp.id === x.part)?.name ?? '' })) },
  })
})
adminRouter.get('/questions/:id', async (req, res) => {
  const S = sbx(req)
  const [r] = await q(pool, `SELECT qq.*, g.scene, g.directions, g.script, b.name AS bookName FROM ${Q(S)} qq JOIN qgroups g ON g.id = qq.group_id JOIN ${B(S)} b ON b.id = qq.book_id WHERE qq.id = ?`, [Number(req.params.id)])
  if (!r) throw notFound('找不到這一題')
  const dist = await q(pool, `SELECT ans.choice, COUNT(*) AS n FROM answers ans JOIN attempts a ON a.id = ans.attempt_id JOIN users u ON u.id = a.user_id
    WHERE u.sandbox_id = ? AND a.book_id = ? AND ans.no = ? AND ans.choice IS NOT NULL GROUP BY ans.choice`, [S, r.book_id, r.no])
  const fb = await q(pool, 'SELECT f.id, f.category, f.content, f.reply, f.created_at, u.name FROM feedback f JOIN users u ON u.id = f.user_id WHERE u.sandbox_id = ? AND f.book_id = ? AND f.qno = ? ORDER BY f.created_at DESC', [S, r.book_id, r.no])
  const [orig] = await q(pool, 'SELECT prompt, options, answer, explain_zh FROM questions WHERE id = ?', [r.id])
  const [nav] = await q(pool, 'SELECT (SELECT id FROM questions WHERE book_id = ? AND no = ? - 1) AS prev, (SELECT id FROM questions WHERE book_id = ? AND no = ? + 1) AS next', [r.book_id, r.no, r.book_id, r.no])
  const opts = json<string[]>(r.options, [])
  res.json({
    question: {
      id: r.id, bookId: r.book_id, bookName: r.bookName, no: r.no, part: r.part, partName: PARTS.find((x) => x.id === r.part)?.name ?? '', qtype: r.qtype,
      prompt: r.prompt, options: opts, answer: r.answer, explain: r.explain_zh, scene: r.scene, script: r.script, directions: r.directions, editedAt: iso(r.edited_at),
      promptEditable: orig.prompt != null, original: { prompt: orig.prompt, options: json<string[]>(orig.options, []), answer: orig.answer, explain: orig.explain_zh },
    },
    dist: opts.map((_, i) => Number(dist.find((d) => Number(d.choice) === i)?.n ?? 0)),
    feedback: fb.map((f) => ({ id: f.id, category: f.category, content: f.content, reply: f.reply, createdAt: iso(f.created_at), member: f.name })),
    prev: nav.prev ?? null, next: nav.next ?? null,
  })
})
adminRouter.put('/questions/:id', async (req, res) => {
  const d = body(req, questionUpdateSchema)
  const [orig] = await q(pool, 'SELECT q.id, q.no, q.prompt, q.options, b.name FROM questions q JOIN books b ON b.id = q.book_id WHERE q.id = ?', [Number(req.params.id)])
  if (!orig) throw notFound('找不到這一題')
  const n = json<string[]>(orig.options, []).length
  if (d.options.length !== n) throw badRequest(`這一題有 ${n} 個選項`)
  if (d.answer >= n) throw badRequest('正確答案超出選項範圍')
  await exec(pool, `INSERT INTO question_overrides (sandbox_id, question_id, prompt, options, answer, explain_zh, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE prompt = VALUES(prompt), options = VALUES(options), answer = VALUES(answer), explain_zh = VALUES(explain_zh), updated_at = VALUES(updated_at)`,
  [sbx(req), orig.id, orig.prompt == null ? null : d.prompt, JSON.stringify(d.options), d.answer, d.explain, new Date()])
  await log(req, '修改題目', `${orig.name} 第 ${orig.no} 題`, '題幹、選項、答案或解析')
  res.json({ ok: true, message: `已儲存第 ${orig.no} 題，考生作答與解答頁會立即使用新內容` })
})
adminRouter.delete('/questions/:id/override', async (req, res) => {
  const r = await exec(pool, 'DELETE FROM question_overrides WHERE sandbox_id = ? AND question_id = ?', [sbx(req), Number(req.params.id)])
  if (r.affectedRows) await log(req, '還原題目', `題目 #${req.params.id}`, '恢復成原始內容')
  res.json({ ok: true, message: '已恢復成原始內容' })
})

/* ================================================================ 訂單 */
adminRouter.get('/orders', async (req, res) => {
  const S = sbx(req)
  const { page, per, offset } = pg(req)
  const status = str(req.query.status, 10), kw = str(req.query.q), range = str(req.query.range, 6), method = str(req.query.method, 12), book = str(req.query.book, 8)
  const where = ['u.sandbox_id = ?']; const p: unknown[] = [S]
  if (kw) { where.push('(o.order_no LIKE ? OR u.name LIKE ? OR u.email LIKE ?)'); p.push(like(kw.toUpperCase()), like(kw), like(kw)) }
  if (RANGE[range]) { where.push('o.created_at >= ?'); p.push(RANGE[range]()) }
  if (method) { where.push('o.method = ?'); p.push(method) }
  if (book) { where.push('EXISTS (SELECT 1 FROM order_items i2 WHERE i2.order_id = o.id AND i2.book_id = ?)'); p.push(book) }
  const base = 'FROM orders o JOIN users u ON u.id = o.user_id WHERE ' + where.join(' AND ')
  const cnt = await q(pool, `SELECT o.status, COUNT(*) AS n ${base} GROUP BY o.status`, p)
  const counts: Record<string, number> = { '': 0, paid: 0, failed: 0, refunded: 0 }
  for (const c of cnt) { counts[c.status as string] = Number(c.n); counts[''] += Number(c.n) }
  const sw = status && ['paid', 'failed', 'refunded'].includes(status) ? ' AND o.status = ?' : ''
  const ps = sw ? [...p, status] : p
  const [{ n }] = await q(pool, `SELECT COUNT(*) AS n ${base}${sw}`, ps)
  const rows = await q(pool, `SELECT o.*, u.name, u.email, (SELECT GROUP_CONCAT(b.name ORDER BY b.sort SEPARATOR '、') FROM order_items i JOIN ${B(S)} b ON b.id = i.book_id WHERE i.order_id = o.id) AS items
    ${base}${sw} ORDER BY o.created_at DESC, o.id DESC LIMIT ? OFFSET ?`, [...ps, per, offset])
  const [sum] = await q(pool, `SELECT COALESCE(SUM(CASE WHEN o.status = 'paid' THEN o.total ELSE 0 END), 0) AS paid ${base}${sw}`, ps)
  res.json({
    ...out(rows.map((o) => ({ orderNo: o.order_no, status: o.status, method: o.method, total: o.total, createdAt: iso(o.created_at), member: o.name, email: o.email, items: o.items })), Number(n), page, per),
    counts, paidTotal: Number(sum.paid),
  })
})
adminRouter.get('/orders/:no', async (req, res) => {
  const S = sbx(req)
  const [o] = await q(pool, 'SELECT o.*, u.id AS uid, u.name, u.email, u.phone FROM orders o JOIN users u ON u.id = o.user_id WHERE u.sandbox_id = ? AND o.order_no = ?', [S, String(req.params.no)])
  if (!o) throw notFound('找不到這筆訂單')
  const items = await q(pool, `SELECT b.id, b.name, b.kind, i.price,
      (SELECT COUNT(*) FROM attempts a WHERE a.user_id = ? AND a.book_id = b.id) AS attempts
    FROM order_items i JOIN ${B(S)} b ON b.id = i.book_id WHERE i.order_id = ? ORDER BY b.sort`, [o.uid, o.id])
  res.json({
    order: {
      orderNo: o.order_no, status: o.status, method: o.method, invoice: o.invoice, subtotal: o.subtotal, discount: o.discount, total: o.total,
      createdAt: iso(o.created_at), refundedAt: iso(o.refunded_at), refundReason: o.refund_reason,
      member: { id: o.uid, name: o.name, email: o.email, phone: o.phone },
      items: items.map((i) => ({ id: i.id, name: i.name, kind: i.kind, price: i.price, attempts: Number(i.attempts) })),
    },
  })
})
adminRouter.post('/orders/:no/refund', async (req, res) => {
  const { reason } = body(req, refundSchema)
  const S = sbx(req)
  const no = String(req.params.no)
  const r = await tx(async (conn) => {
    const [o] = await q(conn, 'SELECT o.* FROM orders o JOIN users u ON u.id = o.user_id WHERE u.sandbox_id = ? AND o.order_no = ? FOR UPDATE', [S, no])
    if (!o) throw notFound('找不到這筆訂單')
    if (o.status !== 'paid') throw conflict('只有「已付款」的訂單可以退款')
    await exec(conn, "UPDATE orders SET status = 'refunded', refunded_at = ?, refund_reason = ? WHERE id = ?", [new Date(), reason, o.id])
    const del = await exec(conn, "DELETE FROM owned WHERE user_id = ? AND source = 'purchase' AND ref = ?", [o.user_id, no])
    return { total: o.total as number, revoked: del.affectedRows }
  })
  await log(req, '退款', no, `NT$ ${r.total}・${reason}`)
  res.json({ ok: true, message: `已退款 NT$ ${r.total}，並收回 ${r.revoked} 本題本的使用權` })
})

/* ================================================================ 兌換代碼 */
adminRouter.get('/channels', async (req, res) => {
  const rows = await q(pool, 'SELECT id, name, kind FROM channels WHERE sandbox_id = ? ORDER BY id', [sbx(req)])
  res.json({ channels: rows })
})
adminRouter.get('/batches', async (req, res) => {
  const S = sbx(req)
  const { page, per, offset } = pg(req)
  const kw = str(req.query.q), ch = Number(req.query.channel) || 0, book = str(req.query.book, 8), status = str(req.query.status, 8)
  const where = ['cb.sandbox_id = ?']; const p: unknown[] = [S]
  if (kw) { where.push('cb.name LIKE ?'); p.push(like(kw)) }
  if (ch) { where.push('cb.channel_id = ?'); p.push(ch) }
  if (book) { where.push('cb.book_id = ?'); p.push(book) }
  const now = new Date()
  if (status === 'active') { where.push('(cb.expires_at IS NULL OR cb.expires_at >= ?)'); p.push(now) }
  if (status === 'expired') { where.push('cb.expires_at < ?'); p.push(now) }
  const W = 'WHERE ' + where.join(' AND ')
  const [{ n }] = await q(pool, `SELECT COUNT(*) AS n FROM code_batches cb ${W}`, p)
  const rows = await q(pool, `SELECT cb.*, c.name AS channel, b.name AS book,
      (SELECT COUNT(*) FROM codes x WHERE x.batch_id = cb.id AND x.used_by IS NOT NULL) AS used,
      (SELECT COUNT(*) FROM codes x WHERE x.batch_id = cb.id AND x.voided = 1) AS voided
    FROM code_batches cb LEFT JOIN channels c ON c.id = cb.channel_id JOIN ${B(S)} b ON b.id = cb.book_id ${W} ORDER BY cb.created_at DESC LIMIT ? OFFSET ?`, [...p, per, offset])
  res.json(out(rows.map((r) => ({
    id: r.id, name: r.name, channel: r.channel, channelId: r.channel_id, book: r.book, bookId: r.book_id, qty: r.qty, used: Number(r.used), voided: Number(r.voided),
    createdAt: iso(r.created_at), expiresAt: iso(r.expires_at), expired: !!r.expires_at && new Date(iso(r.expires_at)!).getTime() < Date.now(),
  })), Number(n), page, per))
})
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const genCode = (prefix: string) => {
  const b = randomBytes(8)
  let s = ''
  for (let i = 0; i < 8; i++) s += CODE_CHARS[b[i] % CODE_CHARS.length]
  return `${prefix}-${s.slice(0, 4)}-${s.slice(4)}`
}
adminRouter.post('/batches', async (req, res) => {
  const d = body(req, batchCreateSchema)
  const S = sbx(req)
  const [ch] = await q(pool, 'SELECT id, name FROM channels WHERE sandbox_id = ? AND id = ?', [S, d.channelId])
  if (!ch) throw badRequest('請選擇通路', { channelId: '請選擇通路' })
  const [bk] = await q(pool, `SELECT id, name FROM ${B(S)} b WHERE b.id = ?`, [d.bookId])
  if (!bk) throw badRequest('請選擇題本', { bookId: '請選擇題本' })
  const [{ total }] = await q(pool, 'SELECT COUNT(*) AS total FROM codes WHERE sandbox_id = ?', [S])
  if (Number(total) + d.qty > 2000) throw new HttpError(429, '示範環境的代碼數量已達上限（2,000 組），請先重設示範資料', 'LIMIT')
  const prefix = (d.bookId === 'm3' ? 'MK3' : d.bookId === 'm4' ? 'MK4' : d.bookId.toUpperCase()) + 'X'
  const expires = d.days ? new Date(Date.now() + d.days * 86400e3) : null
  const id = await tx(async (conn) => {
    const r = await exec(conn, 'INSERT INTO code_batches (sandbox_id, channel_id, book_id, name, qty, expires_at, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)', [S, ch.id, bk.id, d.name, d.qty, expires, req.user!.id])
    const set = new Set<string>()
    while (set.size < d.qty) set.add(genCode(prefix.slice(0, 4)))
    await exec(conn, 'INSERT INTO codes (sandbox_id, code, book_id, issuer, batch_id, expires_at) VALUES ?', [[...set].map((c) => [S, c, bk.id, d.name, r.insertId, expires])])
    return r.insertId
  })
  await log(req, '產生代碼', d.name, `${d.qty} 組・${bk.name}・${ch.name}`)
  res.status(201).json({ id, message: `已產生 ${d.qty} 組代碼` })
})
const codeStatus = (c: Row) => (c.voided ? 'voided' : c.used_by ? 'used' : c.expires_at && new Date(iso(c.expires_at)!).getTime() < Date.now() ? 'expired' : 'unused')
adminRouter.get('/batches/:id', async (req, res) => {
  const S = sbx(req)
  const [b] = await q(pool, `SELECT cb.*, c.name AS channel, bk.name AS book, u.name AS creator FROM code_batches cb LEFT JOIN channels c ON c.id = cb.channel_id JOIN ${B(S)} bk ON bk.id = cb.book_id LEFT JOIN users u ON u.id = cb.created_by WHERE cb.sandbox_id = ? AND cb.id = ?`, [S, Number(req.params.id)])
  if (!b) throw notFound('找不到這個批次')
  const { page, per, offset } = pg(req, 15)
  const status = str(req.query.status, 8), kw = str(req.query.q, 20).toUpperCase()
  const where = ['x.batch_id = ?']; const p: unknown[] = [b.id]
  if (kw) { where.push('(x.code LIKE ? OR u.name LIKE ?)'); p.push(like(kw), like(kw)) }
  const now = new Date()
  if (status === 'used') where.push('x.used_by IS NOT NULL')
  if (status === 'voided') where.push('x.voided = 1')
  if (status === 'unused') { where.push('x.used_by IS NULL AND x.voided = 0 AND (x.expires_at IS NULL OR x.expires_at >= ?)'); p.push(now) }
  if (status === 'expired') { where.push('x.used_by IS NULL AND x.voided = 0 AND x.expires_at < ?'); p.push(now) }
  const W = 'FROM codes x LEFT JOIN users u ON u.id = x.used_by WHERE ' + where.join(' AND ')
  const [{ n }] = await q(pool, `SELECT COUNT(*) AS n ${W}`, p)
  const rows = await q(pool, `SELECT x.*, u.name AS student, u.email ${W} ORDER BY x.used_at IS NULL, x.used_at DESC, x.code LIMIT ? OFFSET ?`, [...p, per, offset])
  const [c] = await q(pool, `SELECT SUM(used_by IS NOT NULL) AS used, SUM(voided = 1) AS voided, SUM(used_by IS NULL AND voided = 0 AND (expires_at IS NULL OR expires_at >= ?)) AS unused,
    SUM(used_by IS NULL AND voided = 0 AND expires_at < ?) AS expired, COUNT(*) AS allc FROM codes WHERE batch_id = ?`, [now, now, b.id])
  res.json({
    batch: { id: b.id, name: b.name, channel: b.channel, book: b.book, qty: b.qty, createdAt: iso(b.created_at), expiresAt: iso(b.expires_at), creator: b.creator },
    counts: { '': Number(c.allc), used: Number(c.used ?? 0), unused: Number(c.unused ?? 0), expired: Number(c.expired ?? 0), voided: Number(c.voided ?? 0) },
    ...out(rows.map((x) => ({ code: x.code, status: codeStatus(x), student: x.student, email: x.email, usedAt: iso(x.used_at) })), Number(n), page, per),
  })
})
adminRouter.get('/batches/:id/export', async (req, res) => {
  const S = sbx(req)
  const [b] = await q(pool, 'SELECT * FROM code_batches WHERE sandbox_id = ? AND id = ?', [S, Number(req.params.id)])
  if (!b) throw notFound('找不到這個批次')
  const rows = await q(pool, 'SELECT x.code, x.used_at, x.voided, x.expires_at, x.used_by, u.name FROM codes x LEFT JOIN users u ON u.id = x.used_by WHERE x.batch_id = ? ORDER BY x.code', [b.id])
  const L = { used: '已兌換', unused: '未兌換', expired: '已過期', voided: '已作廢' } as Record<string, string>
  const csv = '﻿代碼,狀態,兌換學生,兌換時間\n' + rows.map((r) => [r.code, L[codeStatus(r)], r.name ?? '', r.used_at ? iso(r.used_at)!.slice(0, 16).replace('T', ' ') : ''].join(',')).join('\n')
  await log(req, '匯出代碼', b.name as string, `${rows.length} 組`)
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="codes-${b.id}.csv"`)
  res.send(csv)
})
adminRouter.post('/codes/:code/void', async (req, res) => {
  const code = str(req.params.code, 20).toUpperCase()
  const r = await exec(pool, 'UPDATE codes SET voided = 1 WHERE sandbox_id = ? AND code = ? AND used_by IS NULL AND voided = 0', [sbx(req), code])
  if (!r.affectedRows) throw conflict('只有未兌換的代碼可以作廢')
  await log(req, '作廢代碼', code, '1 組')
  res.json({ ok: true, message: `已作廢 ${code}` })
})

/* ================================================================ 會員 */
adminRouter.get('/members', async (req, res) => {
  const S = sbx(req)
  const { page, per, offset } = pg(req)
  const kw = str(req.query.q), status = str(req.query.status, 10), verified = str(req.query.verified, 2), source = str(req.query.source, 8), sort = str(req.query.sort, 8)
  const where: string[] = []; const p: unknown[] = []
  if (kw) { where.push('(m.name LIKE ? OR m.email LIKE ? OR m.phone LIKE ?)'); p.push(like(kw), like(kw), like(kw)) }
  if (verified === '1') where.push('m.verified = 1')
  if (verified === '0') where.push('m.verified = 0')
  if (source === 'purchase') where.push("EXISTS (SELECT 1 FROM owned w WHERE w.user_id = m.id AND w.source = 'purchase')")
  if (source === 'code') where.push("EXISTS (SELECT 1 FROM owned w WHERE w.user_id = m.id AND w.source = 'code')")
  if (source === 'none') where.push('NOT EXISTS (SELECT 1 FROM owned w WHERE w.user_id = m.id)')
  const base = `FROM ${membersOf(req)} m ${where.length ? 'WHERE ' + where.join(' AND ') : ''}`
  const cnt = await q(pool, `SELECT m.status, COUNT(*) AS n ${base} GROUP BY m.status`, p)
  const counts: Record<string, number> = { '': 0, active: 0, suspended: 0 }
  for (const c of cnt) { counts[c.status as string] = Number(c.n); counts[''] += Number(c.n) }
  const sw = status === 'active' || status === 'suspended' ? (where.length ? ' AND' : ' WHERE') + ' m.status = ?' : ''
  const ps = sw ? [...p, status] : p
  const [{ n }] = await q(pool, `SELECT COUNT(*) AS n ${base}${sw}`, ps)
  const order = sort === 'spent' ? 'spent DESC' : sort === 'active' ? 'm.last_login_at IS NULL, m.last_login_at DESC' : 'm.created_at DESC'
  const rows = await q(pool, `SELECT m.*, (SELECT COUNT(*) FROM owned w WHERE w.user_id = m.id) AS books,
      (SELECT COALESCE(SUM(o.total), 0) FROM orders o WHERE o.user_id = m.id AND o.status = 'paid') AS spent,
      (SELECT MAX(a.score) FROM attempts a WHERE a.user_id = m.id AND a.status = 'submitted' AND a.mode = 'exam') AS best
    ${base}${sw} ORDER BY ${order} LIMIT ? OFFSET ?`, [...ps, per, offset])
  void S
  res.json({
    ...out(rows.map((m) => ({ id: m.id, name: m.name, email: m.email, phone: m.phone, verified: !!m.verified, status: m.status, createdAt: iso(m.created_at), lastLoginAt: iso(m.last_login_at), books: Number(m.books), spent: Number(m.spent), best: m.best == null ? null : Number(m.best) })), Number(n), page, per),
    counts,
  })
})
adminRouter.get('/members/:id', async (req, res) => {
  const S = sbx(req)
  const [m] = await q(pool, `SELECT * FROM ${membersOf(req)} m WHERE m.id = ?`, [Number(req.params.id)])
  if (!m) throw notFound('找不到這位會員')
  const owned = await q(pool, `SELECT w.book_id, w.source, w.ref, w.created_at, b.name, b.kind FROM owned w JOIN ${B(S)} b ON b.id = w.book_id WHERE w.user_id = ? ORDER BY w.created_at DESC`, [m.id])
  const orders = await q(pool, `SELECT o.order_no, o.status, o.total, o.created_at FROM orders o WHERE o.user_id = ? ORDER BY o.created_at DESC LIMIT 10`, [m.id])
  const atts = await q(pool, `SELECT a.id, a.mode, a.status, a.score, a.correct, a.total, a.started_at, a.submitted_at, b.name FROM attempts a JOIN ${B(S)} b ON b.id = a.book_id WHERE a.user_id = ? ORDER BY a.started_at DESC LIMIT 10`, [m.id])
  const fb = await q(pool, 'SELECT id, category, content, reply, created_at FROM feedback WHERE user_id = ? ORDER BY created_at DESC LIMIT 5', [m.id])
  res.json({
    member: { id: m.id, name: m.name, email: m.email, phone: m.phone, verified: !!m.verified, status: m.status, createdAt: iso(m.created_at), lastLoginAt: iso(m.last_login_at), locked: !!m.locked_until && new Date(iso(m.locked_until)!).getTime() > Date.now() },
    owned: owned.map((o) => ({ bookId: o.book_id, name: o.name, kind: o.kind, source: o.source, ref: o.ref, createdAt: iso(o.created_at) })),
    orders: orders.map((o) => ({ orderNo: o.order_no, status: o.status, total: o.total, createdAt: iso(o.created_at) })),
    attempts: atts.map((a) => ({ id: a.id, book: a.name, mode: a.mode, status: a.status, score: a.score, correct: a.correct, total: a.total, at: iso(a.submitted_at ?? a.started_at) })),
    feedback: fb.map((f) => ({ id: f.id, category: f.category, content: f.content, replied: !!f.reply, createdAt: iso(f.created_at) })),
  })
})
adminRouter.patch('/members/:id/status', async (req, res) => {
  const d = body(req, memberStatusSchema)
  const [m] = await q(pool, `SELECT id, name, status FROM ${membersOf(req)} m WHERE m.id = ?`, [Number(req.params.id)])
  if (!m) throw notFound('找不到這位會員')
  if (m.status === d.status) return res.json({ ok: true, message: '狀態沒有變更' })
  // 停權同時讓所有已登入的裝置失效
  await exec(pool, 'UPDATE users SET status = ?, token_version = token_version + 1 WHERE id = ?', [d.status, m.id])
  await log(req, d.status === 'suspended' ? '停權' : '恢復帳號', m.name as string, d.reason || (d.status === 'suspended' ? '停權' : '恢復正常'))
  res.json({ ok: true, message: d.status === 'suspended' ? `已停權 ${m.name}，所有裝置會被登出` : `已恢復 ${m.name} 的帳號` })
})
adminRouter.post('/members/:id/reset', async (req, res) => {
  const [m] = await q(pool, `SELECT id, name, email FROM ${membersOf(req)} m WHERE m.id = ?`, [Number(req.params.id)])
  if (!m) throw notFound('找不到這位會員')
  const t = randomBytes(32).toString('base64url')
  await exec(pool, 'UPDATE users SET reset_token = ?, reset_expires = ?, failed_attempts = 0, locked_until = NULL WHERE id = ?', [t, new Date(Date.now() + 30 * 60e3), m.id])
  await log(req, '寄送重設信', m.name as string, m.email as string)
  res.json({ ok: true, message: `已寄出重設密碼信給 ${m.email}（示範環境不會真的寄信）` })
})

/* ================================================================ 問題回饋 */
adminRouter.get('/feedback', async (req, res) => {
  const S = sbx(req)
  const { page, per, offset } = pg(req)
  const status = str(req.query.status, 8), cat = str(req.query.category, 8), kw = str(req.query.q), book = str(req.query.book, 8)
  const where = ['u.sandbox_id = ?']; const p: unknown[] = [S]
  if (cat) { where.push('f.category = ?'); p.push(cat) }
  if (book) { where.push('f.book_id = ?'); p.push(book) }
  if (kw) { where.push('(f.content LIKE ? OR u.name LIKE ?)'); p.push(like(kw), like(kw)) }
  const base = 'FROM feedback f JOIN users u ON u.id = f.user_id WHERE ' + where.join(' AND ')
  const [c] = await q(pool, `SELECT COUNT(*) AS allc, SUM(f.reply IS NULL) AS pending ${base}`, p)
  const sw = status === 'pending' ? ' AND f.reply IS NULL' : status === 'replied' ? ' AND f.reply IS NOT NULL' : ''
  const [{ n }] = await q(pool, `SELECT COUNT(*) AS n ${base}${sw}`, p)
  const rows = await q(pool, `SELECT f.*, u.name, u.email, b.name AS book, r.name AS replier ${base.replace('WHERE', `LEFT JOIN ${B(S)} b ON b.id = f.book_id LEFT JOIN users r ON r.id = f.replied_by WHERE`)}${sw}
    ORDER BY f.reply IS NOT NULL, f.created_at ${status === 'replied' ? 'DESC' : 'ASC'} LIMIT ? OFFSET ?`, [...p, per, offset])
  res.json({
    ...out(rows.map((f) => ({ id: f.id, category: f.category, content: f.content, reply: f.reply, member: f.name, email: f.email, book: f.book, bookId: f.book_id, qno: f.qno, createdAt: iso(f.created_at), repliedAt: iso(f.replied_at), replier: f.replier })), Number(n), page, per),
    counts: { '': Number(c.allc), pending: Number(c.pending ?? 0), replied: Number(c.allc) - Number(c.pending ?? 0) },
  })
})
adminRouter.post('/feedback/:id/reply', async (req, res) => {
  const { reply } = body(req, replySchema)
  const [f] = await q(pool, 'SELECT f.id, f.category, u.name FROM feedback f JOIN users u ON u.id = f.user_id WHERE u.sandbox_id = ? AND f.id = ?', [sbx(req), Number(req.params.id)])
  if (!f) throw notFound('找不到這則回饋')
  await exec(pool, 'UPDATE feedback SET reply = ?, replied_at = ?, replied_by = ? WHERE id = ?', [reply, new Date(), req.user!.id, f.id])
  await log(req, '回覆回饋', f.name as string, f.category as string)
  res.json({ ok: true, message: `已回覆 ${f.name}，考生在「查看建議」會看到` })
})

/* ================================================================ 操作紀錄 */
adminRouter.get('/logs', async (req, res) => {
  const S = sbx(req)
  const { page, per, offset } = pg(req, 15)
  const action = str(req.query.action, 16), kw = str(req.query.q), range = str(req.query.range, 6)
  const where = ['l.sandbox_id = ?']; const p: unknown[] = [S]
  if (action) { where.push('l.action = ?'); p.push(action) }
  if (kw) { where.push('(l.target LIKE ? OR l.detail LIKE ?)'); p.push(like(kw), like(kw)) }
  if (RANGE[range]) { where.push('l.created_at >= ?'); p.push(RANGE[range]()) }
  const W = 'FROM admin_logs l LEFT JOIN users u ON u.id = l.user_id WHERE ' + where.join(' AND ')
  const [{ n }] = await q(pool, `SELECT COUNT(*) AS n ${W}`, p)
  const rows = await q(pool, `SELECT l.*, u.name, u.role ${W} ORDER BY l.created_at DESC, l.id DESC LIMIT ? OFFSET ?`, [...p, per, offset])
  const acts = await q(pool, 'SELECT DISTINCT action FROM admin_logs WHERE sandbox_id = ? ORDER BY action', [S])
  res.json({ ...out(rows.map((l) => ({ id: l.id, action: l.action, target: l.target, detail: l.detail, actor: l.name, role: l.role, createdAt: iso(l.created_at) })), Number(n), page, per), facets: { actions: acts.map((a) => a.action) } })
})
