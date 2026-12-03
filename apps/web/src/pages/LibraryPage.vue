<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { get } from '../lib/api'
import { md } from '../lib/format'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
interface Lib { id: string; name: string; kind: string; qcount: number; minutes: number; current: { id: number; mode: string; answered: number; deadlineAt: string | null } | null; last: { id: number; mode: string; score: number | null; correct: number; total: number; submittedAt: string } | null; attempts: number }
const books = ref<Lib[] | null>(null)
onMounted(async () => (books.value = (await get<{ books: Lib[] }>('/library')).books))
const remain = (iso: string | null) => (iso ? Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 60000)) : 0)
</script>
<template>
  <Page title="我的題本" side="study">
    <div v-if="!books" class="loading"><span class="spin" />載入中…</div>
    <template v-else>
      <p class="eyebrow" style="margin:0 0 10px">進行中</p>
      <div v-if="books.some((b) => b.current)" class="list">
        <RouterLink v-for="b in books.filter((x) => x.current)" :key="b.id" class="row" :to="`/attempts/${b.current!.id}`">
          <span class="row-l"><span class="a">{{ b.name }}</span><span class="b">已作答 {{ b.current!.answered }}/{{ b.qcount }} · {{ b.current!.mode === 'exam' ? `剩約 ${remain(b.current!.deadlineAt)} 分鐘` : '練習模式' }}</span></span>
          <span style="display:flex;align-items:center;gap:8px"><span class="chip i">繼續</span><span style="color:var(--ink-3)"><Icon n="chev" /></span></span></RouterLink></div>
      <p v-else class="empty">沒有進行中的作答</p>

      <p class="eyebrow" style="margin:20px 0 10px">我的題本（{{ books.length }} 本）</p>
      <div class="list">
        <RouterLink v-for="b in books" :key="b.id" class="row" :to="`/library/${b.id}/start`">
          <span class="row-l"><span class="a">{{ b.name }}</span>
            <span class="b">{{ b.kind }} · {{ b.qcount }} 題 · 已作答 {{ b.attempts }} 次<template v-if="b.last"> · 最近 {{ b.last.score != null ? b.last.score + ' 分' : `${b.last.correct}/${b.last.total} 題` }}（{{ md(b.last.submittedAt) }}）</template></span></span>
          <span style="display:flex;align-items:center;gap:8px"><span class="chip n">{{ b.current ? '進行中' : b.attempts ? '重做' : '開始' }}</span><span style="color:var(--ink-3)"><Icon n="chev" /></span></span></RouterLink></div>

      <p class="eyebrow" style="margin:20px 0 10px">已完成</p>
      <div v-if="books.some((b) => b.last)" class="list">
        <RouterLink v-for="b in books.filter((x) => x.last)" :key="'l' + b.id" class="row" :to="`/attempts/${b.last!.id}/result`">
          <span class="row-l"><span class="a">{{ b.name }}</span><span class="b">{{ b.last!.score != null ? b.last!.score + ' 分' : `答對 ${b.last!.correct}/${b.last!.total}` }} · {{ md(b.last!.submittedAt) }}</span></span><span style="color:var(--ink-3)"><Icon n="chev" /></span></RouterLink></div>
      <p v-else class="empty">還沒有完成的作答</p>
      <div style="display:flex;gap:9px;margin-top:18px"><RouterLink class="btn out" to="/history">使用紀錄</RouterLink><RouterLink class="btn" to="/store">購買更多題本</RouterLink></div>
    </template>
  </Page>
</template>
