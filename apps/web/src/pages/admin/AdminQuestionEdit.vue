<script setup lang="ts">
// 編輯題目：題幹、選項（點字母設正確答案）、解析；右側看考生選項分布、相關回饋、原始內容與還原
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { questionUpdateSchema } from '@ewb/shared'
import { ApiError, del, get, put } from '../../lib/api'
import { ymdhm } from '../../lib/format'
import { ago, pct } from '../../lib/admin'
import { useSession } from '../../stores/session'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import Modal from '../../components/Modal.vue'
import AHead from '../../components/admin/AHead.vue'
interface Q {
  id: number; bookId: string; bookName: string; no: number; part: number; partName: string; qtype: string; prompt: string | null; options: string[]; answer: number
  explain: string; script: string | null; directions: string; editedAt: string | null; promptEditable: boolean
  original: { prompt: string | null; options: string[]; answer: number; explain: string }
}
interface D { question: Q; dist: number[]; feedback: { id: number; category: string; content: string; reply: string | null; createdAt: string; member: string }[]; prev: number | null; next: number | null }
const route = useRoute()
const router = useRouter()
const s = useSession()
const d = ref<D | null>(null)
const err = ref('')
const f = reactive({ prompt: '', options: [] as string[], answer: 0, explain: '' })
const fe = reactive<Record<string, string>>({})
const busy = ref(false)
const ask = ref<null | 'restore' | 'leave'>(null)
const pending = ref<number | null>(null)
const LT = ['A', 'B', 'C', 'D']
function fill(q: Q) { Object.assign(f, { prompt: q.prompt ?? '', options: [...q.options], answer: q.answer, explain: q.explain }) }
async function load() {
  err.value = ''
  try { d.value = await get<D>(`/admin/questions/${route.params.id}`); fill(d.value.question) } catch (e) { err.value = (e as Error).message }
}
watch(() => route.params.id, (id) => id && load(), { immediate: true })
const q = computed(() => d.value?.question)
const dirty = computed(() => !!q.value && ((q.value.promptEditable && f.prompt !== (q.value.prompt ?? '')) || f.options.some((o, i) => o !== q.value!.options[i]) || f.answer !== q.value.answer || f.explain !== q.value.explain))
const totalAns = computed(() => d.value?.dist.reduce((a, b) => a + b, 0) ?? 0)
const changed = (k: 'prompt' | 'answer' | 'explain' | number) => {
  const o = q.value?.original
  if (!o || !q.value?.editedAt) return false
  if (k === 'prompt') return (o.prompt ?? '') !== (q.value.prompt ?? '')
  if (k === 'answer') return o.answer !== q.value.answer
  if (k === 'explain') return o.explain !== q.value.explain
  return o.options[k] !== q.value.options[k]
}
async function save() {
  Object.keys(fe).forEach((k) => delete fe[k])
  const r = questionUpdateSchema.safeParse({ prompt: q.value?.promptEditable ? f.prompt : null, options: f.options, answer: f.answer, explain: f.explain })
  if (!r.success) { for (const i of r.error.issues) fe[i.path[0] === 'options' ? 'opt' + String(i.path[1]) : String(i.path[0])] ??= i.message; return }
  busy.value = true
  try { const x = await put<{ message: string }>(`/admin/questions/${route.params.id}`, r.data); s.say(x.message); await load() }
  catch (e) { s.say(e instanceof ApiError ? e.message : '儲存失敗', true) } finally { busy.value = false }
}
async function restore() {
  busy.value = true
  try { const x = await del<{ message: string }>(`/admin/questions/${route.params.id}/override`); s.say(x.message); ask.value = null; await load() } finally { busy.value = false }
}
// 上一題／下一題：有未儲存的修改先確認
function goto(id: number | null) {
  if (!id) return
  if (dirty.value) { pending.value = id; ask.value = 'leave'; return }
  router.replace({ path: `/admin/questions/${id}`, query: route.query })
}
function leave() { const id = pending.value; ask.value = null; pending.value = null; if (q.value) fill(q.value); if (id) router.replace({ path: `/admin/questions/${id}`, query: route.query }) }
</script>
<template>
  <Page>
    <p v-if="err" class="empty">{{ err }}</p>
    <div v-else-if="!q" class="loading"><span class="spin" />載入中…</div>
    <template v-else>
      <AHead :title="`第 ${q.no} 題`" :sub="`${q.bookName}・${q.partName}・${q.qtype}${q.editedAt ? '・已修改 ' + ymdhm(q.editedAt) : ''}`">
        <div class="qnav">
          <button class="btn out sm" :disabled="!d!.prev" @click="goto(d!.prev)"><Icon n="prev" />上一題</button>
          <button class="btn out sm" :disabled="!d!.next" @click="goto(d!.next)">下一題<Icon n="next" /></button>
        </div>
      </AHead>
      <div class="dgrid">
        <section class="panel">
          <div class="panel-h"><h4><Icon n="edit" />題目內容</h4><span v-if="dirty" class="chip f">尚未儲存</span><span v-else-if="q.editedAt" class="chip f">已修改</span></div>
          <form novalidate @submit.prevent="save">
            <p v-if="q.directions" class="note" style="margin-bottom:14px"><b>作答說明：</b>{{ q.directions }}</p>
            <div v-if="q.script" class="script" style="margin-bottom:14px"><b style="display:block;color:var(--ink);font-size:12px;margin-bottom:4px">聽力文稿</b>{{ q.script }}</div>
            <template v-if="q.promptEditable">
              <label class="fl" for="qe-p"><b>※</b>題幹<i v-if="changed('prompt')" class="chg">已修改</i></label>
              <div class="fi" :class="{ bad: !!fe.prompt }"><textarea id="qe-p" v-model="f.prompt" maxlength="400" style="min-height:72px" /></div>
              <p v-if="fe.prompt" class="ferr">{{ fe.prompt }}</p>
            </template>
            <p v-else class="tiny" style="margin:0 0 12px">這一題沒有文字題幹（照片或聽力題），只能修改選項與解析。</p>
            <p class="fl"><b>※</b>選項<span class="tiny" style="font-weight:400;margin-left:6px">點左邊字母設為正確答案</span><i v-if="changed('answer')" class="chg">答案已修改</i></p>
            <div v-for="(o, i) in f.options" :key="i">
              <div class="optedit">
                <button type="button" class="ans" :class="{ on: f.answer === i }" :aria-pressed="f.answer === i" :aria-label="`設 ${LT[i]} 為正確答案`" @click="f.answer = i">{{ LT[i] }}</button>
                <div class="fi" :class="{ on: f.answer === i, bad: !!fe['opt' + i] }"><input v-model="f.options[i]" maxlength="160" :aria-label="`選項 ${LT[i]}`" /><i v-if="changed(i)" class="chg" style="flex:none">已修改</i></div>
              </div>
              <p v-if="fe['opt' + i]" class="ferr" style="margin:-6px 0 10px 46px">{{ fe['opt' + i] }}</p>
            </div>
            <label class="fl" for="qe-e" style="margin-top:6px"><b>※</b>中文解析<i v-if="changed('explain')" class="chg">已修改</i></label>
            <div class="fi" :class="{ bad: !!fe.explain }"><textarea id="qe-e" v-model="f.explain" maxlength="600" /></div>
            <p v-if="fe.explain" class="ferr">{{ fe.explain }}</p>
            <div style="display:flex;gap:9px;margin-top:4px">
              <button type="button" class="btn out pill" :disabled="!dirty" @click="fill(q)">復原</button>
              <button class="btn pill" :disabled="busy || !dirty"><span v-if="busy" class="spin" /><Icon v-else n="check" />儲存題目</button>
            </div>
          </form>
        </section>
        <aside>
          <section class="panel">
            <div class="panel-h"><h4><Icon n="chart" />考生選項分布</h4><span class="tiny">{{ totalAns }} 人作答</span></div>
            <div v-if="totalAns" class="dist">
              <div v-for="(n, i) in d!.dist" :key="i" :class="{ ok: i === q.answer }">
                <b>{{ LT[i] }}</b><span class="bar"><i :class="i === q.answer ? 'ok' : ''" :style="{ width: pct(n, totalAns) + '%', background: i === q.answer ? '' : 'var(--line-3)' }" /></span><span>{{ pct(n, totalAns) }}%・{{ n }}</span>
              </div>
            </div>
            <p v-else class="tiny">還沒有考生作答</p>
            <p v-if="totalAns && pct(d!.dist[q.answer], totalAns) < 40" class="note" style="margin-top:12px;background:var(--flag-soft);color:#6B4A12"><b>答對率偏低：</b>建議確認正確答案與選項是否有誤。</p>
          </section>
          <section class="panel">
            <div class="panel-h"><h4><Icon n="message" />這一題的回饋</h4><RouterLink v-if="d!.feedback.length" :to="`/admin/feedback?book=${q.bookId}`">前往回覆<Icon n="chev" /></RouterLink></div>
            <ul v-if="d!.feedback.length" class="feed">
              <li v-for="x in d!.feedback" :key="x.id"><i class="dot" :class="x.reply ? 'n' : 'f'" /><span class="bd"><b>{{ x.member }}</b>・{{ x.category }}<p>{{ x.content }}</p></span><span class="tm">{{ ago(x.createdAt) }}</span></li>
            </ul>
            <p v-else class="tiny">沒有考生回報這一題</p>
          </section>
          <section v-if="q.editedAt" class="panel">
            <div class="panel-h"><h4><Icon n="history" />原始內容</h4></div>
            <p v-if="q.original.prompt" class="quote" style="margin-bottom:8px"><small>題幹</small>{{ q.original.prompt }}</p>
            <p class="quote" style="margin-bottom:12px"><small>選項（正確答案 {{ LT[q.original.answer] }}）</small><template v-for="(o, i) in q.original.options" :key="i">{{ LT[i] }}. {{ o }}{{ i < q.original.options.length - 1 ? '\n' : '' }}</template></p>
            <button class="btn out sm" style="width:100%" @click="ask = 'restore'"><Icon n="restore" />還原成原始內容</button>
          </section>
        </aside>
      </div>
      <Modal :open="ask === 'restore'" title="還原成原始內容？" @close="ask = null">
        <p>這一題的題幹、選項、答案與解析會恢復成題庫原本的版本，目前的修改會被捨棄。</p>
        <template #actions><button class="btn out sm" @click="ask = null">取消</button><button class="btn sm" :disabled="busy" @click="restore">確定還原</button></template>
      </Modal>
      <Modal :open="ask === 'leave'" title="還沒儲存，要離開嗎？" @close="ask = null">
        <p>這一題的修改還沒儲存，離開後會捨棄。</p>
        <template #actions><button class="btn out sm" @click="ask = null">繼續編輯</button><button class="btn danger sm" @click="leave">捨棄並離開</button></template>
      </Modal>
    </template>
  </Page>
</template>
