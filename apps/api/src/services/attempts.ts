// 作答：開始、存答案、計時、交卷計分、成績與弱點統計
import { PARTS, toScaled, type AttemptResult, type AttemptState } from '@ewb/shared'
import { exec, pool, q, type Db, type Row } from '../db/pool'
import { B, Q, sbxOf } from './overrides'
import { HttpError, notFound } from '../lib/errors'

const asDate = (v: unknown) => (v ? new Date(String(v).replace(' ', 'T') + 'Z') : null)
const iso = (v: unknown) => asDate(v)?.toISOString() ?? null

export async function getAttempt(userId: number, id: number, db: Db = pool) {
  const [a] = await q(db, 'SELECT * FROM attempts WHERE id = ? AND user_id = ?', [id, userId])
  if (!a) throw notFound('找不到這次作答')
  // 模擬測驗時間到了還沒交卷：自動交卷
  if (a.status === 'in_progress' && a.mode === 'exam' && asDate(a.deadline_at)!.getTime() <= Date.now()) {
    await submitAttempt(userId, id)
    return (await q(db, 'SELECT * FROM attempts WHERE id = ?', [id]))[0]
  }
  return a
}

export async function attemptState(a: Row): Promise<AttemptState> {
  const rows = await q(pool, 'SELECT no, choice, flagged, checked FROM answers WHERE attempt_id = ?', [a.id])
  const answers: AttemptState['answers'] = {}
  for (const r of rows) answers[r.no as number] = { choice: (r.choice as number) ?? null, flagged: !!r.flagged, checked: !!r.checked }
  const deadline = asDate(a.deadline_at)
  return {
    id: a.id as number,
    bookId: a.book_id as string,
    mode: a.mode as AttemptState['mode'],
    status: a.status as AttemptState['status'],
    startedAt: iso(a.started_at)!,
    deadlineAt: deadline?.toISOString() ?? null,
    remainingSec: deadline ? Math.max(0, Math.round((deadline.getTime() - Date.now()) / 1000)) : null,
    currentNo: a.current_no as number,
    answers,
  }
}

export async function startAttempt(userId: number, bookId: string, mode: 'exam' | 'practice') {
  const [own] = await q(pool, 'SELECT 1 FROM owned WHERE user_id = ? AND book_id = ?', [userId, bookId])
  if (!own) throw new HttpError(403, '尚未購買這本題本', 'NOT_OWNED')
  const [b] = await q(pool, `SELECT minutes, kind FROM ${B(await sbxOf(userId))} bk WHERE id = ?`, [bookId])
  if (mode === 'exam' && b.kind !== '模擬測驗') throw new HttpError(400, '練習題本只能用練習模式作答')
  const [cur] = await q(pool, "SELECT id FROM attempts WHERE user_id = ? AND book_id = ? AND mode = ? AND status = 'in_progress' ORDER BY id DESC LIMIT 1", [userId, bookId, mode])
  if (cur) {
    const a = await getAttempt(userId, cur.id as number)
    if (a.status === 'in_progress') return a.id as number
  }
  const now = new Date()
  const deadline = mode === 'exam' ? new Date(now.getTime() + (b.minutes as number) * 60e3) : null
  const r = await exec(pool, "INSERT INTO attempts (user_id, book_id, mode, status, started_at, deadline_at, current_no) VALUES (?, ?, ?, 'in_progress', ?, ?, 1)", [userId, bookId, mode, now, deadline])
  return r.insertId
}

export async function submitAttempt(userId: number, id: number) {
  const [a] = await q(pool, 'SELECT * FROM attempts WHERE id = ? AND user_id = ?', [id, userId])
  if (!a) throw notFound('找不到這次作答')
  if (a.status === 'submitted') return
  const [{ correct, total }] = await q<{ correct: number; total: number }>(
    pool,
    `SELECT COALESCE(SUM(ans.choice = qq.answer), 0) AS correct, COUNT(qq.no) AS total
     FROM ${Q(await sbxOf(userId))} qq LEFT JOIN answers ans ON ans.attempt_id = ? AND ans.no = qq.no
     WHERE qq.book_id = ?`,
    [id, a.book_id],
  )
  const score = a.mode === 'exam' ? toScaled(Number(correct), Number(total)) : null
  await exec(pool, "UPDATE attempts SET status = 'submitted', submitted_at = ?, correct = ?, total = ?, score = ? WHERE id = ?", [new Date(), correct, total, score, id])
}

