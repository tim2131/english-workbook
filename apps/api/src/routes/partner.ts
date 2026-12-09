// 通路端（補習班、學校）：只看得到發給自己單位的代碼，以及用這些代碼開通題本的學生成績
import { Router, type Request } from 'express'
import { PARTS } from '@ewb/shared'
import { pool, q } from '../db/pool'
import { forbidden, notFound } from '../lib/errors'
import { requireRole } from '../middleware/auth'
import { B, Q } from '../services/overrides'
import { log } from './admin'

export const partnerRouter = Router()
partnerRouter.use(requireRole('partner'))

const iso = (v: unknown) => (v ? new Date(String(v).replace(' ', 'T') + 'Z').toISOString() : null)
const str = (v: unknown, max = 40) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const like = (s: string) => '%' + s.replace(/[\\%_]/g, (c) => '\\' + c) + '%'
const ch = (req: Request) => {
  if (!req.user!.channelId) throw forbidden('這個帳號沒有綁定通路')
  return req.user!.channelId
}
const pg = (req: Request, per = 12) => {
  const page = Math.max(1, Math.min(9999, Number(req.query.page) || 1))
  return { page, per, offset: (page - 1) * per }
}
const out = <T>(rows: T[], total: number, page: number, per: number) => ({ data: rows, total, page: Math.min(page, Math.max(1, Math.ceil(total / per))), pages: Math.max(1, Math.ceil(total / per)), per })
/** 這個通路的學生：用本單位代碼兌換過題本的考生 */
const STUDENTS = `SELECT DISTINCT x.used_by AS id FROM codes x JOIN code_batches cb ON cb.id = x.batch_id WHERE cb.channel_id = ? AND x.used_by IS NOT NULL`

partnerRouter.get('/overview', async (req, res) => {
  const C = ch(req), S = req.sandbox!.id
  const [c] = await q(pool, 'SELECT * FROM channels WHERE id = ? AND sandbox_id = ?', [C, S])
  const batches = await q(pool, `SELECT cb.id, cb.name, cb.qty, cb.expires_at, cb.created_at, b.name AS book,
      (SELECT COUNT(*) FROM codes x WHERE x.batch_id = cb.id AND x.used_by IS NOT NULL) AS used
    FROM code_batches cb JOIN ${B(S)} b ON b.id = cb.book_id WHERE cb.channel_id = ? ORDER BY cb.created_at DESC`, [C])
  const [k] = await q(pool, `SELECT COUNT(*) AS students,
      (SELECT ROUND(AVG(a.score)) FROM attempts a WHERE a.user_id IN (${STUDENTS}) AND a.mode = 'exam' AND a.status = 'submitted') AS avgScore,
      (SELECT COUNT(DISTINCT a.user_id) FROM attempts a JOIN answers ans ON ans.attempt_id = a.id WHERE a.user_id IN (${STUDENTS}) AND ans.updated_at >= ?) AS active7
    FROM (${STUDENTS}) s`, [C, C, new Date(Date.now() - 14 * 86400e3), C])
  const parts = await q(pool, `SELECT qq.part, COUNT(*) AS total, SUM(ans.choice = qq.answer) AS correct
    FROM attempts a JOIN ${Q(S)} qq ON qq.book_id = a.book_id JOIN answers ans ON ans.attempt_id = a.id AND ans.no = qq.no
    WHERE a.user_id IN (${STUDENTS}) AND a.status = 'submitted' AND ans.choice IS NOT NULL AND (a.mode = 'exam' OR ans.checked = 1) GROUP BY qq.part ORDER BY qq.part`, [C])
  const recent = await q(pool, `SELECT x.code, x.used_at, u.name, b.name AS book FROM codes x JOIN code_batches cb ON cb.id = x.batch_id JOIN users u ON u.id = x.used_by JOIN ${B(S)} b ON b.id = x.book_id
    WHERE cb.channel_id = ? ORDER BY x.used_at DESC LIMIT 6`, [C])
  const qty = batches.reduce((s, b) => s + Number(b.qty), 0), used = batches.reduce((s, b) => s + Number(b.used), 0)
  res.json({
    channel: { name: c?.name, kind: c?.kind, contact: c?.contact },
    kpi: { codes: qty, used, rate: qty ? Math.round((used / qty) * 100) : 0, students: Number(k.students), avgScore: k.avgScore == null ? null : Number(k.avgScore), active: Number(k.active7 ?? 0) },
    batches: batches.map((b) => ({ id: b.id, name: b.name, book: b.book, qty: b.qty, used: Number(b.used), expiresAt: iso(b.expires_at), createdAt: iso(b.created_at) })),
    parts: parts.map((p) => ({ part: p.part, name: PARTS.find((x) => x.id === p.part)?.name ?? '', rate: Math.round((Number(p.correct) / Number(p.total)) * 100) })),
    recent: recent.map((r) => ({ code: r.code, student: r.name, book: r.book, usedAt: iso(r.used_at) })),
  })
})

