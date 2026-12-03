<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PARTS, type AttemptState, type QuestionReview } from '@ewb/shared'
import { ApiError, get } from '../lib/api'
import { LETTERS } from '../lib/format'
import { stop } from '../lib/speech'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
import Scene from '../components/Scene.vue'
import AudioPlayer from '../components/AudioPlayer.vue'
interface Data { state: AttemptState; book: { id: string; name: string }; questions: QuestionReview[] }
const route = useRoute()
const router = useRouter()
const d = ref<Data | null>(null)
const err = ref('')
const filter = ref<'all' | 'wrong' | 'flag'>((route.query.f as 'all') || 'all')
onMounted(async () => {
  try { d.value = await get<Data>(`/attempts/${route.params.id}/review`) } catch (e) { err.value = e instanceof ApiError ? e.message : '載入失敗' }
})
const mine = (no: number) => d.value?.state.answers[no]?.choice ?? null
const list = computed(() => (d.value?.questions ?? []).filter((x) => {
  if (d.value?.state.mode === 'practice' && !d.value.state.answers[x.no]?.checked) return false
  if (filter.value === 'wrong') return mine(x.no) !== x.answer
  if (filter.value === 'flag') return !!d.value?.state.answers[x.no]?.flagged
  return true
}))
const idx = computed(() => Math.max(0, list.value.findIndex((x) => x.no === Number(route.query.no))))
const q = computed(() => list.value[idx.value] ?? null)
const go = (i: number) => { stop(); router.replace({ query: { ...route.query, no: list.value[i].no, f: filter.value } }) }
watch(filter, () => list.value.length && go(0))
const r = (i: number) => (!q.value ? '' : i === q.value.answer ? 'right' : i === mine(q.value.no) ? 'wrong' : '')
const sameGroupFirst = computed(() => q.value && d.value?.questions.find((x) => x.groupId === q.value!.groupId)?.no === q.value.no)
</script>
<template>
  <Page side="study">
    <p v-if="err" class="empty">{{ err }}</p>
    <div v-else-if="!d" class="loading"><span class="spin" />載入解答中…</div>
    <template v-else>
      <p class="sechead" style="margin-bottom:10px">查看解答<i class="bar" /></p>
      <div class="fchips"><button v-for="[k, l] in [['all', '全部'], ['wrong', '答錯／未答'], ['flag', '有標記']]" :key="k" :class="{ on: filter === k }" @click="filter = k as typeof filter">{{ l }}</button></div>
      <p v-if="!q" class="empty">這個篩選沒有題目</p>
      <div v-else :key="q.no" class="fade-in">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px">
          <span class="tiny">{{ PARTS.find((p) => p.id === q!.part)?.name }}　·　{{ idx + 1 }} / {{ list.length }}</span>
          <span class="chip" :class="mine(q.no) === q.answer ? 'd' : 'w'">{{ mine(q.no) == null ? '未作答' : mine(q.no) === q.answer ? '答對' : '答錯' }}</span></div>
        <Scene v-if="q.scene" :name="q.scene" />
        <AudioPlayer v-if="q.part <= 4" :text="q.part <= 2 ? q.audio ?? '' : q.script ?? ''" :label="q.part <= 2 ? `第 ${q.no} 題錄音` : '對話／獨白錄音'" :limit="99" :store-key="`ewb-r${d.state.id}-${q.groupId}`" />
        <div v-if="q.script && (sameGroupFirst || q.part >= 3)" class="script"><b style="display:block;color:var(--ink);margin-bottom:4px">錄音稿</b>{{ q.script }}</div>
        <div class="secbar q"><span class="qn">Question {{ q.no }}</span>{{ q.part === 1 ? '選出最符合圖片的描述' : q.prompt }}</div>
        <div class="qbox">
          <div v-for="(t, i) in q.options" :key="i" class="qopt" :data-r="r(i)"><span class="sq" :data-on="r(i) ? 1 : 0"><Icon n="check" /></span>
            <span class="tx">{{ LETTERS[i] }}. {{ t }}</span>
            <span v-if="r(i) === 'right'" class="chip d" style="flex:none">正解</span><span v-else-if="r(i) === 'wrong'" class="chip w" style="flex:none">你選的</span></div></div>
        <div class="secbar">解析</div>
        <div class="pcard" style="padding:13px 15px"><p style="font-size:13px;line-height:1.9;margin:0;color:var(--ink-2)">{{ q.explain }}</p>
          <p class="tiny" style="margin:10px 0 0;padding-top:10px;border-top:1px solid var(--line-2)">題型：{{ q.type }}　·　<RouterLink class="link" :to="{ path: '/feedback', query: { book: d.book.id, no: q.no } }">這題有問題？回報給我們</RouterLink></p></div>
        <div style="display:flex;gap:9px;margin-top:16px">
          <button class="btn xs out" :disabled="idx <= 0" @click="go(idx - 1)"><Icon n="arrL" />上一題</button>
          <button v-if="idx < list.length - 1" class="btn xs" @click="go(idx + 1)">下一題<Icon n="arrR" /></button>
          <RouterLink v-else class="btn xs" :to="`/attempts/${d.state.id}/result`">回到成績<Icon n="arrR" /></RouterLink></div>
      </div>
    </template>
  </Page>
</template>
