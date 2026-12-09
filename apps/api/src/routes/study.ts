// 作答：我的題本、開始作答、存答案、對答案、交卷、成績、解答、使用紀錄、弱點、學習統計、問題回饋
import { Router } from 'express'
import { answerSchema, feedbackSchema, startSchema, type Question, type QuestionReview } from '@ewb/shared'
import { exec, json, pool, q, type Row } from '../db/pool'
import { badRequest, HttpError, notFound } from '../lib/errors'
import { requireRole } from '../middleware/auth'
import { B, Q } from '../services/overrides'
import { body } from '../middleware/validate'
import { attemptResult, attemptState, getAttempt, startAttempt, submitAttempt, weakness } from '../services/attempts'

const dt = (v: unknown) => (v ? new Date(String(v).replace(' ', 'T') + 'Z').toISOString() : null)
const idParam = (v: unknown) => {
  const n = Number(v)
  if (!Number.isInteger(n) || n < 1) throw badRequest('編號格式不正確')
  return n
}
const LETTERS = ['A', 'B', 'C', 'D']

/** 題目（不含答案）。聽力 Part 1、2 的選項只顯示 A/B/C(D)，內容用聽的 */
const toQuestion = (r: Row): Question => {
  const opts = json<string[]>(r.options, [])
  const listenOnly = (r.part as number) <= 2
  return {
    no: r.no as number,
    part: r.part as number,
    type: r.qtype as string,
    groupId: r.group_id as number,
    prompt: listenOnly ? null : ((r.prompt as string) ?? null),
    options: listenOnly ? opts.map((_, i) => LETTERS[i]) : opts,
    scene: (r.scene as string) ?? null,
    directions: (r.directions as string) ?? null,
    audio: listenOnly ? (r.audio as string) : ((r.part as number) <= 4 ? (r.prompt as string) : null),
  }
}
const toReview = (r: Row): QuestionReview => ({
  ...toQuestion(r),
  prompt: (r.prompt as string) ?? null,
  options: json<string[]>(r.options, []),
  answer: r.answer as number,
  explain: r.explain_zh as string,
  script: (r.script as string) ?? null,
  optionsZh: null,
})
const questionRows = (bookId: string, sbx: string) =>
  q(pool, `SELECT qq.*, g.scene, g.directions, g.script, g.seq FROM ${Q(sbx)} qq JOIN qgroups g ON g.id = qq.group_id WHERE qq.book_id = ? ORDER BY qq.no`, [bookId])

export const studyRouter = Router()
studyRouter.use(requireRole('member'))

/** 我的題本：已擁有的題本＋作答進度＋最近一次成績 */
studyRouter.get('/library', async (req, res) => {
  const uid = req.user!.id
  const books = await q(pool, `SELECT b.id, b.name, b.kind, b.qcount, b.minutes, b.skin, o.created_at FROM owned o JOIN ${B(req.sandbox!.id)} b ON b.id = o.book_id WHERE o.user_id = ? ORDER BY b.sort`, [uid])
  const atts = await q(
    pool,
    `SELECT a.*, (SELECT COUNT(*) FROM answers x WHERE x.attempt_id = a.id AND x.choice IS NOT NULL) AS answered
     FROM attempts a WHERE a.user_id = ? ORDER BY a.id DESC`,
    [uid],
  )
  const out = []
  for (const b of books) {
    const mine = atts.filter((a) => a.book_id === b.id)
    let cur = mine.find((a) => a.status === 'in_progress')
    if (cur && cur.mode === 'exam') {
      const fresh = await getAttempt(uid, cur.id as number) // 逾時會自動交卷
      if (fresh.status !== 'in_progress') cur = undefined
    }
    const last = mine.find((a) => a.status === 'submitted')
    out.push({
      id: b.id, name: b.name, kind: b.kind, qcount: b.qcount, minutes: b.minutes, skin: json(b.skin, []),
      current: cur ? { id: cur.id, mode: cur.mode, answered: Number(cur.answered), currentNo: cur.current_no, deadlineAt: dt(cur.deadline_at) } : null,
      last: last ? { id: last.id, mode: last.mode, score: last.score, correct: last.correct, total: last.total, submittedAt: dt(last.submitted_at) } : null,
      attempts: mine.filter((a) => a.status === 'submitted').length,
    })
  }
  res.json({ books: out })
})

studyRouter.post('/attempts', async (req, res) => {
  const d = body(req, startSchema)
  res.status(201).json({ id: await startAttempt(req.user!.id, d.bookId, d.mode) })
})

