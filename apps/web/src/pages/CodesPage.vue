<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { get } from '../lib/api'
import { md } from '../lib/format'
import Page from '../components/Page.vue'
interface C { code: string; issuer: string; usedAt: string; bookName: string }
const list = ref<C[] | null>(null)
onMounted(async () => (list.value = (await get<{ codes: C[] }>('/codes')).codes))
</script>
<template>
  <Page title="代碼使用紀錄" side="member">
    <div v-if="!list" class="loading"><span class="spin" />載入中…</div>
    <div v-else-if="list.length" class="list">
      <RouterLink v-for="c in list" :key="c.code" class="row" to="/library"><span class="row-l"><span class="a">{{ c.bookName }}</span><span class="b">{{ md(c.usedAt) }} 兌換 · {{ c.issuer }} · 代碼 {{ c.code }}</span></span><span class="chip d">已開通</span></RouterLink></div>
    <p v-else class="empty">還沒有兌換紀錄</p>
    <div style="display:flex;margin-top:18px"><RouterLink class="btn" to="/redeem">兌換新代碼</RouterLink></div>
  </Page>
</template>
