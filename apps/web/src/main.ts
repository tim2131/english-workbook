import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import { setUnauthorizedHandler } from './lib/api'
import { useSession } from './stores/session'
import './styles/palette.css'
import './styles/design.css'
import './styles/app.css'
import './styles/desktop.css'
import './styles/admin.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)
setUnauthorizedHandler(() => {
  const s = useSession()
  s.me = null
  s.say('登入已逾時，請重新登入', true)
  router.replace({ path: '/login', query: { next: router.currentRoute.value.fullPath } })
})
app.mount('#app')

// PWA：註冊 Service Worker（只在正式環境，開發時避免快取干擾）
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
