<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSession } from '../stores/session'
import Icon from './Icon.vue'
import Logo from './Logo.vue'
import { HOME, ROLE_NAME } from '../lib/nav'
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
    // 後台的「更多」只是手機的入口頁，桌機左側導覽已經列出全部功能，麵包屑跳過它
    if (r.name !== 'adminMore') out.unshift({ title: r.meta.title, to: r.fullPath })
    const b = r.meta.back
    to = !r.meta.depth || !b ? null : typeof b === 'function' ? b(r as unknown as typeof route) : b
  }
  return out
})
const hello = computed(() => {
  const h = new Date().getHours()
  return (h < 11 ? '早安' : h < 18 ? '午安' : '晚安') + (s.me ? '，' + s.me.name : '')
})
const staff = computed(() => (s.me && s.role !== 'member' ? s.role : null))
const brand = computed(() => (staff.value === 'admin' ? '管理後台' : staff.value === 'partner' ? '補習班專區' : ''))
const today = new Date().toLocaleDateString('zh-TW', { month: 'long', day: 'numeric', weekday: 'long' })
</script>
<template>
  <div class="brandbar">
    <button v-if="back" aria-label="返回" :class="{ 'bb-mo': back === '/admin/more' }" @click="router.push(back)"><Icon n="back" /></button>
    <span v-else class="sp" />
    <span class="sp" />
    <RouterLink :to="HOME[s.role]" class="nm" style="display:inline-flex;align-items:center;justify-content:center;gap:7px;color:#fff;text-decoration:none">
      <span style="display:inline-flex;color:#fff"><Logo :size="21" /></span>英語題本<em v-if="brand" class="bb-tag">{{ brand }}</em>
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
    <template v-if="staff">
      <!-- 桌機：右上角顯示目前身分 -->
      <span class="bb-role"><Icon :n="staff === 'admin' ? 'gauge' : 'school'" />{{ staff === 'partner' && s.me?.channel ? s.me.channel : ROLE_NAME[staff] }}</span>
      <button v-if="staff === 'admin'" aria-label="問題回饋" style="position:relative" @click="router.push('/admin/feedback?status=pending')">
        <Icon n="message" /><span v-if="s.fbPending" class="bb-badge">{{ s.fbPending }}</span>
      </button>
      <span v-else class="sp" />
      <button class="bb-user" aria-label="帳號設定" @click="router.push(`/${staff}/account`)"><Icon n="user" /></button>
    </template>
    <template v-else>
      <button aria-label="購物車" style="position:relative" @click="router.push(s.me ? '/cart' : '/login')">
        <Icon n="cart" />
        <span v-if="s.cartCount" class="bb-badge">{{ s.cartCount }}</span>
      </button>
      <button class="bb-user" aria-label="會員中心" @click="router.push(s.me ? '/member' : '/login')"><Icon n="user" /></button>
    </template>
  </div>
</template>
