// 管理者在示範環境的修改：題本、題目的覆寫只存在自己的沙盒，查詢時用衍生資料表合併
import mysql from 'mysql2/promise'
import { pool, q } from '../db/pool'

const SBX_RE = /^[A-Za-z0-9_-]{22}$/
const esc = (sbx: string) => {
  if (!SBX_RE.test(sbx)) throw new Error('bad sandbox id')
  return mysql.escape(sbx)
}
/** 題本（含這個沙盒的覆寫）：欄位與 books 相同，另外多 edited_at */
export const B = (sbx: string) =>
  `(SELECT b.id, b.kind, b.qcount, b.minutes, b.sort, b.points, b.parts, b.skin,
     COALESCE(o.name, b.name) AS name, COALESCE(o.price, b.price) AS price, COALESCE(o.on_sale, b.on_sale) AS on_sale,
     COALESCE(o.intro, b.intro) AS intro, o.updated_at AS edited_at
   FROM books b LEFT JOIN book_overrides o ON o.book_id = b.id AND o.sandbox_id = ${esc(sbx)})`
/** 題目（含這個沙盒的覆寫） */
export const Q = (sbx: string) =>
  `(SELECT x.id, x.book_id, x.no, x.group_id, x.part, x.qtype, x.audio, x.options_zh,
     COALESCE(o.prompt, x.prompt) AS prompt, COALESCE(o.options, x.options) AS options, COALESCE(o.answer, x.answer) AS answer,
     COALESCE(o.explain_zh, x.explain_zh) AS explain_zh, o.updated_at AS edited_at
   FROM questions x LEFT JOIN question_overrides o ON o.question_id = x.id AND o.sandbox_id = ${esc(sbx)})`
/** 由使用者找出所屬沙盒 */
export const sbxOf = async (userId: number) => ((await q(pool, 'SELECT sandbox_id FROM users WHERE id = ?', [userId]))[0]?.sandbox_id as string) ?? ''