partnerRouter.get('/codes', async (req, res) => {
  const C = ch(req), S = req.sandbox!.id
  const { page, per, offset } = pg(req, 15)
  const batch = Number(req.query.batch) || 0, status = str(req.query.status, 8), kw = str(req.query.q, 20)
  const where = ['cb.channel_id = ?']; const p: unknown[] = [C]
  if (batch) { where.push('cb.id = ?'); p.push(batch) }
  if (kw) { where.push('(x.code LIKE ? OR u.name LIKE ?)'); p.push(like(kw.toUpperCase()), like(kw)) }
  const now = new Date()
  const base = `FROM codes x JOIN code_batches cb ON cb.id = x.batch_id LEFT JOIN users u ON u.id = x.used_by WHERE ` + where.join(' AND ')
  const [c] = await q(pool, `SELECT COUNT(*) AS allc, SUM(x.used_by IS NOT NULL) AS used, SUM(x.used_by IS NULL AND x.voided = 0 AND (x.expires_at IS NULL OR x.expires_at >= ?)) AS unused,
    SUM(x.used_by IS NULL AND (x.voided = 1 OR x.expires_at < ?)) AS off ${base}`, [now, now, ...p])
  let sw = ''; const ps = [...p]
  if (status === 'used') sw = ' AND x.used_by IS NOT NULL'
  if (status === 'unused') { sw = ' AND x.used_by IS NULL AND x.voided = 0 AND (x.expires_at IS NULL OR x.expires_at >= ?)'; ps.push(now) }
  if (status === 'off') { sw = ' AND x.used_by IS NULL AND (x.voided = 1 OR x.expires_at < ?)'; ps.push(now) }
  const [{ n }] = await q(pool, `SELECT COUNT(*) AS n ${base}${sw}`, ps)
  const rows = await q(pool, `SELECT x.*, cb.name AS batch, u.name AS student, b.name AS book ${base.replace('LEFT JOIN users', `JOIN ${B(S)} b ON b.id = x.book_id LEFT JOIN users`)}${sw}
    ORDER BY x.used_by IS NOT NULL, x.used_at DESC, x.code LIMIT ? OFFSET ?`, [...ps, per, offset])
  const bl = await q(pool, 'SELECT id, name FROM code_batches WHERE channel_id = ? ORDER BY created_at DESC', [C])
  res.json({
    ...out(rows.map((x) => ({
      code: x.code, batch: x.batch, book: x.book, student: x.student, usedAt: iso(x.used_at), expiresAt: iso(x.expires_at),
      status: x.voided ? 'voided' : x.used_by ? 'used' : x.expires_at && new Date(iso(x.expires_at)!).getTime() < Date.now() ? 'expired' : 'unused',
    })), Number(n), page, per),
    counts: { '': Number(c.allc), used: Number(c.used ?? 0), unused: Number(c.unused ?? 0), off: Number(c.off ?? 0) },
    facets: { batches: bl.map((b) => ({ id: b.id, name: b.name })) },
  })
})

