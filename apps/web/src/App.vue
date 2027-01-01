<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSession } from './stores/session'
import Brandbar from './components/Brandbar.vue'
import Tabbar from './components/Tabbar.vue'
import Splash from './components/Splash.vue'
import SideNav from './components/SideNav.vue'
import AuthArt from './components/AuthArt.vue'

const s = useSession()
const route = useRoute()
const router = useRouter()
// 啟動畫面：每次開啟 App 只出現一次
const seen = (() => { try { return sessionStorage.getItem('ewb-splash') === '1' } catch { return false } })()
const splash = ref(!seen)
const transition = ref('fade')

// 轉場方向：同一個分頁裡往深一層 → 由右推入；往淺一層 → 推回；換分頁 → 淡入
router.beforeResolve((to, from) => {
  if (!from.matched.length) transition.value = 'fade'
  else if (to.meta.tab !== from.meta.tab) transition.value = 'fade'
  else if (to.meta.depth > from.meta.depth) transition.value = 'push'
  else if (to.meta.depth < from.meta.depth) transition.value = 'back'
  else transition.value = 'fade'
})
onMounted(() => { if (splash.value) setTimeout(() => { splash.value = false; try { sessionStorage.setItem('ewb-splash', '1') } catch { /* 無痕模式 */ } }, 1400) })
const fs = computed(() => ({ 小: 'fs-small', 標準: '', 大: 'fs-large' })[s.me?.prefs.fontSize ?? '標準'])
// 同一頁換參數（例如解答換題）不重建整頁
// 桌機：登入／註冊流程用左右分割版面（左邊品牌主視覺），其他頁面用左側導覽
const AUTH = ['login', 'register', 'registerDone', 'verify', 'forgot', 'forgotSent', 'reset']
const authLayout = computed(() => AUTH.includes(String(route.name)))
const pageKey = (r: typeof route) => r.name === 'attempt' || r.name === 'review' ? String(r.name) + r.params.id : r.fullPath.split('?')[0]
</script>

<template>
  <div class="app" :class="[fs, { narrow: route.meta.narrow, authl: authLayout, focus: route.name === 'attempt' }]">
    <Transition name="fade">
      <Splash v-if="splash" style="position:absolute;inset:0;z-index:80" />
    </Transition>
    <AuthArt v-if="authLayout" />
    <SideNav v-else />
    <Brandbar />
    <main class="stack">
      <RouterView v-slot="{ Component, route: r }">
        <Transition :name="transition">
          <component :is="Component" :key="pageKey(r)" />
        </Transition>
      </RouterView>
    </main>
    <Tabbar />
    <Transition name="toast">
      <div v-if="s.toast" :key="s.toast.id" class="toast" :class="{ err: s.toast.err }" role="status">{{ s.toast.text }}</div>
    </Transition>
  </div>
</template>
