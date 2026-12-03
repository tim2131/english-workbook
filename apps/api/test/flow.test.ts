// API 整合測試：用真的 MySQL（ewb_test 資料庫）跑完整流程
import request from 'supertest'
import { beforeAll, describe, expect, it } from 'vitest'
import { DEMO } from '@ewb/shared'
import { createApp } from '../src/app'
import { migrate } from '../src/db/migrate'
import { syncContent } from '../src/services/content'

let app: ReturnType<typeof createApp>
beforeAll(async () => {
  await migrate()
  await syncContent()
  app = createApp()
})

/** 一位新訪客：拿到沙盒與 CSRF token */
async function visitor() {
  const agent = request.agent(app)
  const r = await agent.get('/api/session').expect(200)
  return { agent, csrf: r.body.csrf as string }
}
async function loggedIn() {
  const v = await visitor()
  await v.agent.post('/api/auth/login').set('x-csrf-token', v.csrf).send({ email: DEMO.email, password: DEMO.password }).expect(200)
  return v
}

describe('帳號與安全', () => {
  it('每位訪客有獨立的示範帳號', async () => {
    const v = await visitor()
    const r = await v.agent.post('/api/auth/login').set('x-csrf-token', v.csrf).send({ email: DEMO.email, password: DEMO.password }).expect(200)
    expect(r.body.me.name).toBe('蔡小明')
  })
  it('沒有 CSRF token 的寫入請求一律拒絕', async () => {
    const v = await visitor()
    const r = await v.agent.post('/api/auth/login').send({ email: DEMO.email, password: DEMO.password }).expect(403)
    expect(r.body.error.code).toBe('CSRF')
  })
  it('密碼連錯 5 次鎖定帳號', async () => {
    const v = await visitor()
    for (let i = 0; i < 4; i++) await v.agent.post('/api/auth/login').set('x-csrf-token', v.csrf).send({ email: DEMO.email, password: 'wrong-pass1' }).expect(401)
    const r = await v.agent.post('/api/auth/login').set('x-csrf-token', v.csrf).send({ email: DEMO.email, password: 'wrong-pass1' }).expect(423)
    expect(r.body.error.code).toBe('LOCKED')
  })
  it('註冊 → 驗證 → 登入', async () => {
    const v = await visitor()
    const reg = await v.agent.post('/api/auth/register').set('x-csrf-token', v.csrf)
      .send({ email: 'new@test.dev', password: 'abcd1234', name: '測試', phone: '0912-345-678', agree: true }).expect(201)
    await v.agent.post('/api/auth/verify').set('x-csrf-token', v.csrf).send({ token: reg.body.verifyToken }).expect(200)
    await v.agent.post('/api/auth/login').set('x-csrf-token', v.csrf).send({ email: 'new@test.dev', password: 'abcd1234' }).expect(200)
  })
  it('沒登入不能看我的題本', async () => {
    const v = await visitor()
    await v.agent.get('/api/library').expect(401)
  })
})

describe('購買', () => {
  it('購物車兩本有組合優惠；付款失敗不開通，成功才開通並移出購物車', async () => {
    const v = await loggedIn()
    const cart = await v.agent.get('/api/cart').expect(200)
    expect(cart.body).toMatchObject({ count: 2, subtotal: 300, discount: 30, total: 270 })
    await v.agent.post('/api/checkout').set('x-csrf-token', v.csrf).send({ bookIds: ['m4'], method: 'LINE Pay', invoice: '會員載具', simulateFail: true }).expect(402)
    let lib = await v.agent.get('/api/library').expect(200)
    expect(lib.body.books.map((b: { id: string }) => b.id)).not.toContain('m4')
    await v.agent.post('/api/checkout').set('x-csrf-token', v.csrf).send({ bookIds: ['m4'], method: '信用卡', invoice: '會員載具' }).expect(201)
    lib = await v.agent.get('/api/library').expect(200)
    expect(lib.body.books.map((b: { id: string }) => b.id)).toContain('m4')
    expect((await v.agent.get('/api/cart')).body.count).toBe(1)
  })
  it('兌換代碼只能用一次', async () => {
    const v = await loggedIn()
    await v.agent.post('/api/redeem').set('x-csrf-token', v.csrf).send({ code: 'demo-2026-7k4m' }).expect(200)
    const r = await v.agent.post('/api/redeem').set('x-csrf-token', v.csrf).send({ code: 'DEMO-2026-7K4M' }).expect(409)
    expect(r.body.error.code).toBe('USED_CODE')
  })
})

describe('作答', () => {
  it('模擬測驗交卷前拿不到答案，交卷後可以計分與看解答', async () => {
    const v = await loggedIn()
    const { body: s } = await v.agent.post('/api/attempts').set('x-csrf-token', v.csrf).send({ bookId: 'm3', mode: 'exam' }).expect(201)
    const a = await v.agent.get(`/api/attempts/${s.id}`).expect(200)
    expect(a.body.questions).toHaveLength(100)
    expect(JSON.stringify(a.body.questions)).not.toMatch(/"answer"|"explain"/)
    await v.agent.post(`/api/attempts/${s.id}/check`).set('x-csrf-token', v.csrf).send({ no: 1 }).expect(403)
    await v.agent.get(`/api/attempts/${s.id}/review`).expect(409)
    await v.agent.put(`/api/attempts/${s.id}/answers`).set('x-csrf-token', v.csrf).send({ no: 32, choice: 0 }).expect(200)
    const r = await v.agent.post(`/api/attempts/${s.id}/submit`).set('x-csrf-token', v.csrf).expect(200)
    expect(r.body.result.score).toBeGreaterThanOrEqual(10)
    expect(r.body.result.parts).toHaveLength(4)
    const rv = await v.agent.get(`/api/attempts/${s.id}/review`).expect(200)
    expect(rv.body.questions[0]).toHaveProperty('answer')
  })
  it('練習模式選完可以對答案，對過的題目不能再改', async () => {
    const v = await loggedIn()
    const { body: s } = await v.agent.post('/api/attempts').set('x-csrf-token', v.csrf).send({ bookId: 'p1', mode: 'practice' }).expect(201)
    await v.agent.put(`/api/attempts/${s.id}/answers`).set('x-csrf-token', v.csrf).send({ no: 1, choice: 0 }).expect(200)
    const c = await v.agent.post(`/api/attempts/${s.id}/check`).set('x-csrf-token', v.csrf).send({ no: 1 }).expect(200)
    expect(c.body.review.explain).toBeTruthy()
    await v.agent.put(`/api/attempts/${s.id}/answers`).set('x-csrf-token', v.csrf).send({ no: 1, choice: 1 }).expect(409)
  })
  it('不能作答沒買的題本', async () => {
    const v = await loggedIn()
    await v.agent.post('/api/attempts').set('x-csrf-token', v.csrf).send({ bookId: 'm4', mode: 'exam' }).expect(403)
  })
})