partnerRouter.get('/codes/export', async (req, res) => {
  const C = ch(req)
  const batch = Number(req.query.batch) || 0
  const rows = await q(pool, `SELECT x.code, cb.name, x.expires_at FROM codes x JOIN code_batches cb ON cb.id = x.batch_id
    WHERE cb.channel_id = ? ${batch ? 'AND cb.id = ?' : ''} AND x.used_by IS NULL AND x.voided = 0 AND (x.expires_at IS NULL OR x.expires_at >= ?) ORDER BY cb.id, x.code`, batch ? [C, batch, new Date()] : [C, new Date()])
  await log(req, '匯出代碼', '補習班端', `${rows.length} 組未兌換代碼`)
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', 'attachment; filename="unused-codes.csv"')
  res.send('﻿代碼,批次,到期日\n' + rows.map((r) => [r.code, r.name, r.expires_at ? String(r.expires_at).slice(0, 10) : ''].join(',')).join('\n'))
})

partnerRouter.get('/students', async (req, res) => {
  const C = ch(req), S = req.sandbox!.id
  const { page, per, offset } = pg(req)
  const kw = str(req.query.q), book = str(req.query.book, 8), sort = str(req.query.sort, 8), level = str(req.query.level, 8)
  const where = [`u.id IN (${STUDENTS})`]; const p: unknown[] = [C]
  if (kw) { where.push('(u.name LIKE ? OR u.email LIKE ?)'); p.push(like(kw), like(kw)) }
  if (book) { where.push('EXISTS (SELECT 1 FROM codes y JOIN code_batches cy ON cy.id = y.batch_id WHERE y.used_by = u.id AND cy.channel_id = ? AND y.book_id = ?)'); p.push(C, book) }
  const inner = `SELECT u.id, u.name, u.email, u.created_at,
      (SELECT MAX(a.score) FROM attempts a WHERE a.user_id = u.id AND a.mode = 'exam' AND a.status = 'submitted') AS best,
      (SELECT a.score FROM attempts a WHERE a.user_id = u.id AND a.mode = 'exam' AND a.status = 'submitted' ORDER BY a.submitted_at DESC LIMIT 1) AS latest,
      (SELECT ROUND(AVG(a.correct / a.total) * 100) FROM attempts a WHERE a.user_id = u.id AND a.mode = 'practice' AND a.status = 'submitted') AS practice,
      (SELECT COUNT(*) FROM attempts a WHERE a.user_id = u.id) AS attempts,
      (SELECT MAX(ans.updated_at) FROM answers ans JOIN attempts a ON a.id = ans.attempt_id WHERE a.user_id = u.id) AS lastActive,
      (SELECT GROUP_CONCAT(DISTINCT b.name ORDER BY b.name SEPARATOR '、') FROM codes y JOIN code_batches cy ON cy.id = y.batch_id JOIN ${B(S)} b ON b.id = y.book_id WHERE y.used_by = u.id AND cy.channel_id = ${Number(C)}) AS books
    FROM users u WHERE ${where.join(' AND ')}`
  let lw = ''
  if (level === 'high') lw = 'WHERE s.best >= 700'
  if (level === 'mid') lw = 'WHERE s.best >= 500 AND s.best < 700'
  if (level === 'low') lw = 'WHERE s.best < 500'
  if (level === 'none') lw = 'WHERE s.best IS NULL'
  const [{ n }] = await q(pool, `SELECT COUNT(*) AS n FROM (${inner}) s ${lw}`, p)
  const order = sort === 'score' ? 's.best IS NULL, s.best DESC' : sort === 'low' ? 's.best IS NULL, s.best ASC' : sort === 'name' ? 's.name' : 's.lastActive IS NULL, s.lastActive DESC'
  const rows = await q(pool, `SELECT * FROM (${inner}) s ${lw} ORDER BY ${order} LIMIT ? OFFSET ?`, [...p, per, offset])
  const bks = await q(pool, `SELECT DISTINCT b.id, b.name FROM code_batches cb JOIN ${B(S)} b ON b.id = cb.book_id WHERE cb.channel_id = ? ORDER BY b.name`, [C])
  res.json({
    ...out(rows.map((s) => ({ id: s.id, name: s.name, email: s.email, best: s.best == null ? null : Number(s.best), latest: s.latest == null ? null : Number(s.latest), practice: s.practice == null ? null : Number(s.practice), attempts: Number(s.attempts), lastActive: iso(s.lastActive), books: s.books })), Number(n), page, per),
    facets: { books: bks.map((b) => ({ id: b.id, name: b.name })) },
  })
})