studyRouter.get('/attempts/:id', async (req, res) => {
  const a = await getAttempt(req.user!.id, idParam(req.params.id))
  const [b] = await q(pool, `SELECT id, name, kind, qcount, minutes, parts FROM ${B(req.sandbox!.id)} bk WHERE id = ?`, [a.book_id])
  const rows = await questionRows(a.book_id as string, req.sandbox!.id)
  const state = await attemptState(a)
  // 練習模式：已經對過答案的題目，連同解答一起給
  const reviews: Record<number, QuestionReview> = {}
  if (a.mode === 'practice') for (const r of rows) if (state.answers[r.no as number]?.checked) reviews[r.no as number] = toReview(r)
  res.json({
    state,
    book: { id: b.id, name: b.name, kind: b.kind, qcount: b.qcount, minutes: b.minutes, parts: json(b.parts, []) },
    questions: rows.map(toQuestion),
    // 對話／獨白的錄音稿只給語音朗讀使用（畫面上不顯示，交卷後才在解答中顯示）
    scripts: Object.fromEntries(rows.filter((r) => r.script).map((r) => [r.group_id, r.script])),
    reviews,
  })
})

const openAttempt = async (uid: number, id: number) => {
  const a = await getAttempt(uid, id)
  if (a.status !== 'in_progress') throw new HttpError(409, a.mode === 'exam' ? '作答時間已結束，系統已自動交卷' : '這次練習已結束', 'CLOSED')
  return a
}

studyRouter.put('/attempts/:id/answers', async (req, res) => {
  const id = idParam(req.params.id)
  const a = await openAttempt(req.user!.id, id)
  const d = body(req, answerSchema)
  const [qq] = await q(pool, `SELECT options FROM ${Q(req.sandbox!.id)} qx WHERE book_id = ? AND no = ?`, [a.book_id, d.no])
  if (!qq) throw notFound('沒有這一題')
  if (d.choice != null && d.choice >= json<string[]>(qq.options, []).length) throw badRequest('選項不存在')
  const [cur] = await q(pool, 'SELECT checked FROM answers WHERE attempt_id = ? AND no = ?', [id, d.no])
  if (cur?.checked && d.choice !== undefined) throw new HttpError(409, '已經對過答案的題目不能再修改', 'CHECKED')
  await exec(
    pool,
    `INSERT INTO answers (attempt_id, no, choice, flagged, updated_at) VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE choice = IF(? , VALUES(choice), choice), flagged = IF(?, VALUES(flagged), flagged), updated_at = VALUES(updated_at)`,
    [id, d.no, d.choice ?? null, d.flagged ? 1 : 0, new Date(), d.choice !== undefined, d.flagged !== undefined],
  )
  await exec(pool, 'UPDATE attempts SET current_no = ? WHERE id = ?', [d.no, id])
  res.json({ ok: true })
})

studyRouter.put('/attempts/:id/position', async (req, res) => {
  const id = idParam(req.params.id)
  await openAttempt(req.user!.id, id)
  const no = Number(req.body?.no)
  if (!Number.isInteger(no) || no < 1 || no > 200) throw badRequest('題號不正確')
  await exec(pool, 'UPDATE attempts SET current_no = ? WHERE id = ?', [no, id])
  res.json({ ok: true })
})

/** 練習模式：對答案，回傳正解、解析與錄音稿 */
studyRouter.post('/attempts/:id/check', async (req, res) => {
  const id = idParam(req.params.id)
  const a = await openAttempt(req.user!.id, id)
  if (a.mode !== 'practice') throw new HttpError(403, '模擬測驗交卷前不能看答案', 'EXAM_MODE')
  const no = Number(req.body?.no)
  const [ans] = await q(pool, 'SELECT choice FROM answers WHERE attempt_id = ? AND no = ?', [id, no])
  if (ans?.choice == null) throw badRequest('請先選一個答案')
  await exec(pool, 'UPDATE answers SET checked = 1 WHERE attempt_id = ? AND no = ?', [id, no])
  const [r] = await q(pool, `SELECT qq.*, g.scene, g.directions, g.script FROM ${Q(req.sandbox!.id)} qq JOIN qgroups g ON g.id = qq.group_id WHERE qq.book_id = ? AND qq.no = ?`, [a.book_id, no])
  res.json({ review: toReview(r), correct: ans.choice === r.answer })
})

studyRouter.post('/attempts/:id/submit', async (req, res) => {
  const id = idParam(req.params.id)
  await getAttempt(req.user!.id, id)
  await submitAttempt(req.user!.id, id)
  res.json({ result: await attemptResult(req.user!.id, id) })
})

studyRouter.get('/attempts/:id/result', async (req, res) => {
  res.json({ result: await attemptResult(req.user!.id, idParam(req.params.id)) })
})

/** 解答：交卷後才能看；練習模式只給對過答案的題目 */
studyRouter.get('/attempts/:id/review', async (req, res) => {
  const a = await getAttempt(req.user!.id, idParam(req.params.id))
  if (a.status !== 'submitted') throw new HttpError(409, '交卷後才能查看解答', 'NOT_SUBMITTED')
  const state = await attemptState(a)
  const rows = await questionRows(a.book_id as string, req.sandbox!.id)
  const [b] = await q(pool, `SELECT id, name, kind, qcount, parts FROM ${B(req.sandbox!.id)} bk WHERE id = ?`, [a.book_id])
  res.json({ state, book: { ...b, parts: json(b.parts, []) }, questions: rows.map(toReview) })
})

