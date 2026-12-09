<script setup lang="ts">
// 編輯題本：銷售數字、各 Part 答對率；名稱、價格、上下架、介紹（儲存後商店立即更新）
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { bookUpdateSchema } from '@ewb/shared'
import { ApiError, get, put } from '../../lib/api'
import { money, ymdhm } from '../../lib/format'
import { rateTone, resetBookCache } from '../../lib/admin'
import { useSession } from '../../stores/session'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import Field from '../../components/Field.vue'
import AHead from '../../components/admin/AHead.vue'
interface Bk { id: string; name: string; kind: string; qcount: number; minutes: number; price: number; onSale: boolean; intro: string; owners: number; sold: number; revenue: number; attempts: number; avgScore: number | null; avgRate: number | null; editedAt: string | null }
interface D { book: Bk; partRates: { part: number; name: string; rate: number; total: number }[]; editedQuestions: number }
const route = useRoute()
const s = useSession()
const d = ref<D | null>(null)
const err = ref('')
const f = reactive({ name: '', price: '', onSale: true, intro: '' })
const fe = reactive<Record<string, string>>({})
const busy = ref(false)
async function load() {
  try {
    d.value = await get<D>(`/admin/books/${route.params.id}`)
    const b = d.value.book
    Object.assign(f, { name: b.name, price: String(b.price), onSale: b.onSale, intro: b.intro })
  } catch (e) { err.value = (e as Error).message }
}
onMounted(load)
const dirty = computed(() => !!d.value && (f.name !== d.value.book.name || f.price !== String(d.value.book.price) || f.onSale !== d.value.book.onSale || f.intro !== d.value.book.intro))
async function save() {
  Object.keys(fe).forEach((k) => delete fe[k])
  const r = bookUpdateSchema.safeParse(f)
  if (!r.success) { for (const i of r.error.issues) fe[String(i.path[0])] ??= i.message; return }
  busy.value = true
  try { const x = await put<{ message: string }>(`/admin/books/${route.params.id}`, r.data); s.say(x.message); resetBookCache(); await load() }
  catch (e) { if (e instanceof ApiError) Object.assign(fe, Object.keys(e.fields).length ? e.fields : { intro: e.message }) } finally { busy.value = false }
}
function revert() { if (d.value) { const b = d.value.book; Object.assign(f, { name: b.name, price: String(b.price), onSale: b.onSale, intro: b.intro }) } }
</script>
<template>
  <Page>
    <p v-if="err" class="empty">{{ err }}</p>
    <div v-else-if="!d" class="loading"><span class="spin" />載入中…</div>
    <template v-else>
      <AHead :title="d.book.name" :sub="`${d.book.kind}・${d.book.qcount} 題・${d.book.minutes} 分鐘${d.book.editedAt ? '・最後修改 ' + ymdhm(d.book.editedAt) : ''}`">
        <RouterLink class="btn sm" :to="`/admin/questions?book=${d.book.id}`"><Icon n="list" />編輯題目</RouterLink>
      </AHead>
      <div class="stats">
        <span><b>{{ d.book.sold }}</b><em>售出</em></span>
        <span><b style="font-size:15px">{{ money(d.book.revenue) }}</b><em>累計營收</em></span>
        <span><b>{{ d.book.owners }}</b><em>擁有人數</em></span>
        <span><b>{{ d.book.attempts }}</b><em>作答次數</em></span>
        <span><b>{{ d.book.kind === '模擬測驗' ? (d.book.avgScore ?? '—') : (d.book.avgRate != null ? d.book.avgRate + '%' : '—') }}</b><em>{{ d.book.kind === '模擬測驗' ? '平均模考分數' : '平均答對率' }}</em></span>
      </div>
      <div class="dgrid">
        <section class="panel">
          <div class="panel-h"><h4><Icon n="edit" />題本資料</h4><span v-if="dirty" class="chip f">尚未儲存</span></div>
          <form novalidate @submit.prevent="save">
            <Field v-model="f.name" label="題本名稱" :maxlength="40" :error="fe.name" />
            <Field v-model="f.price" label="售價（NT$）" inputmode="numeric" :error="fe.price" />
            <label class="swrow"><span><b>在商店上架</b><span class="t">下架後商店看不到，已購買的考生仍可使用</span></span>
              <input v-model="f.onSale" type="checkbox" /><span class="switch" :class="{ on: f.onSale }"><i /></span></label>
            <Field v-model="f.intro" label="題本介紹" textarea :maxlength="400" :error="fe.intro" />
            <p class="tiny" style="margin:-8px 0 16px;text-align:right">{{ f.intro.length }} / 400</p>
            <div style="display:flex;gap:9px"><button type="button" class="btn out pill" :disabled="!dirty" @click="revert">復原</button><button class="btn pill" :disabled="busy || !dirty"><span v-if="busy" class="spin" /><Icon v-else n="check" />儲存變更</button></div>
          </form>
        </section>
        <aside>
          <section class="panel">
            <div class="panel-h"><h4><Icon n="chart" />各 Part 答對率</h4></div>
            <div v-if="d.partRates.length" class="bars">
              <div v-for="p in d.partRates" :key="p.part" class="bar-row">
                <div class="bar-top"><span>{{ p.name }}</span><b class="mono">{{ p.rate }}%</b></div>
                <div class="bar"><i :class="rateTone(p.rate)" :style="{ width: p.rate + '%' }" /></div>
              </div>
            </div>
            <p v-else class="tiny">還沒有考生交卷</p>
            <p class="tiny" style="margin-top:12px">依這個示範環境所有考生已交卷的作答計算。</p>
          </section>
          <section class="panel">
            <div class="panel-h"><h4><Icon n="list" />題目</h4><RouterLink :to="`/admin/questions?book=${d.book.id}`">題庫<Icon n="chev" /></RouterLink></div>
            <p class="note">共 {{ d.book.qcount }} 題<template v-if="d.editedQuestions">，其中 <b>{{ d.editedQuestions }} 題已修改</b></template>。可以在題庫修改題幹、選項、正確答案與解析。</p>
          </section>
        </aside>
      </div>
    </template>
  </Page>
</template>
