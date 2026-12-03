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
</script>
<template>
  <div class="brandbar">
    <button v-if="back" aria-label="返回" @click="router.push(back)"><Icon n="back" /></button>
    <span v-else class="sp" />
    <span class="sp" />
    <RouterLink to="/" class="nm" style="display:inline-flex;align-items:center;justify-content:center;gap:7px;color:#fff;text-decoration:none">
      <span style="display:inline-flex;color:#fff"><Logo :size="21" /></span>英語題本
    </RouterLink>
    <button aria-label="購物車" style="position:relative" @click="router.push(s.me ? '/cart' : '/login')">
      <Icon n="cart" />
      <span v-if="s.cartCount" style="position:absolute;top:2px;right:1px;min-width:15px;height:15px;border-radius:9px;background:var(--wrong);color:#fff;font-size:9.5px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 3px;line-height:1">{{ s.cartCount }}</span>
    </button>
    <button aria-label="會員中心" @click="router.push(s.me ? '/member' : '/login')"><Icon n="user" /></button>
  </div>
</template>