studyRouter.get('/history', async (req, res) => {
  const rows = await q(
    pool,
    `SELECT a.id, a.mode, a.status, a.started_at, a.submitted_at, a.score, a.correct, a.total, b.name, b.qcount,
       (SELECT COUNT(*) FROM answers x WHERE x.attempt_id = a.id AND x.choice IS NOT NULL) AS answered
     FROM attempts a JOIN ${B(req.sandbox!.id)} b ON b.id = a.book_id WHERE a.user_id = ? ORDER BY a.started_at DESC`,
    [req.user!.id],
  )
  res.json({
    history: rows.map((r) => ({
      id: r.id, mode: r.mode, status: r.status, bookName: r.name, qcount: r.qcount, answered: Number(r.answered),
      startedAt: dt(r.started_at), submittedAt: dt(r.submitted_at), score: r.score, correct: r.correct, total: r.total,
    })),
  })
})

studyRouter.get('/weak', async (req, res) => res.json({ items: await weakness(req.user!.id) }))

/** 學習概況：本週每天作答題數、最近一次模擬測驗分數、最弱題型 */
studyRouter.get('/stats', async (req, res) => {
  const uid = req.user!.id
  const since = new Date(Date.now() - 6 * 86400e3)
  since.setUTCHours(0, 0, 0, 0)
  const rows = await q(
    pool,
    `SELECT DATE(x.updated_at) AS d, COUNT(*) AS n FROM answers x JOIN attempts a ON a.id = x.attempt_id
     WHERE a.user_id = ? AND x.choice IS NOT NULL AND x.updated_at >= ? GROUP BY DATE(x.updated_at)`,
    [uid, since],
  )
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(since.getTime() + i * 86400e3).toISOString().slice(0, 10)
    return { date: d, count: Number(rows.find((r) => String(r.d).slice(0, 10) === d)?.n ?? 0) }
  })
  const [last] = await q(pool, "SELECT score FROM attempts WHERE user_id = ? AND mode = 'exam' AND status = 'submitted' ORDER BY submitted_at DESC LIMIT 1", [uid])
  const weak = (await weakness(uid))[0] ?? null
  const [{ owned }] = await q<{ owned: number }>(pool, 'SELECT COUNT(*) AS owned FROM owned WHERE user_id = ?', [uid])
  const [{ attempts }] = await q<{ attempts: number }>(pool, 'SELECT COUNT(*) AS attempts FROM attempts WHERE user_id = ?', [uid])
  const [{ codes }] = await q<{ codes: number }>(pool, 'SELECT COUNT(*) AS codes FROM codes WHERE used_by = ?', [uid])
  res.json({ owned: Number(owned), attempts: Number(attempts), codes: Number(codes), days, total: days.reduce((s, d) => s + d.count, 0), streak: days.reduceRight((s, d, i, arr) => (s === arr.length - 1 - i && d.count > 0 ? s + 1 : s), 0), lastScore: (last?.score as number) ?? null, target: 750, weak })
})

studyRouter.get('/feedback', async (req, res) => {
  const rows = await q(pool, `SELECT f.*, b.name FROM feedback f LEFT JOIN ${B(req.sandbox!.id)} b ON b.id = f.book_id WHERE f.user_id = ? ORDER BY f.created_at DESC`, [req.user!.id])
  res.json({
    items: rows.map((r) => ({ id: r.id, category: r.category, bookName: r.name ?? null, qno: r.qno, content: r.content, reply: r.reply, createdAt: dt(r.created_at), repliedAt: dt(r.replied_at) })),
  })
})

studyRouter.post('/feedback', async (req, res) => {
  const d = body(req, feedbackSchema)
  const [{ n }] = await q<{ n: number }>(pool, 'SELECT COUNT(*) AS n FROM feedback WHERE user_id = ? AND created_at > ?', [req.user!.id, new Date(Date.now() - 3600e3)])
  if (Number(n) >= 10) throw new HttpError(429, '回饋送出太頻繁，請稍後再試', 'RATE_LIMIT')
  if (d.bookId) {
    const [own] = await q(pool, 'SELECT 1 FROM owned WHERE user_id = ? AND book_id = ?', [req.user!.id, d.bookId])
    if (!own) throw badRequest('只能回饋已擁有的題本')
  }
  await exec(pool, 'INSERT INTO feedback (user_id, category, book_id, qno, content) VALUES (?, ?, ?, ?, ?)', [req.user!.id, d.category, d.bookId ?? null, d.qno ?? null, d.content])
  res.status(201).json({ ok: true })
})
