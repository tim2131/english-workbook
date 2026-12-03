import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    // 開發時把 /api 轉給後端，前後端同網域（cookie、CSRF 與正式環境一致）
    proxy: { '/api': 'http://localhost:4100' },
  },
  build: { target: 'es2020', chunkSizeWarningLimit: 700 },
})