export async function attemptResult(userId: number, id: number): Promise<AttemptResult> {
  const a = await getAttempt(userId, id)
  if (a.status !== 'submitted') throw new HttpError(409, '尚未交卷', 'NOT_SUBMITTED')
  const sbx = await sbxOf(userId)
  const [b] = await q(pool, `SELECT name FROM ${B(sbx)} bk WHERE id = ?`, [a.book_id])
  const rows = await q(
    pool,
    `SELECT qq.part, qq.qtype, (ans.choice = qq.answer) AS ok, ans.choice IS NOT NULL AS done
     FROM ${Q(sbx)} qq LEFT JOIN answers ans ON ans.attempt_id = ? AND ans.no = qq.no WHERE qq.book_id = ?`,
    [id, a.book_id],
  )
  const parts = new Map<number, { correct: number; total: number }>()
  const types = new Map<string, { part: number; correct: number; total: number }>()
  let answered = 0
  for (const r of rows) {
    const p = parts.get(r.part as number) ?? { correct: 0, total: 0 }
    p.total++
    if (Number(r.ok)) p.correct++
    parts.set(r.part as number, p)
    const key = r.part + '|' + r.qtype
    const t = types.get(key) ?? { part: r.part as number, correct: 0, total: 0 }
    t.total++
    if (Number(r.ok)) t.correct++
    types.set(key, t)
    if (Number(r.done)) answered++
  }
  const [prev] = await q(pool, "SELECT score FROM attempts WHERE user_id = ? AND book_id = ? AND mode = 'exam' AND status = 'submitted' AND id < ? ORDER BY id DESC LIMIT 1", [userId, a.book_id, id])
  const started = asDate(a.started_at)!, ended = asDate(a.submitted_at)!
  return {
    id,
    bookId: a.book_id as string,
    bookName: b.name as string,
    mode: a.mode as AttemptResult['mode'],
    submittedAt: ended.toISOString(),
    correct: a.correct as number,
    total: a.total as number,
    answered,
    score: (a.score as number) ?? null,
    durationSec: Math.max(0, Math.round((ended.getTime() - started.getTime()) / 1000)),
    parts: [...parts].map(([part, v]) => ({ part, name: PARTS.find((p) => p.id === part)!.name, ...v })),
    types: [...types].map(([key, v]) => ({ type: key.split('|')[1], ...v })).sort((x, y) => x.correct / x.total - y.correct / y.total),
    previousScore: (prev?.score as number) ?? null,
  }
}

/** 弱點：所有已交卷的作答，依題型統計答對率（最低的排前面） */
export async function weakness(userId: number) {
  const rows = await q(
    pool,
    `SELECT qq.part, qq.qtype, COUNT(*) AS total, SUM(ans.choice = qq.answer) AS correct
     FROM attempts at JOIN ${Q(await sbxOf(userId))} qq ON qq.book_id = at.book_id
     LEFT JOIN answers ans ON ans.attempt_id = at.id AND ans.no = qq.no
     WHERE at.user_id = ? AND at.status = 'submitted' AND (at.mode = 'exam' OR ans.checked = 1)
     GROUP BY qq.part, qq.qtype`,
    [userId],
  )
  return rows
    .map((r) => ({ part: r.part as number, type: r.qtype as string, total: Number(r.total), correct: Number(r.correct ?? 0) }))
    .filter((r) => r.total >= 3)
    .map((r) => ({ ...r, rate: Math.round((r.correct / r.total) * 100) }))
    .sort((a, b) => a.rate - b.rate)
}
