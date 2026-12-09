import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    // 開發時把 /api 轉給後端，前後端同網域（cookie、CSRF 與正式環境一致）
    proxy: { '/api': { target: process.env.API_URL ?? 'http://localhost:4100', changeOrigin: true } },
    // Docker 掛載 Windows／macOS 資料夾時收不到檔案變更通知，改用輪詢
    watch: process.env.DOCKER_POLL ? { usePolling: true, interval: 300 } : undefined,
  },
  build: { target: 'es2020', chunkSizeWarningLimit: 700 },
})
