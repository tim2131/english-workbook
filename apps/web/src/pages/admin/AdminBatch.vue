<script setup lang="ts">
// 批次明細：兌換進度、代碼清單（狀態頁籤＋搜尋＋分頁）、複製、作廢、匯出 CSV
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ApiError, post } from '../../lib/api'
import { md, ymd, ymdhm } from '../../lib/format'
import { CODE_ST, copyText, pct, useList, useQueryState } from '../../lib/admin'
import { useSession } from '../../stores/session'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import Modal from '../../components/Modal.vue'
import AHead from '../../components/admin/AHead.vue'
import StatusTabs from '../../components/admin/StatusTabs.vue'
import SearchBox from '../../components/admin/SearchBox.vue'
import Found from '../../components/admin/Found.vue'
import Pager from '../../components/admin/Pager.vue'
interface C { code: string; status: string; student: string | null; email: string | null; usedAt: string | null }
interface Bt { id: number; name: string; channel: string; book: string; qty: number; createdAt: string; expiresAt: string | null; creator: string }
const route = useRoute()
const s = useSession()
const id = String(route.params.id)
const { v, set, clear, filtered } = useQueryState({ status: '', q: '', page: '1' })
const { d, loading, error, load } = useList<C, { batch: Bt }>(`/admin/batches/${id}`, () => v.value)
const TABS = [['', '全部'], ['unused', '未兌換'], ['used', '已兌換'], ['expired', '已過期'], ['voided', '已作廢']] as const
const b = computed(() => d.value?.batch)
const used = computed(() => d.value?.counts?.used ?? 0)
const ask = ref<string | null>(null)
const busy = ref(false)
async function copy(c: string) { s.say((await copyText(c)) ? `已複製 ${c}` : '無法複製，請手動選取', false) }
async function voidCode() {
  if (!ask.value) return
  busy.value = true
  try { const r = await post<{ message: string }>(`/admin/codes/${ask.value}/void`); s.say(r.message); ask.value = null; await load() }
  catch (e) { s.say(e instanceof ApiError ? e.message : '作廢失敗', true) } finally { busy.value = false }
}
</script>
<template>
  <Page>
    <p v-if="error && !d" class="empty">{{ error }}</p>
    <div v-else-if="!b" class="loading"><span class="spin" />載入中…</div>
    <template v-else>
      <AHead :title="b.name" :sub="`${b.channel}・${b.book}・${b.creator ?? '系統'} 建立於 ${ymd(b.createdAt)}`">
        <a class="btn out sm" :href="`/api/admin/batches/${id}/export`" download><Icon n="download" />匯出 CSV</a>
      </AHead>
      <div class="stats s4">
        <span><b>{{ b.qty }}</b><em>總數</em></span>
        <span><b>{{ used }}</b><em>已兌換・{{ pct(used, b.qty) }}%</em></span>
        <span><b>{{ d!.counts?.unused ?? 0 }}</b><em>未兌換</em></span>
        <span><b style="font-size:14px">{{ b.expiresAt ? md(b.expiresAt) : '不設期限' }}</b><em>到期日</em></span>
      </div>
      <div class="bar" style="height:8px;margin:-4px 0 18px"><i :style="{ width: pct(used, b.qty) + '%' }" /></div>
      <StatusTabs :items="TABS" :value="v.status" :counts="d!.counts" @change="set({ status: $event })" />
      <div class="afilter"><SearchBox :value="v.q" placeholder="代碼或兌換學生姓名" @search="set({ q: $event })" /></div>
      <Found :n="d!.total" :show="filtered(['status'])" @clear="clear(['status'])" />
      <p v-if="!d!.data.length" class="empty">沒有符合條件的代碼</p>
      <div v-else class="tblwrap" :style="{ opacity: loading ? .55 : 1 }">
        <table class="atable">
          <thead><tr><th>代碼</th><th>狀態</th><th>兌換學生</th><th>兌換時間</th><th class="r">操作</th></tr></thead>
          <tbody>
            <tr v-for="c in d!.data" :key="c.code" :class="{ dim: c.status === 'voided' || c.status === 'expired' }">
              <td class="main nowrap"><span class="code">{{ c.code }}</span><button class="copy" :aria-label="`複製 ${c.code}`" @click="copy(c.code)"><Icon n="copy" />複製</button></td>
              <td class="st"><span class="chip" :class="CODE_ST[c.status]?.[1]">{{ CODE_ST[c.status]?.[0] }}</span></td>
              <td data-label="兌換學生"><template v-if="c.student"><span class="t1">{{ c.student }}</span><span class="t2">{{ c.email }}</span></template><span v-else class="t2">—</span></td>
              <td data-label="兌換時間" class="num nowrap">{{ c.usedAt ? ymdhm(c.usedAt) : '—' }}</td>
              <td class="act"><button v-if="c.status === 'unused'" class="btn out xs danger-o" @click="ask = c.code"><Icon n="ban" />作廢</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pager :page="d!.page" :pages="d!.pages" :total="d!.total" :per="d!.per" @go="set({ page: String($event) })" />
      <Modal :open="!!ask" title="作廢這組代碼？" @close="ask = null">
        <p>作廢後 <b class="code">{{ ask }}</b> 將無法再兌換，適用於代碼外流或發錯的情況。作廢無法復原。</p>
        <template #actions><button class="btn out sm" @click="ask = null">取消</button><button class="btn danger sm" :disabled="busy" @click="voidCode">確定作廢</button></template>
      </Modal>
    </template>
  </Page>
</template>
