<script setup lang="ts">
// 手機底部四格分頁：依登入身分切換（考生／管理者／補習班）
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSession } from '../stores/session'
import { TABS } from '../lib/nav'
import Icon from './Icon.vue'
const route = useRoute()
const router = useRouter()
const s = useSession()
const tabs = computed(() => TABS[route.meta.role ?? (s.me ? s.role : 'member')])
</script>
<template>
  <nav class="tabbar" aria-label="主要導覽">
    <button v-for="t in tabs" :key="t.k" :aria-current="route.meta.tab === t.k" @click="router.push(t.to)">
      <span style="position:relative;display:inline-flex"><Icon :n="t.icon" /><i v-if="t.k === 'a-more' && s.fbPending" class="tb-dot" /></span><span>{{ t.label }}</span>
    </button>
  </nav>
</template>
