// npm run db:setup：建立／更新資料表並寫入題庫
import { migrate } from './migrate'
import { pool } from './pool'
import { logger } from '../lib/logger'
import { syncContent } from '../services/content'

migrate()
  .then(() => syncContent())
  .then(() => {
    logger.info('資料庫已是最新版本')
    return pool.end()
  })
  .catch((e) => {
    logger.error(e)
    process.exit(1)
  })
