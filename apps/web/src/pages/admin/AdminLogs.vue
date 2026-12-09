<script setup lang="ts">
// 操作紀錄：誰在什麼時候做了什麼（退款、停權、產生代碼、修改題目…）；動作＋期間篩選＋搜尋＋分頁
import { computed } from 'vue'
import { ymdhm } from '../../lib/format'
import { ACTION_TONE, ago, RANGES, useList, useQueryState } from '../../lib/admin'
import { ROLE_NAME } from '../../lib/nav'
import Page from '../../components/Page.vue'
import AHead from '../../components/admin/AHead.vue'
import SearchBox from '../../components/admin/SearchBox.vue'
import FSelect from '../../components/admin/FSelect.vue'
import Found from '../../components/admin/Found.vue'
import Pager from '../../components/admin/Pager.vue'
interface L { id: number; action: string; target: string; detail: string; actor: string; role: 'admin' | 'partner' | 'member'; createdAt: string }
const { v, set, clear, filtered } = useQueryState({ action: '', q: '', range: '', page: '1' })
const { d, loading, error } = useList<L>('/admin/logs', () => v.value)
const ACTS = computed(() => [['', '全部動作'], ...((d.value?.facets?.actions as string[] | undefined) ?? []).map((a) => [a, a])] as [string, string][])
</script>
<template>
  <Page>
    <AHead title="操作紀錄" sub="後台與補習班端的每一次寫入都會留下紀錄，方便追查" />
    <div class="afilter">
      <SearchBox :value="v.q" placeholder="對象或內容關鍵字" @search="set({ q: $event })" />
      <FSelect label="動作" :value="v.action" :options="ACTS" @change="set({ action: $event })" />
      <FSelect label="期間" :value="v.range" :options="RANGES" @change="set({ range: $event })" />
    </div>
    <Found :n="d?.total ?? 0" :show="filtered()" @clear="clear()" />
    <p v-if="error" class="empty">{{ error }}</p>
    <div v-else-if="!d && loading"><div v-for="i in 6" :key="i" class="skel skrow" /></div>
    <template v-else-if="d">
      <p v-if="!d.data.length" class="empty">沒有符合條件的紀錄</p>
      <div v-else class="tblwrap" :style="{ opacity: loading ? .55 : 1 }">
        <table class="atable">
          <thead><tr><th>時間</th><th>人員</th><th>動作</th><th>對象</th><th>內容</th></tr></thead>
          <tbody>
            <tr v-for="l in d.data" :key="l.id">
              <td class="main nowrap"><span class="t1 num" style="font-size:13px">{{ ymdhm(l.createdAt) }}</span><span class="t2">{{ ago(l.createdAt) }}</span></td>
              <td data-label="人員" class="nowrap"><span class="t1" style="font-size:13px">{{ l.actor }}</span><span class="t2">{{ ROLE_NAME[l.role] ?? '' }}</span></td>
              <td class="st"><span class="chip" :class="ACTION_TONE(l.action)">{{ l.action }}</span></td>
              <td data-label="對象">{{ l.target }}</td>
              <td data-label="內容" class="full"><span class="t2" style="white-space:normal">{{ l.detail }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pager :page="d.page" :pages="d.pages" :total="d.total" :per="d.per" @go="set({ page: String($event) })" />
    </template>
  </Page>
</template>
