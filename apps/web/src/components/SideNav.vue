<script setup lang="ts">
// 桌機左側導覽（寬度 ≥ 1100 才顯示，取代手機的品牌列 Logo 與底部分頁）
// 考生：首頁／購買題本／我的題本／會員中心＋快速入口；管理者、補習班：各自的功能清單
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useSession } from '../stores/session'
import { HOME, ROLE_NAME, SIDE } from '../lib/nav'
import Icon from './Icon.vue'
import Logo from './Logo.vue'
const route = useRoute()
const s = useSession()
const MAIN = [
  { k: 'home', to: '/', icon: 'tHome', label: '首頁' },
  { k: 'store', to: '/store', icon: 'tStore', label: '購買題本' },
  { k: 'books', to: '/library', icon: 'tBook', label: '我的題本' },
  { k: 'member', to: '/member', icon: 'tUser', label: '會員中心' },
] as const
const QUICK = [
  { n: 'cart', to: '/cart', icon: 'cart', label: '購物車' },
  { n: 'redeem', to: '/redeem', icon: 'plus', label: '兌換代碼' },
  { n: 'weak', to: '/weak', icon: 'bolt', label: '弱點分析' },
  { n: 'history', to: '/history', icon: 'clock', label: '使用紀錄' },
] as const
// 子頁面也點亮所屬分頁；快速入口自己是當前頁時，主分頁不重複點亮
const quickOn = computed(() => QUICK.some((q) => q.n === route.name))
const initial = computed(() => s.me?.name.slice(0, 1) ?? '')
const staff = computed(() => (s.me && s.role !== 'member' ? s.role : null))
const groups = computed(() => (staff.value ? SIDE[staff.value] : []))
const sub = computed(() => (staff.value === 'admin' ? 'ADMIN CONSOLE' : staff.value === 'partner' ? 'PARTNER PORTAL' : 'ENGLISH WORKBOOK'))
const badge = (b?: string) => (b === 'feedback' ? s.fbPending : 0)
</script>
<template>
  <nav class="sidenav" aria-label="主要導覽">
    <RouterLink :to="HOME[s.role]" class="sn-brand" aria-label="英語題本 首頁">
      <span class="sn-mk"><Logo :size="30" /></span>
      <span class="sn-tx"><b>英語題本</b><span>{{ sub }}</span></span>
    </RouterLink>
    <template v-if="staff">
      <p v-if="staff === 'partner' && s.me?.channel" class="sn-org"><Icon n="school" />{{ s.me.channel }}</p>
      <template v-for="(g, gi) in groups" :key="gi">
        <p v-if="g.label" class="sn-lb">{{ g.label }}</p>
        <div class="sn-grp">
          <RouterLink v-for="t in g.items" :key="t.k" :to="t.to" class="sn-it" :aria-current="route.meta.nav === t.k ? 'page' : undefined">
            <Icon :n="t.icon" /><span>{{ t.label }}</span>
            <em v-if="badge(t.badge)" class="sn-bd">{{ badge(t.badge) }}</em>
          </RouterLink>
        </div>
      </template>
    </template>
    <template v-else>
      <div class="sn-grp">
        <RouterLink v-for="t in MAIN" :key="t.k" :to="t.to" class="sn-it" :aria-current="!quickOn && route.meta.tab === t.k ? 'page' : undefined">
          <Icon :n="t.icon" /><span>{{ t.label }}</span>
        </RouterLink>
      </div>
      <p class="sn-lb">快速入口</p>
      <div class="sn-grp">
        <RouterLink v-for="q in QUICK" :key="q.n" :to="q.to" class="sn-it sm" :aria-current="route.name === q.n ? 'page' : undefined">
          <Icon :n="q.icon" /><span>{{ q.label }}</span>
          <em v-if="q.n === 'cart' && s.cartCount" class="sn-bd">{{ s.cartCount }}</em>
        </RouterLink>
      </div>
    </template>
    <div class="sn-sp" />
    <RouterLink v-if="s.me" :to="staff ? `/${staff}/account` : '/account'" class="sn-me" :aria-current="route.meta.nav === 'account' ? 'page' : undefined">
      <span class="avatar">{{ initial }}</span>
      <span class="sn-mt"><b>{{ s.me.name }}</b><span>{{ staff ? ROLE_NAME[staff] + '・' + s.me.email : s.me.email }}</span></span>
      <Icon n="chev" />
    </RouterLink>
    <RouterLink v-else to="/login" class="sbtn" style="margin:0">登入／註冊</RouterLink>
  </nav>
</template>
