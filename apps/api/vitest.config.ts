import { defineConfig } from 'vitest/config'
export default defineConfig({
  test: {
    env: { NODE_ENV: 'test', DATABASE_URL: process.env.TEST_DATABASE_URL ?? 'mysql://ewb:ewb@127.0.0.1:3306/ewb_test' },
    testTimeout: 30000,
    hookTimeout: 60000,
    fileParallelism: false,
  },
})
