// 題庫：程式碼裡的題目資料 → 資料庫。內容有變動（雜湊不同）才重寫，可重複執行
import { createHash } from 'node:crypto'
import { PARTS, type Book } from '@ewb/shared'
import { m3 } from '../db/content/m3'
import { m4 } from '../db/content/m4'
import { p1 } from '../db/content/p1'
import { p2 } from '../db/content/p2'
import type { BookContent } from '../db/content/types'
import { exec, pool, q, tx } from '../db/pool'
import { logger } from '../lib/logger'

export const BOOKS: BookContent[] = [m3, m4, p1, p2]

export const DIRECTIONS: Record<number, string> = {
  1: 'For each question, you will hear four statements about a picture. Choose the statement that best describes what you see in the picture.',
  2: 'You will hear a question or statement and three responses. Choose the best response to the question or statement.',
  3: 'You will hear some conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation.',
  4: 'You will hear some talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk.',
  5: 'A word or phrase is missing in each of the sentences below. Choose the answer that best completes the sentence.',
}
const L = ['A', 'B', 'C', 'D']

/** 題號由題組順序依序編號；同時算出每個 Part 的範圍 */
export function flatten(b: BookContent) {
  let no = 0
  const groups = b.groups.map((g, gi) => ({
    seq: gi + 1,
    part: g.part,
    scene: g.scene ?? null,
    script: g.script ?? null,
    qs: g.qs.map((qq) => {
      no++
      // 聽力 Part 1、2 的題目與選項都用聽的：把要朗讀的文字存起來給前端語音播放
      const audio =
        g.part === 1
          ? qq.o.map((o, i) => `${L[i]}. ${o}`).join(' ')
          : g.part === 2
            ? `${g.ask} ${qq.o.map((o, i) => `${L[i]}. ${o}`).join(' ')}`
            : null
      const prompt = g.part === 2 ? g.ask! : (qq.p ?? null)
      return { no, part: g.part, t: qq.t, prompt, audio, o: qq.o, a: qq.a, x: qq.x }
    }),
  }))
  const parts: Book['parts'] = []
  for (const g of groups)
    for (const qq of g.qs) {
      const last = parts[parts.length - 1]
      const name = PARTS.find((p) => p.id === qq.part)!.name
      if (last && last.name === name) {
        last.to = qq.no
        last.count++
      } else parts.push({ name, from: qq.no, to: qq.no, count: 1 })
    }
  return { groups, parts, count: no }
}

const hash = createHash('sha256').update(JSON.stringify(BOOKS)).digest('hex').slice(0, 32)

export async function syncContent() {
  const [row] = await q<{ v: string }>(pool, "SELECT v FROM app_meta WHERE k = 'content'")
  if (row?.v === hash) return false
  await tx(async (conn) => {
    for (const b of BOOKS) {
      const f = flatten(b)
      await exec(
        conn,
        `INSERT INTO books (id, name, kind, qcount, minutes, price, on_sale, sort, intro, points, parts, skin)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name), kind = VALUES(kind), qcount = VALUES(qcount), minutes = VALUES(minutes),
           price = VALUES(price), on_sale = VALUES(on_sale), sort = VALUES(sort), intro = VALUES(intro),
           points = VALUES(points), parts = VALUES(parts), skin = VALUES(skin)`,
        [b.id, b.name, b.kind, f.count, b.minutes, b.price, b.onSale ? 1 : 0, b.sort, b.intro, JSON.stringify(b.points), JSON.stringify(f.parts), JSON.stringify(b.skin)],
      )
      await exec(conn, 'DELETE FROM qgroups WHERE book_id = ?', [b.id])
      for (const g of f.groups) {
        const r = await exec(conn, 'INSERT INTO qgroups (book_id, seq, part, scene, directions, script) VALUES (?, ?, ?, ?, ?, ?)', [
          b.id, g.seq, g.part, g.scene, DIRECTIONS[g.part], g.script,
        ])
        const rows = g.qs.map((qq) => [b.id, qq.no, r.insertId, qq.part, qq.t, qq.prompt, qq.audio, JSON.stringify(qq.o), null, qq.a, qq.x])
        await exec(conn, 'INSERT INTO questions (book_id, no, group_id, part, qtype, prompt, audio, options, options_zh, answer, explain_zh) VALUES ?', [rows])
      }
    }
    await exec(conn, "INSERT INTO app_meta (k, v) VALUES ('content', ?) ON DUPLICATE KEY UPDATE v = VALUES(v)", [hash])
  })
  logger.info({ books: BOOKS.length }, '題庫已更新')
  return true
}
