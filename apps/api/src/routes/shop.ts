// 購買：題本目錄、購物車、結帳（模擬付款）、訂單、兌換代碼
import { randomBytes } from 'node:crypto'
import { Router, type Request } from 'express'
import { cartAddSchema, cartSelectSchema, checkoutSchema, COMBO_DISCOUNT, redeemSchema, type Book } from '@ewb/shared'
import { exec, json, pool, q, tx, type Row } from '../db/pool'
import { badRequest, conflict, HttpError, notFound } from '../lib/errors'
import { requireRole } from '../middleware/auth'
import { body, param } from '../middleware/validate'
import { B } from '../services/overrides'

const dt = (v: unknown) => new Date(String(v).replace(' ', 'T') + 'Z').toISOString()
const toBook = (r: Row, owned?: Set<string>): Book => ({
  id: r.id as string,
  name: r.name as string,
  kind: r.kind as Book['kind'],
  qcount: r.qcount as number,
  minutes: r.minutes as number,
  price: r.price as number,
  onSale: !!r.on_sale,
  intro: r.intro as string,
  points: json<string[]>(r.points, []),
  parts: json<Book['parts']>(r.parts, []),
  skin: json<Book['skin']>(r.skin, ['#1B6FB5', '#FFFFFF', '#F6AD43']),
  ...(owned ? { owned: owned.has(r.id as string) } : {}),
})
const ownedSet = async (req: Request) =>
  req.user ? new Set((await q(pool, 'SELECT book_id FROM owned WHERE user_id = ?', [req.user.id])).map((r) => r.book_id as string)) : undefined
const priceOf = (items: { price: number }[]) => {
  const subtotal = items.reduce((s, i) => s + i.price, 0)
  const discount = items.length >= 2 ? COMBO_DISCOUNT : 0
  return { subtotal, discount, total: subtotal - discount }
}

export const shopRouter = Router()

shopRouter.get('/books', async (req, res) => {
  const owned = await ownedSet(req)
  const rows = await q(pool, `SELECT * FROM ${B(req.sandbox!.id)} bk WHERE on_sale = 1 ORDER BY sort`)
  res.json({ books: rows.map((r) => toBook(r, owned)) })
})

shopRouter.get('/books/:id', async (req, res) => {
  const [r] = await q(pool, `SELECT * FROM ${B(req.sandbox!.id)} bk WHERE id = ?`, [param(req, 'id')])
  if (!r) throw notFound('找不到這本題本')
  res.json({ book: toBook(r, await ownedSet(req)) })
})

/* ---------------------------------------------------------------- 以下需要登入 */
export const cartRouter = Router()
cartRouter.use(requireRole('member'))

async function cartOf(userId: number, sbx: string) {
  const rows = await q(pool, `SELECT b.*, c.selected FROM cart_items c JOIN ${B(sbx)} b ON b.id = c.book_id WHERE c.user_id = ? ORDER BY c.added_at, b.sort`, [userId])
  const items = rows.map((r) => ({ book: toBook(r), selected: !!r.selected }))
  const sel = items.filter((i) => i.selected).map((i) => i.book)
  return { items, ...priceOf(sel), count: items.length }
}

cartRouter.get('/cart', async (req, res) => res.json(await cartOf(req.user!.id, req.sandbox!.id)))

cartRouter.post('/cart', async (req, res) => {
  const { bookId } = body(req, cartAddSchema)
  const [b] = await q(pool, `SELECT 1 FROM ${B(req.sandbox!.id)} bk WHERE id = ? AND on_sale = 1`, [bookId])
  if (!b) throw notFound('找不到這本題本')
  const [own] = await q(pool, 'SELECT 1 FROM owned WHERE user_id = ? AND book_id = ?', [req.user!.id, bookId])
  if (own) throw conflict('你已經擁有這本題本了')
  await exec(pool, 'INSERT INTO cart_items (user_id, book_id, selected) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE selected = 1', [req.user!.id, bookId])
  res.json(await cartOf(req.user!.id, req.sandbox!.id))
})

cartRouter.delete('/cart/:id', async (req, res) => {
  await exec(pool, 'DELETE FROM cart_items WHERE user_id = ? AND book_id = ?', [req.user!.id, param(req, 'id')])
  res.json(await cartOf(req.user!.id, req.sandbox!.id))
})

cartRouter.put('/cart/select', async (req, res) => {
  const { bookIds } = body(req, cartSelectSchema)
  await exec(pool, 'UPDATE cart_items SET selected = 0 WHERE user_id = ?', [req.user!.id])
  if (bookIds.length) await exec(pool, 'UPDATE cart_items SET selected = 1 WHERE user_id = ? AND book_id IN (?)', [req.user!.id, bookIds])
  res.json(await cartOf(req.user!.id, req.sandbox!.id))
})

