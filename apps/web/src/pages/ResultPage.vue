<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { AttemptResult } from '@ewb/shared'
import { ApiError, get, post } from '../lib/api'
import { minutes, ymd } from '../lib/format'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
const route = useRoute()
const router = useRouter()
const s = useSession()
const r = ref<AttemptResult | null>(null)
const err = ref('')
onMounted(async () => {
  try { r.value = (await get<{ result: AttemptResult }>(`/attempts/${route.params.id}/result`)).result } catch (e) { err.value = e instanceof ApiError ? e.message : '載入失敗' }
})
const pct = (c: number, t: number) => (t ? Math.round((c / t) * 100) : 0)
const weakest = computed(() => r.value?.types.find((t) => t.total >= 2 && pct(t.correct, t.total) < 70) ?? null)
async function retry() {
  try {
    const x = await post<{ id: number }>('/attempts', { bookId: r.value!.bookId, mode: r.value!.mode })
    router.push(`/attempts/${x.id}`)
  } catch (e) { s.say(e instanceof ApiError ? e.message : '無法開始', true) }
}
</script>
<template>
  <Page :title="r ? (r.mode === 'exam' ? `${r.bookName.replace('全真模擬測驗 ', '')}成績` : '練習完成') : undefined" side="study">
    <p v-if="err" class="empty">{{ err }}</p>
    <div v-else-if="!r" class="loading"><span class="spin" />計算成績中…</div>
    <div v-else class="fade-in">
      <div class="score">
        <template v-if="r.score != null">
          <span class="eyebrow">換算總分（滿分 990）</span><span class="v">{{ r.score }}</span>
          <span class="tiny">答對 {{ r.correct }}/{{ r.total }} 題<template v-if="r.previousScore != null">　·　較上一次 <b :style="{ color: r.score >= r.previousScore ? 'var(--right)' : 'var(--wrong)' }">{{ r.score >= r.previousScore ? '+' : '' }}{{ r.score - r.previousScore }}</b></template></span>
        </template>
        <template v-else>
          <span class="eyebrow">{{ r.bookName }}</span>
          <span class="v" style="font-size:44px">{{ r.correct }}<span style="font-size:22px;color:var(--ink-3)"> / {{ r.total }}</span></span>
          <span class="tiny">答對率 {{ pct(r.correct, r.answered || r.total) }}%（已練習 {{ r.answered }} 題）　·　用時 {{ minutes(r.durationSec) }}</span>
        </template>
        <span class="tiny">{{ ymd(r.submittedAt) }} 交卷</span>
      </div>
      <div class="card" style="margin-bottom:18px">
        <p class="eyebrow" style="margin:0 0 14px">分項表現</p>
        <div class="bars"><div v-for="p in r.parts" :key="p.part" class="bar-row">
          <div class="bar-top"><span>{{ p.name }}</span><span class="mono" :style="{ color: pct(p.correct, p.total) < 60 ? 'var(--flag)' : 'var(--ink-2)' }">{{ pct(p.correct, p.total) }}%（{{ p.correct }}/{{ p.total }}）</span></div>
          <div class="bar"><i :style="{ width: pct(p.correct, p.total) + '%' }" :data-low="pct(p.correct, p.total) < 60 ? 1 : 0" /></div></div></div></div>
      <div class="card" style="margin-bottom:18px">
        <p class="eyebrow" style="margin:0 0 14px">題型答對率（由低到高）</p>
        <div class="bars"><div v-for="t in r.types.slice(0, 6)" :key="t.part + t.type" class="bar-row">
          <div class="bar-top"><span>{{ t.type }}<span class="tiny" style="margin-left:7px">Part {{ t.part }}</span></span><span class="mono">{{ t.correct }}/{{ t.total }}</span></div>
          <div class="bar"><i :style="{ width: pct(t.correct, t.total) + '%' }" :data-low="pct(t.correct, t.total) < 60 ? 1 : 0" /></div></div></div></div>
      <div v-if="weakest" class="card" style="margin-bottom:18px;border-color:var(--flag);background:var(--flag-soft)">
        <div style="display:flex;gap:10px;align-items:flex-start"><span style="color:var(--flag);flex:none;margin-top:1px"><Icon n="warn" /></span>
          <div><p style="margin:0 0 4px;font-size:13.5px;font-weight:500">Part {{ weakest.part }}「{{ weakest.type }}」是這次的弱項</p>
            <p class="tiny" style="margin:0">{{ weakest.total }} 題答對 {{ weakest.correct }} 題，建議先從這個題型的解析開始看。</p></div></div></div>
      <div style="display:flex;gap:10px;margin-bottom:10px"><RouterLink class="btn out" to="/weak">看弱點分析</RouterLink>
        <RouterLink class="btn" :to="`/attempts/${r.id}/review`">查看解答</RouterLink></div>
      <button class="btn ghost" style="width:100%" @click="retry"><Icon n="replay" />再做一次</button>
    </div>
  </Page>
</template>
