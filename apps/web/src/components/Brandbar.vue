<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSession } from '../stores/session'
import Icon from './Icon.vue'
import Logo from './Logo.vue'
const route = useRoute()
const router = useRouter()
const s = useSession()
const back = computed(() => {
  const b = route.meta.back
  if (!b) return null
  if (typeof b === 'function') return b(route)
  // 從其他頁帶 ?from= 進來時，返回原頁
  return typeof route.query.from === 'string' && route.query.from.startsWith('/') ? route.query.from : b
})
// 桌機頂列：麵包屑（沿著「返回」一路往上找，最多三層）；第一層頁面改顯示問候
const crumbs = computed(() => {
  if (!route.meta.depth) return []
  const out: { title: string; to?: string }[] = [{ title: route.meta.title }]
  let to = back.value
  for (let i = 0; to && i < 3; i++) {
    const r = router.resolve(to)
    if (!r.matched.length) break
    out.unshift({ title: r.meta.title, to: r.fullPath })
    const b = r.meta.back
    to = !r.meta.depth || !b ? null : typeof b === 'function' ? b(r as unknown as typeof route) : b
  }
  return out
})
const hello = computed(() => {
  const h = new Date().getHours()
  return (h < 11 ? '早安' : h < 18 ? '午安' : '晚安') + (s.me ? '，' + s.me.name : '')
})
const today = new Date().toLocaleDateString('zh-TW', { month: 'long', day: 'numeric', weekday: 'long' })
</script>
<template>
  <div class="brandbar">
    <button v-if="back" aria-label="返回" @click="router.push(back)"><Icon n="back" /></button>
    <span v-else class="sp" />
    <span class="sp" />
    <RouterLink to="/" class="nm" style="display:inline-flex;align-items:center;justify-content:center;gap:7px;color:#fff;text-decoration:none">
      <span style="display:inline-flex;color:#fff"><Logo :size="21" /></span>英語題本
    </RouterLink>
    <!-- 桌機才顯示：麵包屑或問候 -->
    <nav v-if="crumbs.length" class="bb-crumb" aria-label="目前位置">
      <template v-for="(c, i) in crumbs" :key="i">
        <RouterLink v-if="c.to" :to="c.to">{{ c.title }}</RouterLink>
        <b v-else aria-current="page">{{ c.title }}</b>
        <Icon v-if="i < crumbs.length - 1" n="chev" />
      </template>
    </nav>
    <p v-else class="bb-crumb"><b>{{ s.me ? hello : route.meta.title }}</b><span v-if="s.me" class="bb-date">{{ today }}</span></p>
    <button aria-label="購物車" style="position:relative" @click="router.push(s.me ? '/cart' : '/login')">
      <Icon n="cart" />
      <span v-if="s.cartCount" class="bb-badge">{{ s.cartCount }}</span>
    </button>
    <button class="bb-user" aria-label="會員中心" @click="router.push(s.me ? '/member' : '/login')"><Icon n="user" /></button>
  </div>
</template>
