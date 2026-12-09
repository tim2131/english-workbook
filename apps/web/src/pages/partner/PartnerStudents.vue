<script setup lang="ts">
// 學生成績：搜尋＋題本／程度／排序＋分頁；成績配色一眼看出誰需要加強
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ago, rateTone, scoreTone, useList, useQueryState } from '../../lib/admin'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import AHead from '../../components/admin/AHead.vue'
import SearchBox from '../../components/admin/SearchBox.vue'
import FSelect from '../../components/admin/FSelect.vue'
import Found from '../../components/admin/Found.vue'
import Pager from '../../components/admin/Pager.vue'
interface St { id: number; name: string; email: string; best: number | null; latest: number | null; practice: number | null; attempts: number; lastActive: string | null; books: string }
const route = useRoute()
const router = useRouter()
const { v, set, clear, filtered } = useQueryState({ q: '', book: '', level: '', sort: '', page: '1' })
const { d, loading, error } = useList<St>('/partner/students', () => v.value)
const BK = computed(() => [['', '全部題本'], ...(((d.value?.facets?.books as { id: string; name: string }[] | undefined) ?? []).map((b) => [b.id, b.name]))] as [string, string][])
const LV = [['', '全部'], ['high', '700 分以上'], ['mid', '500～695 分'], ['low', '500 分以下'], ['none', '尚未模考']] as const
const SORT = [['', '最近作答'], ['score', '分數高到低'], ['low', '分數低到高'], ['name', '姓名']] as const
const open = (id: number) => router.push({ path: `/partner/students/${id}`, query: { from: route.fullPath } })
</script>
<template>
  <Page>
    <AHead title="學生成績" sub="用本單位代碼開通題本的學生；點進去看每位學生的作答紀錄與弱點" />
    <div class="afilter">
      <SearchBox :value="v.q" placeholder="學生姓名或電子信箱" @search="set({ q: $event })" />
      <FSelect label="題本" :value="v.book" :options="BK" @change="set({ book: $event })" />
      <FSelect label="程度" :value="v.level" :options="LV" @change="set({ level: $event })" />
      <FSelect label="排序" :value="v.sort" :options="SORT" @change="set({ sort: $event })" />
    </div>
    <Found :n="d?.total ?? 0" :show="filtered(['sort'])" @clear="clear(['sort'])" />
    <p v-if="error" class="empty">{{ error }}</p>
    <div v-else-if="!d && loading"><div v-for="i in 5" :key="i" class="skel skrow" /></div>
    <template v-else-if="d">
      <p v-if="!d.data.length" class="empty">沒有符合條件的學生</p>
      <div v-else class="tblwrap" :style="{ opacity: loading ? .55 : 1 }">
        <table class="atable">
          <thead><tr><th>學生</th><th>開通題本</th><th class="c">最佳模考</th><th class="c">最近模考</th><th>練習答對率</th><th class="c">作答次數</th><th>最近作答</th><th /></tr></thead>
          <tbody>
            <tr v-for="x in d.data" :key="x.id" class="go" tabindex="0" @click="open(x.id)" @keydown.enter="open(x.id)">
              <td class="main"><span class="who"><span class="avatar">{{ x.name.slice(0, 1) }}</span><span><span class="t1">{{ x.name }}</span><span class="t2">{{ x.email }}</span></span></span></td>
              <td data-label="開通題本" class="full"><span class="clip" style="font-size:12.5px">{{ x.books }}</span></td>
              <td data-label="最佳模考" class="c"><span class="score-t" :class="scoreTone(x.best) || 'none'">{{ x.best ?? '—' }}</span></td>
              <td data-label="最近模考" class="c"><span class="score-t" :class="scoreTone(x.latest) || 'none'">{{ x.latest ?? '—' }}</span></td>
              <td data-label="練習答對率"><span v-if="x.practice != null" class="mini"><span class="bar"><i :class="rateTone(x.practice)" :style="{ width: x.practice + '%' }" /></span><span class="num">{{ x.practice }}%</span></span><span v-else class="t2">—</span></td>
              <td data-label="作答次數" class="c num">{{ x.attempts }}</td>
              <td data-label="最近作答" class="nowrap">{{ x.lastActive ? ago(x.lastActive) : '尚未作答' }}</td>
              <td class="chev"><Icon n="chev" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pager :page="d.page" :pages="d.pages" :total="d.total" :per="d.per" @go="set({ page: String($event) })" />
      <p class="tiny" style="margin-top:12px">分數顏色：<span class="score-t good" style="font-size:12px">700 以上</span>・<span class="score-t mid" style="font-size:12px">500～695</span>・<span class="score-t low" style="font-size:12px">500 以下</span>（滿分 990）</p>
    </template>
  </Page>
</template>