partnerRouter.get('/students/:id', async (req, res) => {
  const C = ch(req), S = req.sandbox!.id
  const id = Number(req.params.id)
  const [ok] = await q(pool, `SELECT 1 FROM (${STUDENTS}) s WHERE s.id = ?`, [C, id])
  if (!ok) throw notFound('這位學生沒有使用貴單位的代碼')
  const [u] = await q(pool, 'SELECT id, name, email, created_at FROM users WHERE id = ?', [id])
  const codes = await q(pool, `SELECT x.code, x.used_at, b.name AS book, cb.name AS batch FROM codes x JOIN code_batches cb ON cb.id = x.batch_id JOIN ${B(S)} b ON b.id = x.book_id WHERE x.used_by = ? AND cb.channel_id = ?`, [id, C])
  const atts = await q(pool, `SELECT a.id, a.mode, a.status, a.score, a.correct, a.total, a.started_at, a.submitted_at, b.name AS book,
      (SELECT COUNT(*) FROM answers ans WHERE ans.attempt_id = a.id AND ans.choice IS NOT NULL) AS answered
    FROM attempts a JOIN ${B(S)} b ON b.id = a.book_id WHERE a.user_id = ? ORDER BY a.started_at DESC`, [id])
  const types = await q(pool, `SELECT qq.part, qq.qtype, COUNT(*) AS total, SUM(ans.choice = qq.answer) AS correct
    FROM attempts a JOIN ${Q(S)} qq ON qq.book_id = a.book_id LEFT JOIN answers ans ON ans.attempt_id = a.id AND ans.no = qq.no
    WHERE a.user_id = ? AND a.status = 'submitted' AND (a.mode = 'exam' OR ans.checked = 1) GROUP BY qq.part, qq.qtype`, [id])
  const parts = new Map<number, { total: number; correct: number }>()
  for (const t of types) { const v = parts.get(t.part as number) ?? { total: 0, correct: 0 }; v.total += Number(t.total); v.correct += Number(t.correct ?? 0); parts.set(t.part as number, v) }
  res.json({
    student: { id: u.id, name: u.name, email: u.email, createdAt: iso(u.created_at) },
    codes: codes.map((c) => ({ code: c.code, book: c.book, batch: c.batch, usedAt: iso(c.used_at) })),
    attempts: atts.map((a) => ({ id: a.id, book: a.book, mode: a.mode, status: a.status, score: a.score, correct: a.correct, total: a.total, answered: Number(a.answered), startedAt: iso(a.started_at), submittedAt: iso(a.submitted_at) })),
    parts: [...parts].sort((a, b) => a[0] - b[0]).map(([part, v]) => ({ part, name: PARTS.find((x) => x.id === part)?.name ?? '', rate: v.total ? Math.round((v.correct / v.total) * 100) : 0, total: v.total })),
    weak: types.map((t) => ({ part: t.part, type: t.qtype, total: Number(t.total), rate: Math.round((Number(t.correct ?? 0) / Number(t.total)) * 100) })).filter((t) => t.total >= 3).sort((a, b) => a.rate - b.rate).slice(0, 5),
  })
})
