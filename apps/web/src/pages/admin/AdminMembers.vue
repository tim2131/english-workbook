<script setup lang="ts">
// 會員管理：正常／停權頁籤（帶筆數）＋搜尋＋信箱驗證／題本來源／排序＋分頁
import { useRoute, useRouter } from 'vue-router'
import { money, ymd } from '../../lib/format'
import { ago, scoreTone, useList, useQueryState } from '../../lib/admin'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import AHead from '../../components/admin/AHead.vue'
import StatusTabs from '../../components/admin/StatusTabs.vue'
import SearchBox from '../../components/admin/SearchBox.vue'
import FSelect from '../../components/admin/FSelect.vue'
import Found from '../../components/admin/Found.vue'
import Pager from '../../components/admin/Pager.vue'
interface M { id: number; name: string; email: string; phone: string; verified: boolean; status: string; createdAt: string; lastLoginAt: string | null; books: number; spent: number; best: number | null }
const route = useRoute()
const router = useRouter()
const { v, set, clear, filtered } = useQueryState({ status: '', q: '', verified: '', source: '', sort: '', page: '1' })
const { d, loading, error } = useList<M>('/admin/members', () => v.value)
const TABS = [['', '全部會員'], ['active', '正常'], ['suspended', '已停權']] as const
const VER = [['', '全部'], ['1', '已驗證'], ['0', '未驗證']] as const
const SRC = [['', '全部'], ['purchase', '有購買'], ['code', '用代碼開通'], ['none', '尚無題本']] as const
const SORT = [['', '最新註冊'], ['active', '最近登入'], ['spent', '消費金額']] as const
const open = (id: number) => router.push({ path: `/admin/members/${id}`, query: { from: route.fullPath } })
</script>
<template>
  <Page>
    <AHead title="會員管理" sub="查詢考生帳號、擁有的題本與成績；可以停權或寄送重設密碼信" />
    <StatusTabs :items="TABS" :value="v.status" :counts="d?.counts" @change="set({ status: $event })" />
    <div class="afilter">
      <SearchBox :value="v.q" placeholder="姓名、電子信箱或手機" @search="set({ q: $event })" />
      <FSelect label="信箱" :value="v.verified" :options="VER" @change="set({ verified: $event })" />
      <FSelect label="題本" :value="v.source" :options="SRC" @change="set({ source: $event })" />
      <FSelect label="排序" :value="v.sort" :options="SORT" @change="set({ sort: $event })" />
    </div>
    <Found :n="d?.total ?? 0" :show="filtered(['status', 'sort'])" @clear="clear(['status', 'sort'])" />
    <p v-if="error" class="empty">{{ error }}</p>
    <div v-else-if="!d && loading"><div v-for="i in 5" :key="i" class="skel skrow" /></div>
    <template v-else-if="d">
      <p v-if="!d.data.length" class="empty">沒有符合條件的會員</p>
      <div v-else class="tblwrap" :style="{ opacity: loading ? .55 : 1 }">
        <table class="atable">
          <thead><tr><th>會員</th><th>手機</th><th class="c">題本</th><th class="r">消費金額</th><th class="c">最佳模考</th><th>最近登入</th><th>狀態</th><th /></tr></thead>
          <tbody>
            <tr v-for="m in d.data" :key="m.id" class="go" :class="{ dim: m.status === 'suspended' }" tabindex="0" @click="open(m.id)" @keydown.enter="open(m.id)">
              <td class="main"><span class="who"><span class="avatar" :style="m.status === 'suspended' ? 'background:var(--line-3)' : ''">{{ m.name.slice(0, 1) }}</span><span><span class="t1">{{ m.name }}<span v-if="!m.verified" class="chip f" style="margin-left:6px;font-size:10.5px;padding:1px 7px">未驗證</span></span><span class="t2">{{ m.email }}</span></span></span></td>
              <td data-label="手機" class="num nowrap">{{ m.phone }}</td>
              <td data-label="題本" class="c num">{{ m.books }} 本</td>
              <td data-label="消費金額" class="r num nowrap">{{ money(m.spent) }}</td>
              <td data-label="最佳模考" class="c"><span class="score-t" :class="scoreTone(m.best) || 'none'">{{ m.best ?? '—' }}</span></td>
              <td data-label="最近登入" class="nowrap" :title="ymd(m.lastLoginAt)">{{ m.lastLoginAt ? ago(m.lastLoginAt) : '從未登入' }}</td>
              <td class="st"><span class="chip" :class="m.status === 'suspended' ? 'w' : 'd'">{{ m.status === 'suspended' ? '已停權' : '正常' }}</span></td>
              <td class="chev"><Icon n="chev" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pager :page="d.page" :pages="d.pages" :total="d.total" :per="d.per" @go="set({ page: String($event) })" />
    </template>
  </Page>
</template>
