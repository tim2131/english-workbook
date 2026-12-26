<script setup lang="ts">
// 作答：模擬測驗（計時、交卷後才對答案）與練習（選完可對答案、看解析）共用
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PARTS, type AttemptState, type Question, type QuestionReview } from '@ewb/shared'
import { ApiError, get, post, put } from '../lib/api'
import { clock, LETTERS } from '../lib/format'
import { useWide } from '../lib/media'
import { stop as stopSpeech } from '../lib/speech'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
import Sheet from '../components/Sheet.vue'
import Modal from '../components/Modal.vue'
import Scene from '../components/Scene.vue'
import AudioPlayer from '../components/AudioPlayer.vue'

interface Data { state: AttemptState; book: { id: string; name: string; kind: string; qcount: number; minutes: number; parts: { name: string; from: number; to: number; count: number }[] }; questions: Question[]; scripts: Record<number, string>; reviews: Record<number, QuestionReview> }
const route = useRoute()
const router = useRouter()
const s = useSession()
const wide = useWide()
const d = ref<Data | null>(null)
const err = ref('')
const n = ref(1)
const answers = reactive<AttemptState['answers']>({})
const reviews = reactive<Record<number, QuestionReview>>({})
const remain = ref<number | null>(null)
const sheet = ref(false)
const modal = ref<null | 'submit' | 'time' | 'timeup'>(null)
const busy = ref(false)
const warned = ref(false)
let timer = 0
let posTimer = 0

const practice = computed(() => d.value?.state.mode === 'practice')
const q = computed(() => d.value?.questions.find((x) => x.no === n.value) ?? null)
const total = computed(() => d.value?.questions.length ?? 0)
const first = computed(() => d.value?.questions[0]?.no ?? 1)
const last = computed(() => d.value?.questions[total.value - 1]?.no ?? 1)
const answered = computed(() => Object.values(answers).filter((a) => a.choice != null).length)
const flagged = computed(() => Object.values(answers).filter((a) => a.flagged).length)
const cur = computed(() => answers[n.value] ?? { choice: null, flagged: false, checked: false })
const review = computed(() => reviews[n.value] ?? null)
const partName = computed(() => PARTS.find((p) => p.id === q.value?.part)?.name ?? '')
const groupFirst = computed(() => d.value?.questions.find((x) => x.groupId === q.value?.groupId)?.no === n.value)
const groupRange = computed(() => {
  const g = d.value?.questions.filter((x) => x.groupId === q.value?.groupId) ?? []
  return g.length > 1 ? `第 ${g[0].no}–${g[g.length - 1].no} 題` : ''
})
const stateOf = (no: number) => (no === n.value ? 'now' : answers[no]?.flagged ? 'flag' : answers[no]?.choice != null ? 'done' : 'todo')
const blanks = computed(() => (d.value?.questions ?? []).filter((x) => answers[x.no]?.choice == null).map((x) => x.no))
const navPart = computed(() => d.value?.book.parts.find((p) => n.value >= p.from && n.value <= p.to) ?? d.value?.book.parts[0])

async function load() {
  try {
    const r = await get<Data>(`/attempts/${route.params.id}`)
    if (r.state.status === 'submitted') return router.replace(`/attempts/${r.state.id}/result`)
    d.value = r
    Object.assign(answers, r.state.answers)
    Object.assign(reviews, r.reviews)
    n.value = Math.min(Math.max(r.state.currentNo, r.questions[0].no), r.questions[r.questions.length - 1].no)
    if (r.state.remainingSec != null) {
      remain.value = r.state.remainingSec
      const end = Date.now() + r.state.remainingSec * 1000
      timer = window.setInterval(() => {
        remain.value = Math.max(0, Math.round((end - Date.now()) / 1000))
        if (remain.value <= 600 && !warned.value && remain.value > 0) { warned.value = true; modal.value = 'time' }
        if (remain.value === 0) { clearInterval(timer); timeUp() }
      }, 1000)
      if (r.state.remainingSec <= 600) warned.value = true
    }
  } catch (e) {
    err.value = e instanceof ApiError ? e.message : '載入失敗'
  }
}
onMounted(load)
onBeforeUnmount(() => { clearInterval(timer); clearTimeout(posTimer); stopSpeech() })

