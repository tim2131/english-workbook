<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ApiError, get } from '../lib/api'
import { money, ymdhm } from '../lib/format'
import Page from '../components/Page.vue'
interface O { orderNo: string; status: string; method: string; invoice: string; subtotal: number; discount: number; total: number; createdAt: string; items: { id: string; name: string; price: number }[] }
const route = useRoute()
const o = ref<O | null>(null)
const err = ref('')
onMounted(async () => { try { o.value = (await get<{ order: O }>(`/orders/${route.params.no}`)).order } catch (e) { err.value = e instanceof ApiError ? e.message : '載入失敗' } })
</script>
<template>
  <Page title="訂單明細" side="member">
    <p v-if="err" class="empty">{{ err }}</p>
    <div v-else-if="!o" class="loading"><span class="spin" />載入中…</div>
    <template v-else>
      <div class="card" style="margin-bottom:16px">
        <p class="eyebrow" style="margin:0 0 10px">訂單 {{ o.orderNo }}</p>
        <div v-for="i in o.items" :key="i.id" style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:8px"><span>{{ i.name }}</span><span class="mono">{{ money(i.price) }}</span></div>
        <div v-if="o.discount" style="display:flex;justify-content:space-between;font-size:13px;color:var(--ink-2);margin-bottom:8px"><span>組合優惠</span><span class="mono">− {{ money(o.discount) }}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:700;padding-top:10px;border-top:1px solid var(--line-2)"><span>{{ o.status === 'paid' ? '實付金額' : '應付金額' }}</span><span class="mono">{{ money(o.total) }}</span></div></div>
      <div v-for="[a, b] in [['付款方式', o.method === '信用卡' ? '信用卡 •••• 4821' : o.method], ['建立時間', ymdhm(o.createdAt)], ['發票', o.invoice + (o.status === 'paid' ? ' · 已開立（示範）' : '')], ['狀態', o.status === 'paid' ? '已付款，題本已開通' : '付款未完成，題本未開通']]" :key="a" class="card" style="padding:12px 15px;margin-bottom:10px">
        <p class="tiny" style="margin:0 0 2px">{{ a }}</p><p style="margin:0;font-size:14.5px">{{ b }}</p></div>
      <div style="display:flex;gap:9px;margin-top:12px"><RouterLink class="btn out" :to="{ path: '/feedback', query: { order: o.orderNo } }">訂單問題回報</RouterLink><RouterLink v-if="o.status === 'paid'" class="btn" to="/library">前往我的題本</RouterLink><RouterLink v-else class="btn" to="/cart">重新付款</RouterLink></div>
    </template>
  </Page>
</template>
