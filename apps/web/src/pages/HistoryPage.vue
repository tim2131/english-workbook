<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { get } from '../lib/api'
import { md } from '../lib/format'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
interface H { id: number; mode: string; status: string; bookName: string; qcount: number; answered: number; startedAt: string; submittedAt: string | null; score: number | null; correct: number | null; total: number | null }
const list = ref<H[] | null>(null)
onMounted(async () => (list.value = (await get<{ history: H[] }>('/history')).history))
const exams = computed(() => (list.value ?? []).filter((h) => h.mode === 'exam' && h.score != null).slice().reverse())
</script>
<template>
  <Page title="使用紀錄" side="study">
    <div v-if="!list" class="loading"><span class="spin" />載入中…</div>
    <template v-else>
      <p class="tiny" style="margin:0 0 16px">同一本題本可重複作答，每次紀錄分開保存。</p>
      <div v-if="list.length" class="list">
        <RouterLink v-for="h in list" :key="h.id" class="row" :to="h.status === 'submitted' ? `/attempts/${h.id}/result` : `/attempts/${h.id}`">
          <span class="row-l"><span class="a">{{ h.bookName }}<span v-if="h.score != null" class="mono" style="color:var(--key);margin-left:8px">{{ h.score }} 分</span></span>
            <span class="b">{{ md(h.startedAt) }} · {{ h.mode === 'exam' ? '模擬測驗' : '練習' }} · {{ h.status === 'submitted' ? (h.score != null ? `答對 ${h.correct}/${h.total}` : `答對 ${h.correct}/${h.answered}`) : `進行中 ${h.answered}/${h.qcount}` }}</span></span>
          <span style="color:var(--ink-3)"><Icon n="chev" /></span></RouterLink></div>
      <p v-else class="empty">還沒有作答紀錄</p>
      <div v-if="exams.length >= 1" class="card" style="margin-top:20px"><p class="eyebrow" style="margin:0 0 14px">模擬測驗成績趨勢</p>
        <div class="bars"><div v-for="(h, i) in exams" :key="h.id" class="bar-row"><div class="bar-top"><span>第 {{ i + 1 }} 次 · {{ h.bookName }}</span><span class="mono">{{ h.score }}</span></div>
          <div class="bar"><i :style="{ width: ((h.score ?? 0) / 990) * 100 + '%' }" /></div></div></div></div>
    </template>
  </Page>
</template>
