<script setup lang="ts">
// 訂單與退款：狀態頁籤（帶筆數）＋搜尋＋期間／付款方式／題本篩選＋分頁
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PAY_METHODS } from '@ewb/shared'
import { money, ymdhm } from '../../lib/format'
import { bookOptions, ORDER_ST, RANGES, useList, useQueryState } from '../../lib/admin'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import AHead from '../../components/admin/AHead.vue'
import StatusTabs from '../../components/admin/StatusTabs.vue'
import SearchBox from '../../components/admin/SearchBox.vue'
import FSelect from '../../components/admin/FSelect.vue'
import Found from '../../components/admin/Found.vue'
import Pager from '../../components/admin/Pager.vue'
interface O { orderNo: string; status: string; method: string; total: number; createdAt: string; member: string; email: string; items: string }
const route = useRoute()
const router = useRouter()
const { v, set, clear, filtered } = useQueryState({ status: '', q: '', range: '', method: '', book: '', page: '1' })
const { d, loading, error } = useList<O, { paidTotal: number }>('/admin/orders', () => v.value)
const books = ref<[string, string][]>([['', '全部題本']])
onMounted(async () => (books.value = [['', '全部題本'], ...(await bookOptions()).map((b) => [b.id, b.name] as [string, string])]))
const TABS = [['', '全部'], ['paid', '已付款'], ['failed', '付款失敗'], ['refunded', '已退款']] as const
const METHODS = [['', '全部方式'], ...PAY_METHODS.map((m) => [m, m])] as [string, string][]
const open = (no: string) => router.push({ path: `/admin/orders/${no}`, query: { from: route.fullPath } })
</script>
<template>
  <Page>
    <AHead title="訂單與退款" sub="查詢考生的購買紀錄；已付款的訂單可以在明細頁辦理退款" />
    <StatusTabs :items="TABS" :value="v.status" :counts="d?.counts" @change="set({ status: $event })" />
    <div class="afilter">
      <SearchBox :value="v.q" placeholder="訂單編號、姓名或電子信箱" @search="set({ q: $event })" />
      <FSelect label="期間" :value="v.range" :options="RANGES" @change="set({ range: $event })" />
      <FSelect label="付款" :value="v.method" :options="METHODS" @change="set({ method: $event })" />
      <FSelect label="題本" :value="v.book" :options="books" @change="set({ book: $event })" />
    </div>
    <div class="asum">
      <Found :n="d?.total ?? 0" :show="filtered(['status'])" @clear="clear(['status'])" />
      <span v-if="d" style="margin-left:auto">已付款金額合計 <b>{{ money(d.paidTotal ?? 0) }}</b></span>
    </div>
    <p v-if="error" class="empty">{{ error }}</p>
    <div v-else-if="!d && loading"><div v-for="i in 5" :key="i" class="skel skrow" /></div>
    <template v-else-if="d">
      <p v-if="!d.data.length" class="empty">沒有符合條件的訂單<br><button v-if="filtered()" class="link" style="margin-top:6px" @click="clear()">清除所有篩選</button></p>
      <div v-else class="tblwrap" :style="{ opacity: loading ? .55 : 1 }">
        <table class="atable">
          <thead><tr><th>訂單編號</th><th>會員</th><th>題本</th><th class="r">金額</th><th>付款方式</th><th>狀態</th><th>建立時間</th><th /></tr></thead>
          <tbody>
            <tr v-for="o in d.data" :key="o.orderNo" class="go" tabindex="0" @click="open(o.orderNo)" @keydown.enter="open(o.orderNo)">
              <td class="main nowrap"><span class="code">{{ o.orderNo }}</span></td>
              <td data-label="會員"><span class="t1">{{ o.member }}</span><span class="t2">{{ o.email }}</span></td>
              <td data-label="題本"><span class="clip">{{ o.items }}</span></td>
              <td data-label="金額" class="r num nowrap">{{ money(o.total) }}</td>
              <td data-label="付款方式" class="nowrap">{{ o.method }}</td>
              <td class="st"><span class="chip" :class="ORDER_ST[o.status]?.[1]">{{ ORDER_ST[o.status]?.[0] }}</span></td>
              <td data-label="建立時間" class="num nowrap">{{ ymdhm(o.createdAt) }}</td>
              <td class="chev"><Icon n="chev" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pager :page="d.page" :pages="d.pages" :total="d.total" :per="d.per" @go="set({ page: String($event) })" />
    </template>
  </Page>
</template>
