<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { get } from '../lib/api'
import Page from '../components/Page.vue'
interface W { part: number; type: string; total: number; correct: number; rate: number }
const items = ref<W[] | null>(null)
onMounted(async () => (items.value = (await get<{ items: W[] }>('/weak')).items))
</script>
<template>
  <Page title="弱點分析" side="study">
    <div v-if="!items" class="loading"><span class="spin" />分析中…</div>
    <template v-else>
      <p class="tiny" style="margin:0 0 16px">統計所有已交卷的模擬測驗與練習中對過答案的題目，依答對率由低到高排列（至少 3 題才列入）。</p>
      <p v-if="!items.length" class="empty">資料還不夠，完成一回測驗或練習後再來看看。</p>
      <div v-else class="bars" style="margin-bottom:20px">
        <div v-for="w in items" :key="w.part + w.type" class="bar-row">
          <div class="bar-top"><span>{{ w.type }}<span class="tiny" style="margin-left:7px">Part {{ w.part }}</span></span><span class="mono" :style="{ color: w.rate < 60 ? 'var(--flag)' : 'var(--ink-2)' }">{{ w.rate }}%</span></div>
          <div class="bar"><i :style="{ width: w.rate + '%' }" :data-low="w.rate < 60 ? 1 : 0" /></div>
          <span class="tiny">共 {{ w.total }} 題，答對 {{ w.correct }} 題</span></div></div>
      <div v-if="items.length" class="card" style="border-color:var(--key);background:var(--key-soft);margin-bottom:16px">
        <p style="margin:0 0 4px;font-size:13.5px;font-weight:500;color:var(--key)">建議：先加強 Part {{ items[0].part }}「{{ items[0].type }}」</p>
        <p class="tiny" style="margin:0;color:var(--ink-2)">目前答對率 {{ items[0].rate }}%。先看這個題型的解析，再用練習模式做同類題目。</p></div>
      <div style="display:flex"><RouterLink class="btn" to="/library">開始針對練習</RouterLink></div>
    </template>
  </Page>
</template>