/** 結帳（模擬付款，不會真的扣款）：成功就開通題本並移出購物車 */
cartRouter.post('/checkout', async (req, res) => {
  const d = body(req, checkoutSchema)
  const uid = req.user!.id
  const books = await q(pool, `SELECT id, price FROM ${B(req.sandbox!.id)} bk WHERE id IN (?) AND on_sale = 1`, [d.bookIds])
  if (books.length !== new Set(d.bookIds).size) throw badRequest('有題本已下架，請重新整理')
  const owned = await q(pool, 'SELECT book_id FROM owned WHERE user_id = ? AND book_id IN (?)', [uid, d.bookIds])
  if (owned.length) throw conflict('部分題本你已經擁有，請從購物車移除後再結帳')
  const price = priceOf(books.map((b) => ({ price: b.price as number })))
  const orderNo = 'EW' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + randomBytes(3).toString('hex').toUpperCase()
  const status = d.simulateFail ? 'failed' : 'paid'
  await tx(async (conn) => {
    const o = await exec(conn, 'INSERT INTO orders (user_id, order_no, status, method, invoice, subtotal, discount, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
      uid, orderNo, status, d.method, d.invoice, price.subtotal, price.discount, price.total,
    ])
    await exec(conn, 'INSERT INTO order_items (order_id, book_id, price) VALUES ?', [books.map((b) => [o.insertId, b.id, b.price])])
    if (status === 'paid') {
      await exec(conn, 'INSERT INTO owned (user_id, book_id, source, ref) VALUES ?', [books.map((b) => [uid, b.id, 'purchase', orderNo])])
      await exec(conn, 'DELETE FROM cart_items WHERE user_id = ? AND book_id IN (?)', [uid, d.bookIds])
    }
  })
  if (status === 'failed') throw new HttpError(402, '付款未完成：發卡銀行拒絕這筆交易（示範）。題本尚未開通，購物車內容已保留。', 'PAYMENT_FAILED', { orderNo })
  res.status(201).json({ orderNo, ...price })
})

cartRouter.get('/orders', async (req, res) => {
  const rows = await q(
    pool,
    `SELECT o.*, GROUP_CONCAT(b.name ORDER BY b.sort SEPARATOR '、') AS names
     FROM orders o JOIN order_items i ON i.order_id = o.id JOIN ${B(req.sandbox!.id)} b ON b.id = i.book_id
     WHERE o.user_id = ? GROUP BY o.id ORDER BY o.created_at DESC, o.id DESC`,
    [req.user!.id],
  )
  res.json({
    orders: rows.map((o) => ({ orderNo: o.order_no, status: o.status, method: o.method, total: o.total, createdAt: dt(o.created_at), names: o.names })),
  })
})

cartRouter.get('/orders/:no', async (req, res) => {
  const no = String(req.params.no)
  if (!/^EW[0-9A-F]{12}$/.test(no)) throw badRequest('訂單編號格式不正確')
  const [o] = await q(pool, 'SELECT * FROM orders WHERE user_id = ? AND order_no = ?', [req.user!.id, no])
  if (!o) throw notFound('找不到這筆訂單')
  const items = await q(pool, `SELECT b.id, b.name, b.kind, i.price FROM order_items i JOIN ${B(req.sandbox!.id)} b ON b.id = i.book_id WHERE i.order_id = ? ORDER BY b.sort`, [o.id])
  res.json({
    order: {
      orderNo: o.order_no, status: o.status, method: o.method, invoice: o.invoice,
      subtotal: o.subtotal, discount: o.discount, total: o.total, createdAt: dt(o.created_at),
      items: items.map((i) => ({ id: i.id, name: i.name, kind: i.kind, price: i.price })),
    },
  })
})

cartRouter.post('/redeem', async (req, res) => {
  const { code } = body(req, redeemSchema)
  const uid = req.user!.id
  const out = await tx(async (conn) => {
    const [c] = await q(conn, 'SELECT c.*, b.name FROM codes c JOIN books b ON b.id = c.book_id WHERE c.sandbox_id = ? AND c.code = ? FOR UPDATE', [req.sandbox!.id, code])
    if (!c) throw new HttpError(404, '查無此代碼，請確認是否輸入正確', 'BAD_CODE', { code: '查無此代碼' })
    if (c.used_by) throw new HttpError(409, '這組代碼已經使用過了', 'USED_CODE', { code: '這組代碼已經使用過了' })
    if (c.voided) throw new HttpError(409, '這組代碼已經作廢，請向發放單位確認', 'VOID_CODE', { code: '這組代碼已經作廢' })
    if (c.expires_at && new Date(String(c.expires_at).replace(' ', 'T') + 'Z').getTime() < Date.now()) throw new HttpError(409, '這組代碼已經過期', 'EXPIRED_CODE', { code: '這組代碼已經過期' })
    const [own] = await q(conn, 'SELECT 1 FROM owned WHERE user_id = ? AND book_id = ?', [uid, c.book_id])
    if (own) throw conflict('你已經擁有這本題本，代碼保留給其他人使用', { code: '你已經擁有這本題本' })
    await exec(conn, 'UPDATE codes SET used_by = ?, used_at = ? WHERE sandbox_id = ? AND code = ?', [uid, new Date(), req.sandbox!.id, code])
    await exec(conn, 'INSERT INTO owned (user_id, book_id, source, ref) VALUES (?, ?, ?, ?)', [uid, c.book_id, 'code', code])
    await exec(conn, 'DELETE FROM cart_items WHERE user_id = ? AND book_id = ?', [uid, c.book_id])
    return { bookId: c.book_id as string, bookName: c.name as string }
  })
  res.json(out)
})

cartRouter.get('/codes', async (req, res) => {
  const rows = await q(pool, `SELECT c.code, c.issuer, c.used_at, b.name FROM codes c JOIN ${B(req.sandbox!.id)} b ON b.id = c.book_id WHERE c.used_by = ? ORDER BY c.used_at DESC`, [req.user!.id])
  res.json({ codes: rows.map((r) => ({ code: (r.code as string).slice(0, 4) + '-····-' + (r.code as string).slice(-4), issuer: r.issuer, usedAt: dt(r.used_at), bookName: r.name })) })
})