function go(no: number) {
  if (!d.value) return
  stopSpeech()
  n.value = Math.min(last.value, Math.max(first.value, no))
  sheet.value = false
  document.querySelector('.page .body')?.scrollTo({ top: 0 })
  clearTimeout(posTimer)
  posTimer = window.setTimeout(() => put(`/attempts/${d.value!.state.id}/position`, { no: n.value }).catch(() => {}), 600)
}
async function choose(i: number) {
  if (cur.value.checked || busy.value) return
  const prev = { ...cur.value }
  answers[n.value] = { ...cur.value, choice: i }
  try {
    await put(`/attempts/${d.value!.state.id}/answers`, { no: n.value, choice: i })
    if (practice.value && s.me?.prefs.autoCheck) await check()
  } catch (e) {
    answers[n.value] = prev
    handle(e)
  }
}
async function toggleFlag() {
  const next = !cur.value.flagged
  answers[n.value] = { ...cur.value, flagged: next }
  try { await put(`/attempts/${d.value!.state.id}/answers`, { no: n.value, flagged: next }) } catch (e) { answers[n.value] = { ...cur.value, flagged: !next }; handle(e) }
}
async function check() {
  busy.value = true
  try {
    const r = await post<{ review: QuestionReview; correct: boolean }>(`/attempts/${d.value!.state.id}/check`, { no: n.value })
    reviews[n.value] = r.review
    answers[n.value] = { ...cur.value, checked: true }
  } catch (e) { handle(e) } finally { busy.value = false }
}
async function submit() {
  busy.value = true
  try {
    await post(`/attempts/${d.value!.state.id}/submit`)
    clearInterval(timer)
    router.replace(`/attempts/${d.value!.state.id}/result`)
  } catch (e) { handle(e) } finally { busy.value = false; modal.value = null }
}
function timeUp() {
  modal.value = 'timeup'
  post(`/attempts/${d.value!.state.id}/submit`).catch(() => {})
}
function handle(e: unknown) {
  if (e instanceof ApiError && e.code === 'CLOSED') { modal.value = 'timeup'; return }
  s.say(e instanceof ApiError ? e.message : '儲存失敗，請檢查網路', true)
}
// 鍵盤：A–D／1–4 選答案、← → 換題、F 標記
function onKey(e: KeyboardEvent) {
  if (!d.value || modal.value || sheet.value || (e.target as HTMLElement)?.closest('input,textarea')) return
  const k = e.key.toUpperCase()
  const idx = 'ABCD'.indexOf(k) >= 0 ? 'ABCD'.indexOf(k) : '1234'.indexOf(k)
  if (idx >= 0 && q.value && idx < q.value.options.length) choose(idx)
  else if (e.key === 'ArrowRight') go(n.value + 1)
  else if (e.key === 'ArrowLeft') go(n.value - 1)
  else if (k === 'F') toggleFlag()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
watch(() => route.params.id, () => router.go(0))

const optState = (i: number) => {
  if (!review.value) return ''
  if (i === review.value.answer) return 'right'
  if (i === cur.value.choice) return 'wrong'
  return ''
}
const audioText = computed(() => {
  if (!q.value) return ''
  if (q.value.part <= 2) return q.value.audio ?? ''
  if (q.value.part <= 4) return d.value?.scripts[q.value.groupId] ?? ''
  return ''
})
</script>

<template>
  <div v-if="err" class="page"><div class="body"><p class="empty">{{ err }}</p><RouterLink class="btn" style="margin-top:14px" to="/library">回我的題本</RouterLink></div></div>
  <div v-else-if="!d || !q" class="page"><div class="loading"><span class="spin" />載入題目中…</div></div>
  <Page v-else :side="wide ? 'custom' : undefined">
    <template #top>
      <div class="appbar">
        <div class="appbar-row">
          <button class="iconbtn" aria-label="離開（進度已自動儲存）" @click="router.push('/library')"><Icon n="back" /></button>
          <span v-if="practice" class="chip n">練習模式 · 不限時</span>
          <button v-else class="mono" :style="{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', padding: '4px 10px', borderRadius: '14px', background: (remain ?? 0) <= 600 ? 'var(--wrong-soft)' : 'var(--surface-2)', color: (remain ?? 0) <= 600 ? 'var(--wrong)' : 'var(--ink-2)' }" aria-label="剩餘時間" @click="modal = 'time'"><Icon n="clock" />{{ clock(remain ?? 0) }}</button>
          <div style="display:flex;gap:2px">
            <button class="iconbtn" :class="{ on: cur.flagged }" :aria-pressed="cur.flagged" aria-label="標記這題" @click="toggleFlag"><Icon :n="cur.flagged ? 'flagOn' : 'flag'" /></button>
            <button class="iconbtn" aria-label="題目導覽" @click="sheet = true"><Icon n="grid" /></button>
          </div>
        </div>
        <div class="track"><i v-for="k in 50" :key="k" :data-s="stateOf(d.questions[Math.min(total - 1, Math.floor(((k - 1) * total) / 50))].no)" /></div>
        <div class="appbar-row" style="min-height:0">
          <span class="tiny">{{ partName }}</span>
          <span class="tiny mono">第 {{ n }} 題（{{ first }}–{{ last }}）　·　已作答 {{ answered }}/{{ total }}</span>
        </div>
      </div>
    </template>

    <div :key="n" class="fade-in">
      <p class="sechead" style="margin-bottom:12px">{{ d.book.name }}<i class="bar" /></p>
      <div v-if="q.directions && (groupFirst || q.part >= 3)" class="secbar" style="font-size:12.5px;line-height:1.85"><span class="qn">DIRECTIONS · {{ partName }}{{ groupRange ? ' · ' + groupRange : '' }}</span>{{ q.directions }}</div>

      <Scene v-if="q.scene" :name="q.scene" />
      <AudioPlayer v-if="audioText" :text="audioText" :label="q.part >= 3 ? `${q.part === 3 ? '對話' : '獨白'}錄音（${groupRange}）` : `第 ${n} 題錄音`"
        :limit="practice ? 99 : 1" :store-key="`ewb-a${d.state.id}-${q.part >= 3 ? 'g' + q.groupId : 'q' + n}`" />

      <!-- Part 1、2：題目與選項都用聽的，只顯示 A／B／C／D -->
      <template v-if="q.part <= 2">
        <div class="secbar q"><span class="qn">Question {{ n }}</span>{{ q.part === 1 ? '選出最符合圖片的描述' : '選出最適當的回應' }}</div>
        <div class="qbox" style="padding:12px">
          <div class="optl" :class="{ three: q.options.length === 3 }" style="margin:0">
            <button v-for="(l, i) in q.options" :key="i" :data-on="!review && cur.choice === i ? 1 : 0" :data-r="optState(i)" :disabled="!!review" :aria-pressed="cur.choice === i" @click="choose(i)">{{ l }}</button>
          </div>
        </div>
      </template>
      <template v-else>
        <div class="secbar q"><span class="qn">Question {{ n }}</span>{{ q.prompt }}</div>
        <div class="qbox">
          <button v-for="(t, i) in q.options" :key="i" class="qopt" :data-on="!review && cur.choice === i ? 1 : 0" :data-r="optState(i)" :disabled="!!review" :aria-pressed="cur.choice === i" @click="choose(i)">
            <span class="sq" :data-on="(!review && cur.choice === i) || optState(i) ? 1 : 0"><Icon n="check" /></span>
            <span class="tx">{{ LETTERS[i] }}. {{ t }}</span>
            <span v-if="optState(i) === 'right'" class="chip d" style="flex:none">正解</span>
            <span v-else-if="optState(i) === 'wrong'" class="chip w" style="flex:none">你選的</span>
          </button>
        </div>
      </template>

      <!-- 練習：對答案後的解析 -->
      <template v-if="review">
        <div class="secbar">解析　<span class="chip" :class="cur.choice === review.answer ? 'd' : 'w'" style="background:#fff;margin-left:4px">{{ cur.choice === review.answer ? '答對' : '答錯' }}</span></div>
        <div class="pcard" style="padding:13px 15px">
          <div v-if="q.part <= 2" style="font-size:13px;line-height:1.85;margin-bottom:10px">
            <p v-if="review.part === 2" style="margin:0 0 6px"><b>Q：</b>{{ review.prompt }}</p>
            <p v-for="(t, i) in review.options" :key="i" :style="{ margin: '0', color: i === review.answer ? 'var(--right)' : 'var(--ink-2)', fontWeight: i === review.answer ? 700 : 400 }">{{ LETTERS[i] }}. {{ t }}</p></div>
          <p style="font-size:13px;line-height:1.9;margin:0;color:var(--ink-2)">{{ review.explain }}</p>
          <p class="tiny" style="margin:10px 0 0;padding-top:10px;border-top:1px solid var(--line-2)">題型：{{ q.type }}</p></div>
        <div v-if="review.script && groupFirst || review.script && q.part >= 3" class="script"><b style="display:block;color:var(--ink);margin-bottom:4px">錄音稿</b>{{ review.script }}</div>
      </template>

      <div style="display:flex;gap:9px;margin-top:16px">
        <button class="btn xs out" :disabled="n <= first" @click="go(n - 1)"><Icon n="arrL" />上一題</button>
        <template v-if="practice">
          <button v-if="!review" class="btn xs" :disabled="cur.choice == null || busy" @click="check"><Icon n="check" />對答案</button>
          <button v-else-if="n < last" class="btn xs" @click="go(n + 1)">下一題<Icon n="arrR" /></button>
          <button v-else class="btn xs" @click="modal = 'submit'">完成練習<Icon n="arrR" /></button>
        </template>
        <template v-else>
          <button v-if="n < last" class="btn xs" @click="go(n + 1)">{{ cur.choice == null ? '先跳過' : '下一題' }}<Icon n="arrR" /></button>
          <button v-else class="btn xs" @click="modal = 'submit'"><Icon n="check" />前往交卷</button>
        </template>
      </div>
      <button class="btn out xs" style="width:100%;margin-top:9px" @click="modal = 'submit'">{{ practice ? '結束練習' : '提前交卷' }}</button>
      <p class="tiny" style="margin:14px 0 0;text-align:center">每選一題就自動儲存<span class="kbd-tip">　·　鍵盤可用 A–D 作答、← → 換題、F 標記</span></p>
    </div>

    <template #side>
      <div class="scard"><h5><Icon n="grid" />{{ navPart?.name }} · {{ navPart?.from }}–{{ navPart?.to }}</h5>
        <div class="legend" style="margin:0 0 4px"><span><i style="background:var(--done-soft);border:1px solid var(--done)" />已作答</span><span><i style="background:var(--flag-soft);border:1px solid var(--flag)" />已標記</span><span><i style="background:var(--surface);border:2px solid var(--key)" />目前</span></div>
        <div class="snav"><button v-for="no in Array.from({ length: (navPart?.to ?? 0) - (navPart?.from ?? 0) + 1 }, (_, k) => (navPart?.from ?? 0) + k)" :key="no" :data-s="stateOf(no)" :aria-current="no === n" @click="go(no)">{{ no }}</button></div>
        <button class="sbtn out" @click="sheet = true">全部題目導覽</button></div>
      <div class="scard"><h5><Icon n="clock" />作答狀態</h5>
        <div class="sstat"><span><b>{{ answered }}</b><em>已作答</em></span><span><b>{{ flagged }}</b><em>標記</em></span><span><b>{{ blanks.length }}</b><em>未作答</em></span></div></div>
    </template>
  </Page>

  <Sheet v-if="d" :open="sheet" title="題目導覽" :sub="`已作答 ${answered} · 標記 ${flagged} · 未作答 ${blanks.length}`" @close="sheet = false">
    <div class="legend">
      <span><i style="background:var(--done-soft);border:1px solid var(--done)" />已作答</span><span><i style="background:var(--flag-soft);border:1px solid var(--flag)" />已標記</span>
      <span><i style="background:var(--surface);border:1px solid var(--line-3)" />未作答</span><span><i style="background:var(--surface);border:2px solid var(--key)" />目前</span></div>
    <template v-for="p in d.book.parts" :key="p.name">
      <p class="eyebrow" style="margin:16px 0 8px">{{ p.name }}</p>
      <div class="grid"><button v-for="no in Array.from({ length: p.to - p.from + 1 }, (_, k) => p.from + k)" :key="no" :data-s="stateOf(no)" @click="go(no)">{{ no }}</button></div>
    </template>
  </Sheet>

  <Modal :open="modal === 'submit'" :title="practice ? '結束這次練習？' : '確定要交卷嗎？'" @close="modal = null">
    <p v-if="practice">已練習 {{ answered }} 題，對過答案的題目會計入弱點分析。下次可以重新練習。</p>
    <p v-else><template v-if="blanks.length">還有 <b>{{ blanks.length }} 題未作答</b></template><template v-else>全部題目都已作答</template><template v-if="flagged">，<b>{{ flagged }} 題</b>標記待確認</template>。交卷後不能再修改。</p>
    <template #actions>
      <button class="btn out sm" @click="modal = null">再檢查一次</button>
      <button class="btn sm" :disabled="busy" @click="submit"><span v-if="busy" class="spin" />{{ practice ? '結束練習' : '確定交卷' }}</button>
    </template>
  </Modal>
  <Modal :open="modal === 'time'" :title="`剩下 ${Math.ceil((remain ?? 0) / 60)} 分鐘`" @close="modal = null">
    <p>還有 {{ blanks.length }} 題未作答、{{ flagged }} 題已標記。空白不計分，建議先把未作答的填完。</p>
    <template #actions>
      <button class="btn out sm" @click="modal = null">繼續作答</button>
      <button class="btn sm" :disabled="!blanks.length" @click="modal = null; go(blanks[0])">跳到第一題空白</button>
    </template>
  </Modal>
  <Modal :open="modal === 'timeup'" title="作答時間到" :closable="false">
    <p>系統已自動交卷，作答紀錄都已儲存。</p>
    <template #actions><button class="btn sm" @click="router.replace(`/attempts/${d!.state.id}/result`)">查看成績</button></template>
  </Modal>
</template>
