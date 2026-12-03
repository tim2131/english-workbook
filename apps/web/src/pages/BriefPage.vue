<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Book } from '@ewb/shared'
import { ApiError, get, post } from '../lib/api'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
interface Lib { id: string; current: { id: number; mode: string } | null }
const route = useRoute()
const router = useRouter()
const s = useSession()
const b = ref<Book | null>(null)
const cur = ref<Lib['current']>(null)
const busy = ref(false)
onMounted(async () => {
  const [bk, lib] = await Promise.all([get<{ book: Book }>(`/books/${route.params.id}`), get<{ books: Lib[] }>('/library')])
  b.value = bk.book
  cur.value = lib.books.find((x) => x.id === bk.book.id)?.current ?? null
  if (!bk.book.owned) { s.say('尚未擁有這本題本'); router.replace(`/books/${bk.book.id}`) }
})
const mock = computed(() => b.value?.kind === '模擬測驗')
async function start(mode: 'exam' | 'practice') {
  busy.value = true
  try {
    const r = await post<{ id: number }>('/attempts', { bookId: b.value!.id, mode })
    router.push(`/attempts/${r.id}`)
  } catch (e) {
    s.say(e instanceof ApiError ? e.message : '無法開始', true)
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <Page :title="b?.name" side="study">
    <div v-if="!b" class="loading"><span class="spin" />載入中…</div>
    <template v-else>
      <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:16px">
        <span class="chip i">{{ b.qcount }} 題</span><span class="chip i">{{ b.minutes ? b.minutes + ' 分鐘' : '不限時' }}</span>
        <span class="chip n">{{ b.parts.length > 1 ? `${b.parts.length} 個 Part` : b.parts[0]?.name }}</span><span class="chip n">可中途離開</span></div>
      <div class="list" style="margin-bottom:16px">
        <div v-for="p in b.parts" :key="p.name" class="row static"><span class="row-l"><span class="a">{{ p.name }}</span><span class="b">第 {{ p.from }}–{{ p.to }} 題</span></span><span class="mono tiny">{{ p.count }} 題</span></div></div>
      <div class="card" style="margin-bottom:18px"><div style="display:flex;gap:10px;align-items:flex-start">
        <span style="color:var(--flag);flex:none;margin-top:1px"><Icon n="warn" /></span>
        <div><p style="margin:0 0 4px;font-size:13.5px;font-weight:500">每選一題就自動儲存</p>
          <p class="tiny" style="margin:0">{{ mock ? '中途離開不會遺失作答，回來從同一題繼續；計時不會暫停，時間到系統自動交卷。' : '練習不限時，可以隨時離開，回來從同一題繼續。' }}</p></div></div></div>
      <div class="card" style="margin-bottom:18px"><div style="display:flex;gap:10px;align-items:flex-start">
        <span style="color:var(--key);flex:none;margin-top:1px"><Icon n="sound" /></span>
        <div><p style="margin:0 0 4px;font-size:13.5px;font-weight:500">聽力題請開啟聲音</p>
          <p class="tiny" style="margin:0">{{ mock ? '模擬測驗的錄音比照正式測驗只播放一次。' : '練習模式可重複播放錄音，對答案後可看錄音稿。' }}</p></div></div></div>
      <p v-if="mock" class="tiny" style="margin:0 0 16px">模擬測驗交卷後才對答案；想邊做邊看解析，請改用練習模式。</p>
      <div style="display:flex;gap:9px;flex-wrap:wrap">
        <template v-if="cur"><button class="btn pill" :disabled="busy" @click="router.push(`/attempts/${cur.id}`)"><Icon n="bolt" />繼續{{ cur.mode === 'exam' ? '測驗' : '練習' }}</button></template>
        <template v-else-if="mock">
          <button class="btn out pill" :disabled="busy" @click="start('practice')">練習模式</button>
          <button class="btn pill" :disabled="busy" @click="start('exam')"><Icon n="bolt" />開始測驗</button></template>
        <button v-else class="btn pill" :disabled="busy" @click="start('practice')"><Icon n="bolt" />開始練習</button>
      </div>
    </template>
  </Page>
</template>
