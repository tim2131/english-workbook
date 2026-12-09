<script setup lang="ts">
// 題庫管理：題本（必選）、Part、題型、只看已修改＋搜尋題號或關鍵字＋分頁；答對率低、有回饋的題目一眼看到
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { bookOptions, rateTone, useList, useQueryState } from '../../lib/admin'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import AHead from '../../components/admin/AHead.vue'
import SearchBox from '../../components/admin/SearchBox.vue'
import FSelect from '../../components/admin/FSelect.vue'
import Found from '../../components/admin/Found.vue'
import Pager from '../../components/admin/Pager.vue'
interface Qn { id: number; no: number; part: number; qtype: string; text: string; answer: number; edited: boolean; answered: number; rate: number | null; feedback: number }
type F = { qtypes: string[]; parts: { id: number; name: string }[] }
const route = useRoute()
const router = useRouter()
const { v, set, clear, filtered } = useQueryState({ book: 'm3', part: '', qtype: '', edited: '', q: '', page: '1' })
const { d, loading, error } = useList<Qn>('/admin/questions', () => v.value)
const books = ref<[string, string][]>([])
onMounted(async () => (books.value = (await bookOptions()).map((b) => [b.id, b.name])))
const facets = computed(() => d.value?.facets as F | undefined)
const PARTS = computed(() => [['', '全部'], ...(facets.value?.parts ?? []).map((p) => [String(p.id), p.name])] as [string, string][])
const TYPES = computed(() => [['', '全部題型'], ...(facets.value?.qtypes ?? []).map((t) => [t, t])] as [string, string][])
const ED = [['', '全部題目'], ['1', '只看已修改']] as const
const LT = ['A', 'B', 'C', 'D']
const open = (id: number) => router.push({ path: `/admin/questions/${id}`, query: { from: route.fullPath } })
// 換題本時，Part 與題型清空（不同題本的選項不一樣）
const pickBook = (b: string) => set({ book: b, part: '', qtype: '' })
</script>
<template>
  <Page>
    <AHead title="題庫管理" sub="修改題幹、選項、正確答案與解析，考生端立即生效；答對率偏低或被回饋的題目優先檢查" />
    <div class="afilter wrap">
      <SearchBox :value="v.q" placeholder="題號或題目關鍵字" @search="set({ q: $event })" />
      <FSelect label="題本" plain :value="v.book" :options="books.length ? books : [[v.book, '載入中…']]" @change="pickBook($event)" />
      <FSelect label="Part" :value="v.part" :options="PARTS" @change="set({ part: $event })" />
      <FSelect label="題型" :value="v.qtype" :options="TYPES" @change="set({ qtype: $event })" />
      <FSelect label="顯示" :value="v.edited" :options="ED" @change="set({ edited: $event })" />
    </div>
    <Found :n="d?.total ?? 0" :show="filtered(['book'])" @clear="clear(['book'])" />
    <p v-if="error" class="empty">{{ error }}</p>
    <div v-else-if="!d && loading"><div v-for="i in 6" :key="i" class="skel skrow" /></div>
    <template v-else-if="d">
      <p v-if="!d.data.length" class="empty">沒有符合條件的題目</p>
      <div v-else class="tblwrap" :style="{ opacity: loading ? .55 : 1 }">
        <table class="atable">
          <thead><tr><th>題號</th><th>題目</th><th>題型</th><th class="c">答案</th><th>答對率</th><th class="c">回饋</th><th /></tr></thead>
          <tbody>
            <tr v-for="x in d.data" :key="x.id" class="go" tabindex="0" @click="open(x.id)" @keydown.enter="open(x.id)">
              <td class="main nowrap qno"><span class="code">Q{{ x.no }}</span><span class="t2">Part {{ x.part }}</span></td>
              <td data-label="題目" class="full"><span class="clip">{{ x.text }}</span><i v-if="x.edited" class="chg" style="margin:4px 0 0;display:inline-block;width:max-content">已修改</i></td>
              <td data-label="題型" class="nowrap">{{ x.qtype }}</td>
              <td data-label="答案" class="c"><span class="code" style="color:var(--right)">{{ LT[x.answer] }}</span></td>
              <td data-label="答對率"><span v-if="x.rate != null" class="mini"><span class="bar"><i :class="rateTone(x.rate)" :style="{ width: x.rate + '%' }" /></span><span class="num">{{ x.rate }}%・{{ x.answered }} 人</span></span><span v-else class="t2">尚無作答</span></td>
              <td data-label="回饋" class="c"><span v-if="x.feedback" class="chip f"><Icon n="message" />{{ x.feedback }}</span><span v-else class="t2">—</span></td>
              <td class="chev"><Icon n="chev" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pager :page="d.page" :pages="d.pages" :total="d.total" :per="d.per" @go="set({ page: String($event) })" />
    </template>
  </Page>
</template>
