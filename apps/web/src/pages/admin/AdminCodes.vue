<script setup lang="ts">
// 兌換代碼：批次清單（搜尋、通路、題本、使用中／已過期）＋產生新批次
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { batchCreateSchema } from '@ewb/shared'
import { ApiError, get, post } from '../../lib/api'
import { md } from '../../lib/format'
import { bookOptions, pct, useList, useQueryState } from '../../lib/admin'
import { useSession } from '../../stores/session'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import Sheet from '../../components/Sheet.vue'
import Field from '../../components/Field.vue'
import AHead from '../../components/admin/AHead.vue'
import StatusTabs from '../../components/admin/StatusTabs.vue'
import SearchBox from '../../components/admin/SearchBox.vue'
import FSelect from '../../components/admin/FSelect.vue'
import Found from '../../components/admin/Found.vue'
import Pager from '../../components/admin/Pager.vue'
interface B { id: number; name: string; channel: string; channelId: number; book: string; bookId: string; qty: number; used: number; voided: number; createdAt: string; expiresAt: string | null; expired: boolean }
const route = useRoute()
const router = useRouter()
const s = useSession()
const { v, set, clear, filtered } = useQueryState({ status: '', q: '', channel: '', book: '', page: '1' })
const { d, loading, error, load } = useList<B>('/admin/batches', () => v.value)
const channels = ref<{ id: number; name: string; kind: string }[]>([])
const books = ref<{ id: string; name: string }[]>([])
onMounted(async () => {
  channels.value = (await get<{ channels: { id: number; name: string; kind: string }[] }>('/admin/channels')).channels
  books.value = await bookOptions()
})
const CH = computed(() => [['', '全部通路'], ...channels.value.map((c) => [String(c.id), c.name])] as [string, string][])
const BK = computed(() => [['', '全部題本'], ...books.value.map((b) => [b.id, b.name])] as [string, string][])
const TABS = [['', '全部批次'], ['active', '使用中'], ['expired', '已過期']] as const
const open = (id: number) => router.push({ path: `/admin/codes/${id}`, query: { from: route.fullPath } })

