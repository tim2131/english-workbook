<script setup lang="ts">
// 題本管理：上架中／已下架頁籤（帶筆數）＋搜尋＋類型；每本的銷售、擁有人數、平均成績
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { money } from '../../lib/format'
import { scoreTone, useList, useQueryState } from '../../lib/admin'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import AHead from '../../components/admin/AHead.vue'
import StatusTabs from '../../components/admin/StatusTabs.vue'
import SearchBox from '../../components/admin/SearchBox.vue'
import FSelect from '../../components/admin/FSelect.vue'
import Found from '../../components/admin/Found.vue'
import Pager from '../../components/admin/Pager.vue'
interface Bk { id: string; name: string; kind: string; qcount: number; minutes: number; price: number; onSale: boolean; owners: number; sold: number; revenue: number; attempts: number; avgScore: number | null; avgRate: number | null; editedAt: string | null }
const router = useRouter()
const { v, set, clear, filtered } = useQueryState({ sale: '', q: '', kind: '' })
const { d, loading, error } = useList<Bk>('/admin/books', () => v.value)
const TABS = [['', '全部'], ['on', '上架中'], ['off', '已下架']] as const
const counts = computed(() => d.value?.counts ? { '': d.value.counts.all, on: d.value.counts.on, off: d.value.counts.off } : undefined)
const KIND = [['', '全部類型'], ['模擬測驗', '模擬測驗'], ['練習題本', '練習題本']] as const
</script>
<template>
  <Page>
    <AHead title="題本管理" sub="調整題本名稱、價格、介紹與上下架；修改只影響這個示範環境" />
    <StatusTabs :items="TABS" :value="v.sale" :counts="counts" @change="set({ sale: $event })" />
    <div class="afilter">
      <SearchBox :value="v.q" placeholder="題本名稱或編號" @search="set({ q: $event })" />
      <FSelect label="類型" :value="v.kind" :options="KIND" @change="set({ kind: $event })" />
    </div>
    <Found :n="d?.total ?? 0" :show="filtered(['sale'])" @clear="clear(['sale'])" />
    <p v-if="error" class="empty">{{ error }}</p>
    <div v-else-if="!d && loading"><div v-for="i in 4" :key="i" class="skel skrow" /></div>
    <template v-else-if="d">
      <p v-if="!d.data.length" class="empty">沒有符合條件的題本</p>
      <div v-else class="tblwrap" :style="{ opacity: loading ? .55 : 1 }">
        <table class="atable">
          <thead><tr><th>題本</th><th class="r">售價</th><th class="c">售出</th><th class="r">累計營收</th><th class="c">擁有人數</th><th class="c">平均模考</th><th>狀態</th><th /></tr></thead>
          <tbody>
            <tr v-for="b in d.data" :key="b.id" class="go" :class="{ dim: !b.onSale }" tabindex="0" @click="router.push(`/admin/books/${b.id}`)" @keydown.enter="router.push(`/admin/books/${b.id}`)">
              <td class="main"><span class="t1">{{ b.name }}<i v-if="b.editedAt" class="chg">已修改</i></span><span class="t2">{{ b.kind }}・{{ b.qcount }} 題・{{ b.minutes }} 分鐘・<span class="mono">{{ b.id }}</span></span></td>
              <td data-label="售價" class="r num nowrap">{{ b.price ? money(b.price) : '免費' }}</td>
              <td data-label="售出" class="c num">{{ b.sold }}</td>
              <td data-label="累計營收" class="r num nowrap">{{ money(b.revenue) }}</td>
              <td data-label="擁有人數" class="c num">{{ b.owners }}</td>
              <td data-label="平均模考" class="c"><span v-if="b.kind === '模擬測驗'" class="score-t" :class="scoreTone(b.avgScore) || 'none'">{{ b.avgScore ?? '—' }}</span><span v-else class="num">{{ b.avgRate != null ? `答對 ${b.avgRate}%` : '—' }}</span></td>
              <td class="st"><span class="chip" :class="b.onSale ? 'd' : 'n'">{{ b.onSale ? '上架中' : '已下架' }}</span></td>
              <td class="chev"><Icon n="chev" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pager :page="d.page" :pages="d.pages" :total="d.total" :per="d.per" @go="() => {}" />
    </template>
  </Page>
</template>
