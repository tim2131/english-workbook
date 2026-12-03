// 依序執行 migrations/ 內尚未套用的 SQL；可重複執行
import { readdir, readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'
import { config } from '../config'
import { exec, pool, q } from './pool'
import { logger } from '../lib/logger'

const here = dirname(fileURLToPath(import.meta.url))
// 開發時在 src/db/migrations，打包後 SQL 會複製到 dist/migrations
const dirs = [join(here, 'migrations')]

async function findDir() {
  for (const d of dirs) {
    try {
      await readdir(d)
      return d
    } catch {
      /* 試下一個 */
    }
  }
  throw new Error('找不到 migrations 資料夾')
}

/** 資料庫不存在時自動建立（可沿用同一個 TiDB 叢集，只要把連線網址最後的資料庫名稱換掉） */
async function ensureDatabase() {
  const url = new URL(config.DATABASE_URL)
  const name = decodeURIComponent(url.pathname.replace(/^\//, ''))
  if (!/^[A-Za-z0-9_]{1,64}$/.test(name)) return
  try {
    await pool.query('SELECT 1')
  } catch (e) {
    if (!['ER_BAD_DB_ERROR', 'ER_DBACCESS_DENIED_ERROR'].includes((e as { code?: string }).code ?? '')) throw e
    url.pathname = '/'
    const conn = await mysql.createConnection({
      uri: url.toString(),
      ssl: config.DB_SSL ? { ca: config.DB_SSL_CA?.replace(/\\n/g, '\n'), rejectUnauthorized: true } : undefined,
      allowPublicKeyRetrieval: !!config.DB_ALLOW_PUBLIC_KEY_RETRIEVAL,
    })
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
    await conn.end()
    logger.info({ database: name }, '已建立資料庫')
  }
}

export async function migrate() {
  await ensureDatabase()
  await exec(
    pool,
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       version VARCHAR(64) NOT NULL PRIMARY KEY,
       applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
     ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  )
  const done = new Set(
    (await q<{ version: string }>(pool, 'SELECT version FROM schema_migrations')).map((r) => r.version),
  )
  const dir = await findDir()
  const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort()
  for (const f of files) {
    if (done.has(f)) continue
    const sql = await readFile(join(dir, f), 'utf8')
    // 去掉註解後依分號切成單句執行（連線關閉了 multipleStatements）
    const statements = sql
      .replace(/^\s*--.*$/gm, '')
      .split(/;\s*$/m)
      .map((s) => s.trim())
      .filter(Boolean)
    for (const s of statements) await exec(pool, s)
    await exec(pool, 'INSERT INTO schema_migrations (version) VALUES (?)', [f])
    logger.info({ migration: f }, '已套用資料庫遷移')
  }
}