// 產生代碼
const sheet = ref(route.query.new === '1')
watch(() => route.query.new, (n) => n === '1' && (sheet.value = true))
const DAYS = [['30', '30 天'], ['90', '90 天'], ['180', '180 天'], ['365', '一年'], ['0', '不設期限']] as const
const f = reactive({ name: '', channelId: '', bookId: '', qty: '30', days: '180' })
const err = reactive<Record<string, string>>({})
const busy = ref(false)
function close() {
  sheet.value = false
  if (route.query.new) router.replace({ query: { ...route.query, new: undefined } })
}
async function create() {
  Object.keys(err).forEach((k) => delete err[k])
  const r = batchCreateSchema.safeParse({ ...f, channelId: Number(f.channelId) || 0 })
  if (!r.success) { for (const i of r.error.issues) err[String(i.path[0])] ??= i.message; return }
  busy.value = true
  try {
    const x = await post<{ id: number; message: string }>('/admin/batches', r.data)
    s.say(x.message)
    sheet.value = false
    Object.assign(f, { name: '', qty: '30' })
    router.push(`/admin/codes/${x.id}`)
  } catch (e) { if (e instanceof ApiError) Object.assign(err, Object.keys(e.fields).length ? e.fields : { qty: e.message }) } finally { busy.value = false }
}
const chName = computed(() => channels.value.find((c) => String(c.id) === f.channelId)?.name)
void load
</script>
<template>
  <Page>
    <AHead title="兌換代碼" sub="依通路與題本分批產生代碼，追蹤每一批的兌換進度">
      <button class="btn sm" @click="sheet = true"><Icon n="plus" />產生代碼</button>
    </AHead>
    <StatusTabs :items="TABS" :value="v.status" @change="set({ status: $event })" />
    <div class="afilter">
      <SearchBox :value="v.q" placeholder="批次名稱" @search="set({ q: $event })" />
      <FSelect label="通路" :value="v.channel" :options="CH" @change="set({ channel: $event })" />
      <FSelect label="題本" :value="v.book" :options="BK" @change="set({ book: $event })" />
    </div>
    <Found :n="d?.total ?? 0" :show="filtered()" @clear="clear()" />
    <p v-if="error" class="empty">{{ error }}</p>
    <div v-else-if="!d && loading"><div v-for="i in 4" :key="i" class="skel skrow" /></div>
    <template v-else-if="d">
      <p v-if="!d.data.length" class="empty">沒有符合條件的批次</p>
      <div v-else class="tblwrap" :style="{ opacity: loading ? .55 : 1 }">
        <table class="atable">
          <thead><tr><th>批次名稱</th><th>通路</th><th>題本</th><th>兌換進度</th><th>到期日</th><th>建立日</th><th /></tr></thead>
          <tbody>
            <tr v-for="b in d.data" :key="b.id" class="go" :class="{ dim: b.expired }" tabindex="0" @click="open(b.id)" @keydown.enter="open(b.id)">
              <td class="main"><span class="t1">{{ b.name }}</span><span class="t2">共 {{ b.qty }} 組<template v-if="b.voided">・作廢 {{ b.voided }}</template></span></td>
              <td data-label="通路">{{ b.channel }}</td>
              <td data-label="題本">{{ b.book }}</td>
              <td data-label="兌換進度" class="full"><span class="mini"><span class="bar"><i :style="{ width: pct(b.used, b.qty) + '%' }" /></span><span class="num">{{ b.used }}/{{ b.qty }}・{{ pct(b.used, b.qty) }}%</span></span></td>
              <td data-label="到期日" class="num nowrap"><span v-if="b.expired" class="chip n">已過期</span><template v-else>{{ b.expiresAt ? md(b.expiresAt) : '不設期限' }}</template></td>
              <td data-label="建立日" class="num nowrap">{{ md(b.createdAt) }}</td>
              <td class="chev"><Icon n="chev" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pager :page="d.page" :pages="d.pages" :total="d.total" :per="d.per" @go="set({ page: String($event) })" />
    </template>

    <Sheet :open="sheet" title="產生兌換代碼" sub="代碼會發給指定通路，學生在「兌換代碼」輸入後開通題本" @close="close">
      <form novalidate @submit.prevent="create">
        <Field v-model="f.name" label="批次名稱" placeholder="例如：2026 秋季班・第 3 回" :maxlength="30" :error="err.name" />
        <label class="fl" for="nb-ch"><b>※</b>發放通路</label>
        <div class="fi" :class="{ bad: !!err.channelId }"><select id="nb-ch" v-model="f.channelId"><option value="" disabled>請選擇補習班或學校</option><option v-for="c in channels" :key="c.id" :value="String(c.id)">{{ c.name }}（{{ c.kind }}）</option></select><Icon n="down" /></div>
        <p v-if="err.channelId" class="ferr">{{ err.channelId }}</p>
        <label class="fl" for="nb-bk"><b>※</b>開通題本</label>
        <div class="fi" :class="{ bad: !!err.bookId }"><select id="nb-bk" v-model="f.bookId"><option value="" disabled>請選擇題本</option><option v-for="b in books" :key="b.id" :value="b.id">{{ b.name }}</option></select><Icon n="down" /></div>
        <p v-if="err.bookId" class="ferr">{{ err.bookId }}</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div><Field v-model="f.qty" label="數量（組）" inputmode="numeric" placeholder="1～200" :error="err.qty" /></div>
          <div><label class="fl" for="nb-days"><b>※</b>有效期限</label>
            <div class="fi"><select id="nb-days" v-model="f.days"><option v-for="[k, t] in DAYS" :key="k" :value="k">{{ t }}</option></select><Icon n="down" /></div></div>
        </div>
        <p class="note" style="margin-bottom:16px">將產生 <b>{{ Number(f.qty) || 0 }} 組</b>代碼<template v-if="chName">給「{{ chName }}」</template>，{{ f.days === '0' ? '不設使用期限' : `${f.days} 天內有效` }}。產生後可在批次明細匯出 CSV 發給學生，未兌換的代碼可以個別作廢。</p>
        <div style="display:flex;gap:9px"><button type="button" class="btn out pill" @click="close">取消</button><button class="btn pill" :disabled="busy"><span v-if="busy" class="spin" /><Icon v-else n="plus" />產生代碼</button></div>
      </form>
    </Sheet>
  </Page>
</template>
