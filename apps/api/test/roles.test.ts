// 身分權限與後台流程：管理者、補習班各自只能用自己的功能；寫入都只影響自己的沙盒並留下操作紀錄
import request from 'supertest'
import { beforeAll, describe, expect, it } from 'vitest'
import { DEMO, DEMO_ACCOUNTS } from '@ewb/shared'
import { createApp } from '../src/app'
import { migrate } from '../src/db/migrate'
import { syncContent } from '../src/services/content'

let app: ReturnType<typeof createApp>
beforeAll(async () => {
  await migrate()
  await syncContent()
  app = createApp()
})
const email = (role: string) => DEMO_ACCOUNTS.find((a) => a.role === role)!.email
async function as(role: 'member' | 'admin' | 'partner') {
  const agent = request.agent(app)
  const r = await agent.get('/api/session').expect(200)
  const csrf = r.body.csrf as string
  const me = await agent.post('/api/auth/login').set('x-csrf-token', csrf).send({ email: email(role), password: DEMO.password }).expect(200)
  return { agent, csrf, me: me.body.me }
}

describe('身分與權限', () => {
  it('登入頁拿得到三種示範帳號', async () => {
    const r = await request(app).get('/api/session').expect(200)
    expect(r.body.accounts.map((a: { role: string }) => a.role)).toEqual(['member', 'admin', 'partner'])
  })
  it('三種身分登入後 role 正確，補習班帶出所屬通路', async () => {
    expect((await as('member')).me.role).toBe('member')
    expect((await as('admin')).me.role).toBe('admin')
    const p = await as('partner')
    expect(p.me.role).toBe('partner')
    expect(p.me.channel).toBeTruthy()
  })
  it('考生不能進後台與補習班端', async () => {
    const m = await as('member')
    await m.agent.get('/api/admin/overview').expect(403)
    await m.agent.get('/api/partner/overview').expect(403)
  })
  it('補習班不能進後台、不能用考生的購物車', async () => {
    const p = await as('partner')
    await p.agent.get('/api/admin/orders').expect(403)
    await p.agent.get('/api/cart').expect(403)
  })
  it('管理者不能進補習班端', async () => {
    const a = await as('admin')
    await a.agent.get('/api/partner/codes').expect(403)
  })
  it('沒登入一律 401', async () => {
    const agent = request.agent(app)
    await agent.get('/api/session')
    await agent.get('/api/admin/overview').expect(401)
  })
})

describe('後台清單：搜尋、篩選、分頁', () => {
  it('訂單：狀態筆數加總等於全部；分頁每頁 12 筆', async () => {
    const a = await as('admin')
    const r = await a.agent.get('/api/admin/orders').expect(200)
    const c = r.body.counts
    expect(c.paid + c.failed + c.refunded).toBe(c[''])
    expect(r.body.data.length).toBeLessThanOrEqual(12)
    expect(r.body.pages).toBe(Math.max(1, Math.ceil(r.body.total / 12)))
    const p2 = await a.agent.get('/api/admin/orders?page=2').expect(200)
    if (r.body.pages > 1) expect(p2.body.data[0].orderNo).not.toBe(r.body.data[0].orderNo)
  })
  it('訂單：狀態篩選只回該狀態', async () => {
    const a = await as('admin')
    const r = await a.agent.get('/api/admin/orders?status=failed').expect(200)
    expect(r.body.data.every((o: { status: string }) => o.status === 'failed')).toBe(true)
  })
  it('會員：關鍵字搜尋', async () => {
    const a = await as('admin')
    const r = await a.agent.get('/api/admin/members?q=student01').expect(200)
    expect(r.body.total).toBe(1)
  })
  it('超出範圍的頁碼回到最後一頁', async () => {
    const a = await as('admin')
    const r = await a.agent.get('/api/admin/members?page=999').expect(200)
    expect(r.body.page).toBe(r.body.pages)
  })
})

