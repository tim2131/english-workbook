<script setup lang="ts">
// 代碼管理：未兌換／已兌換／已失效頁籤（帶筆數）＋批次＋搜尋＋分頁；複製、匯出未兌換代碼
import { computed } from 'vue'
import { md, ymdhm } from '../../lib/format'
import { CODE_ST, copyText, useList, useQueryState } from '../../lib/admin'
import { useSession } from '../../stores/session'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import AHead from '../../components/admin/AHead.vue'
import StatusTabs from '../../components/admin/StatusTabs.vue'
import SearchBox from '../../components/admin/SearchBox.vue'
import FSelect from '../../components/admin/FSelect.vue'
import Found from '../../components/admin/Found.vue'
import Pager from '../../components/admin/Pager.vue'
interface C { code: string; batch: string; book: string; student: string | null; usedAt: string | null; expiresAt: string | null; status: string }
const s = useSession()
const { v, set, clear, filtered } = useQueryState({ status: '', batch: '', q: '', page: '1' })
const { d, loading, error } = useList<C>('/partner/codes', () => v.value)
const TABS = [['', '全部'], ['unused', '未兌換'], ['used', '已兌換'], ['off', '已失效']] as const
const BT = computed(() => [['', '全部批次'], ...(((d.value?.facets?.batches as { id: number; name: string }[] | undefined) ?? []).map((b) => [String(b.id), b.name]))] as [string, string][])
async function copy(c: string) { s.say((await copyText(c)) ? `已複製 ${c}` : '無法複製，請手動選取') }
</script>
<template>
  <Page>
    <AHead title="代碼管理" sub="發給本單位的兌換代碼；學生在「兌換代碼」輸入後就能開通題本">
      <a class="btn sm" :href="`/api/partner/codes/export${v.batch ? '?batch=' + v.batch : ''}`" download><Icon n="download" />匯出未兌換代碼</a>
    </AHead>
    <StatusTabs :items="TABS" :value="v.status" :counts="d?.counts" @change="set({ status: $event })" />
    <div class="afilter">
      <SearchBox :value="v.q" placeholder="代碼或學生姓名" @search="set({ q: $event })" />
      <FSelect label="批次" :value="v.batch" :options="BT" @change="set({ batch: $event })" />
    </div>
    <Found :n="d?.total ?? 0" :show="filtered(['status'])" @clear="clear(['status'])" />
    <p v-if="error" class="empty">{{ error }}</p>
    <div v-else-if="!d && loading"><div v-for="i in 6" :key="i" class="skel skrow" /></div>
    <template v-else-if="d">
      <p v-if="!d.data.length" class="empty">沒有符合條件的代碼</p>
      <div v-else class="tblwrap" :style="{ opacity: loading ? .55 : 1 }">
        <table class="atable">
          <thead><tr><th>代碼</th><th>狀態</th><th>批次</th><th>題本</th><th>兌換學生</th><th>兌換時間／到期日</th></tr></thead>
          <tbody>
            <tr v-for="c in d.data" :key="c.code" :class="{ dim: c.status === 'voided' || c.status === 'expired' }">
              <td class="main nowrap"><span class="code">{{ c.code }}</span><button v-if="c.status === 'unused'" class="copy" :aria-label="`複製 ${c.code}`" @click="copy(c.code)"><Icon n="copy" />複製</button></td>
              <td class="st"><span class="chip" :class="CODE_ST[c.status]?.[1]">{{ CODE_ST[c.status]?.[0] }}</span></td>
              <td data-label="批次">{{ c.batch }}</td>
              <td data-label="題本">{{ c.book }}</td>
              <td data-label="兌換學生">{{ c.student ?? '—' }}</td>
              <td data-label="兌換時間／到期日" class="num nowrap">{{ c.usedAt ? ymdhm(c.usedAt) : c.expiresAt ? md(c.expiresAt) + ' 到期' : '不設期限' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pager :page="d.page" :pages="d.pages" :total="d.total" :per="d.per" @go="set({ page: String($event) })" />
    </template>
  </Page>
</template>
