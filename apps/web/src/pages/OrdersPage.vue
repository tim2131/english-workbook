<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { get } from '../lib/api'
import { md, money } from '../lib/format'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
interface O { orderNo: string; status: string; method: string; total: number; createdAt: string; names: string }
const list = ref<O[] | null>(null)
onMounted(async () => (list.value = (await get<{ orders: O[] }>('/orders')).orders))
</script>
<template>
  <Page title="購買紀錄" side="member">
    <div v-if="!list" class="loading"><span class="spin" />載入中…</div>
    <div v-else-if="list.length" class="list">
      <RouterLink v-for="o in list" :key="o.orderNo" class="row" :to="`/orders/${o.orderNo}`">
        <span class="row-l"><span class="a">{{ o.names }}</span><span class="b">{{ md(o.createdAt) }} · {{ money(o.total) }} · {{ o.method }}</span></span>
        <span style="display:flex;align-items:center;gap:8px"><span class="chip" :class="o.status === 'paid' ? 'd' : 'w'">{{ o.status === 'paid' ? '已付款' : '未完成' }}</span><span style="color:var(--ink-3)"><Icon n="chev" /></span></span></RouterLink></div>
    <p v-else class="empty">還沒有購買紀錄</p>
    <p class="tiny" style="margin-top:14px">用代碼兌換的題本請到「代碼紀錄」查看。</p>
  </Page>
</template>