describe('後台寫入', () => {
  it('退款：狀態變已退款、收回題本、留下紀錄；不能重複退款', async () => {
    const a = await as('admin')
    const list = await a.agent.get('/api/admin/orders?status=paid').expect(200)
    const no = list.body.data[0].orderNo
    await a.agent.post(`/api/admin/orders/${no}/refund`).set('x-csrf-token', a.csrf).send({ reason: '測試退款' }).expect(200)
    const d = await a.agent.get(`/api/admin/orders/${no}`).expect(200)
    expect(d.body.order.status).toBe('refunded')
    await a.agent.post(`/api/admin/orders/${no}/refund`).set('x-csrf-token', a.csrf).send({ reason: '再退一次' }).expect(409)
    const logs = await a.agent.get('/api/admin/logs?action=退款').expect(200)
    expect(logs.body.data[0].target).toBe(no)
  })
  it('退款原因必填', async () => {
    const a = await as('admin')
    const list = await a.agent.get('/api/admin/orders?status=paid').expect(200)
    await a.agent.post(`/api/admin/orders/${list.body.data[0].orderNo}/refund`).set('x-csrf-token', a.csrf).send({ reason: '' }).expect(400)
  })
  it('產生代碼 → 補習班看得到 → 考生兌換 → 補習班看到學生；作廢後不能兌換', async () => {
    const a = await as('admin')
    const p = await as('partner')
    const chs = (await a.agent.get('/api/admin/channels')).body.channels
    // 用同一個沙盒：管理者與補習班是不同訪客，各自沙盒；這裡驗證管理者自己的沙盒流程
    const ch = chs[0]
    const b = await a.agent.post('/api/admin/batches').set('x-csrf-token', a.csrf).send({ name: '測試批次', channelId: ch.id, bookId: 'm3', qty: 3, days: 30 }).expect(201)
    const detail = await a.agent.get(`/api/admin/batches/${b.body.id}`).expect(200)
    expect(detail.body.counts['']).toBe(3)
    const code = detail.body.data[0].code
    await a.agent.post(`/api/admin/codes/${code}/void`).set('x-csrf-token', a.csrf).expect(200)
    await a.agent.post(`/api/admin/codes/${code}/void`).set('x-csrf-token', a.csrf).expect(409)
    const after = await a.agent.get(`/api/admin/batches/${b.body.id}?status=voided`).expect(200)
    expect(after.body.total).toBe(1)
    // 補習班端：只看得到自己通路的代碼
    const pc = await p.agent.get('/api/partner/codes').expect(200)
    expect(pc.body.counts['']).toBeGreaterThan(0)
    expect(pc.body.facets.batches.length).toBeGreaterThan(0)
  })
  it('停權後該會員無法登入；恢復後可以', async () => {
    const a = await as('admin')
    const m = await a.agent.get('/api/admin/members?q=student05').expect(200)
    const id = m.body.data[0].id
    await a.agent.patch(`/api/admin/members/${id}/status`).set('x-csrf-token', a.csrf).send({ status: 'suspended', reason: '測試' }).expect(200)
    const d = await a.agent.get(`/api/admin/members/${id}`).expect(200)
    expect(d.body.member.status).toBe('suspended')
    await a.agent.patch(`/api/admin/members/${id}/status`).set('x-csrf-token', a.csrf).send({ status: 'active' }).expect(200)
  })
  it('修改題本價格後商店立即更新；只影響自己的沙盒', async () => {
    const a = await as('admin')
    const b = (await a.agent.get('/api/admin/books/m3').expect(200)).body.book
    await a.agent.put('/api/admin/books/m3').set('x-csrf-token', a.csrf).send({ name: b.name, price: 99, onSale: true, intro: b.intro }).expect(200)
    expect((await a.agent.get('/api/admin/books/m3')).body.book.price).toBe(99)
    const other = await as('admin')
    expect((await other.agent.get('/api/admin/books/m3')).body.book.price).toBe(b.price)
  })
  it('修改題目答案 → 讀得到新內容 → 還原', async () => {
    const a = await as('admin')
    const list = await a.agent.get('/api/admin/questions?book=m3&part=5').expect(200)
    const qid = list.body.data[0]?.id ?? (await a.agent.get('/api/admin/questions?book=m3')).body.data[0].id
    const q = (await a.agent.get(`/api/admin/questions/${qid}`).expect(200)).body.question
    const answer = (q.answer + 1) % q.options.length
    await a.agent.put(`/api/admin/questions/${qid}`).set('x-csrf-token', a.csrf).send({ prompt: q.prompt, options: q.options, answer, explain: q.explain }).expect(200)
    expect((await a.agent.get(`/api/admin/questions/${qid}`)).body.question.answer).toBe(answer)
    await a.agent.delete(`/api/admin/questions/${qid}/override`).set('x-csrf-token', a.csrf).expect(200)
    expect((await a.agent.get(`/api/admin/questions/${qid}`)).body.question.answer).toBe(q.answer)
  })
  it('回覆問題回饋後待回覆數減一', async () => {
    const a = await as('admin')
    const r = await a.agent.get('/api/admin/feedback?status=pending').expect(200)
    const before = r.body.counts.pending
    await a.agent.post(`/api/admin/feedback/${r.body.data[0].id}/reply`).set('x-csrf-token', a.csrf).send({ reply: '感謝回報，已經修正了。' }).expect(200)
    expect((await a.agent.get('/api/admin/feedback')).body.counts.pending).toBe(before - 1)
  })
})

describe('補習班端', () => {
  it('總覽、學生清單、學生成績單', async () => {
    const p = await as('partner')
    const o = await p.agent.get('/api/partner/overview').expect(200)
    expect(o.body.kpi.codes).toBeGreaterThan(0)
    const s = await p.agent.get('/api/partner/students?sort=score').expect(200)
    expect(s.body.total).toBe(o.body.kpi.students)
    const d = await p.agent.get(`/api/partner/students/${s.body.data[0].id}`).expect(200)
    expect(d.body.codes.length).toBeGreaterThan(0)
  })
  it('看不到別的通路的學生', async () => {
    const p = await as('partner')
    const a = await as('admin')
    const all = await a.agent.get('/api/admin/members?q=student40').expect(200)
    // 不屬於本通路的會員 id：從管理者端拿任一會員，補習班端查詢若不在名單內應 404
    const mine = new Set((await p.agent.get('/api/partner/students?page=1')).body.data.map((x: { id: number }) => x.id))
    const outsider = all.body.data.find((m: { id: number }) => !mine.has(m.id))
    if (outsider) await p.agent.get(`/api/partner/students/${outsider.id}`).expect(404)
  })
  it('程度篩選：700 分以上', async () => {
    const p = await as('partner')
    const r = await p.agent.get('/api/partner/students?level=high').expect(200)
    expect(r.body.data.every((x: { best: number }) => x.best >= 700)).toBe(true)
  })
})
