<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import Icon from './Icon.vue'
const route = useRoute()
const router = useRouter()
const TABS = [
  { k: 'home', to: '/', icon: 'tHome', label: '首頁' },
  { k: 'store', to: '/store', icon: 'tStore', label: '購買題本' },
  { k: 'books', to: '/library', icon: 'tBook', label: '我的題本' },
  { k: 'member', to: '/member', icon: 'tUser', label: '會員中心' },
] as const
</script>
<template>
  <nav class="tabbar" aria-label="主要導覽">
    <button v-for="t in TABS" :key="t.k" :aria-current="route.meta.tab === t.k" @click="router.push(t.to)">
      <Icon :n="t.icon" /><span>{{ t.label }}</span>
    </button>
  </nav>
</template>
