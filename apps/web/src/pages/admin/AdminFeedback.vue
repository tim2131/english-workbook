<script setup lang="ts">
// 問題回饋：待回覆／已回覆頁籤（帶筆數）＋搜尋＋類型／題本＋分頁；抽屜內回覆（附常用回覆）
import { computed, onMounted, ref } from 'vue'
import { FEEDBACK_TYPES, replySchema } from '@ewb/shared'
import { ApiError, post } from '../../lib/api'
import { ymdhm } from '../../lib/format'
import { ago, bookOptions, useList, useQueryState } from '../../lib/admin'
import { useSession } from '../../stores/session'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import Sheet from '../../components/Sheet.vue'
import AHead from '../../components/admin/AHead.vue'
import StatusTabs from '../../components/admin/StatusTabs.vue'
import SearchBox from '../../components/admin/SearchBox.vue'
import FSelect from '../../components/admin/FSelect.vue'
import Found from '../../components/admin/Found.vue'
import Pager from '../../components/admin/Pager.vue'
interface Fb { id: number; category: string; content: string; reply: string | null; member: string; email: string; book: string | null; bookId: string | null; qno: number | null; createdAt: string; repliedAt: string | null; replier: string | null }
const s = useSession()
const { v, set, clear, filtered } = useQueryState({ status: '', q: '', category: '', book: '', page: '1' })
const { d, loading, error, load } = useList<Fb>('/admin/feedback', () => v.value)
const books = ref<[string, string][]>([['', '全部題本']])
onMounted(async () => (books.value = [['', '全部題本'], ...(await bookOptions()).map((b) => [b.id, b.name] as [string, string])]))
const TABS = [['', '全部'], ['pending', '待回覆'], ['replied', '已回覆']] as const
const CATS = [['', '全部類型'], ...FEEDBACK_TYPES.map((c) => [c, c])] as [string, string][]
const cur = ref<Fb | null>(null)
const text = ref('')
const rerr = ref('')
const busy = ref(false)
const TMPL: Record<string, string[]> = {
  題目有誤: ['感謝你的回報！我們已確認並修正這一題，重新作答即可看到新的內容。', '感謝回報，經確認題目與答案無誤，解析已補充說明，請參考。'],
  解析不清楚: ['感謝建議！這一題的解析已補充關鍵字與文法說明。'],
  音檔問題: ['感謝回報，音檔已重新上傳，請重新整理頁面後再播放。'],
  系統問題: ['感謝回報，我們已修正這個問題，請更新 App 或重新整理後再試。'],
  其他建議: ['感謝你的建議，我們已轉給產品團隊評估，有更新會再通知你。'],
}
const tmpl = computed(() => (cur.value ? TMPL[cur.value.category] ?? [] : []))
function reply(f: Fb) { cur.value = f; text.value = ''; rerr.value = '' }
async function send() {
  rerr.value = ''
  const r = replySchema.safeParse({ reply: text.value })
  if (!r.success) return (rerr.value = r.error.issues[0].message)
  busy.value = true
  try { const x = await post<{ message: string }>(`/admin/feedback/${cur.value!.id}/reply`, r.data); s.say(x.message); cur.value = null; await load(); s.refreshBadges() }
  catch (e) { rerr.value = e instanceof ApiError ? e.message : '回覆失敗' } finally { busy.value = false }
}
</script>
<template>
  <Page>
    <AHead title="問題回饋" sub="考生在作答或解答頁回報的問題；回覆後考生會在「查看建議」看到" />
    <StatusTabs :items="TABS" :value="v.status" :counts="d?.counts" @change="set({ status: $event })" />
    <div class="afilter">
      <SearchBox :value="v.q" placeholder="回饋內容或考生姓名" @search="set({ q: $event })" />
      <FSelect label="類型" :value="v.category" :options="CATS" @change="set({ category: $event })" />
      <FSelect label="題本" :value="v.book" :options="books" @change="set({ book: $event })" />
    </div>
    <Found :n="d?.total ?? 0" :show="filtered(['status'])" @clear="clear(['status'])" />
    <p v-if="error" class="empty">{{ error }}</p>
    <div v-else-if="!d && loading"><div v-for="i in 4" :key="i" class="skel" style="height:140px;margin-bottom:10px" /></div>
    <template v-else-if="d">
      <p v-if="!d.data.length" class="empty">{{ v.status === 'pending' && !filtered(['status']) ? '沒有待回覆的回饋，都處理完了' : '沒有符合條件的回饋' }}</p>
      <div v-else class="cards g2" :style="{ opacity: loading ? .55 : 1 }">
        <article v-for="f in d.data" :key="f.id" class="fcard">
          <div class="fcard-h"><span class="chip" :class="f.reply ? 'n' : 'f'">{{ f.reply ? '已回覆' : '待回覆' }}</span><span class="chip i">{{ f.category }}</span><span class="who">{{ f.member }}</span><span class="tm" :title="ymdhm(f.createdAt)">{{ ago(f.createdAt) }}</span></div>
          <p class="quote">{{ f.content }}</p>
          <p v-if="f.reply" class="quote reply"><small>{{ f.replier ?? '客服' }} 回覆・{{ ymdhm(f.repliedAt) }}</small>{{ f.reply }}</p>
          <div class="fcard-f">
            <RouterLink v-if="f.bookId && f.qno" class="ref" :to="`/admin/questions?book=${f.bookId}&q=${f.qno}`"><Icon n="list" />{{ f.book }}・第 {{ f.qno }} 題</RouterLink>
            <span v-else-if="f.book" class="tiny">{{ f.book }}</span>
            <button v-if="!f.reply" class="btn sm" @click="reply(f)"><Icon n="message" />回覆</button>
          </div>
        </article>
      </div>
      <Pager :page="d.page" :pages="d.pages" :total="d.total" :per="d.per" @go="set({ page: String($event) })" />
    </template>
    <Sheet :open="!!cur" title="回覆考生" :sub="cur ? `${cur.member}・${cur.category}` : ''" @close="cur = null">
      <template v-if="cur">
        <p class="quote" style="margin-bottom:14px">{{ cur.content }}</p>
        <label class="fl" for="fb-r"><b>※</b>回覆內容</label>
        <div class="fi" :class="{ bad: !!rerr }"><textarea id="fb-r" v-model="text" maxlength="500" placeholder="5～500 字" /></div>
        <p v-if="rerr" class="ferr">{{ rerr }}</p>
        <p v-if="tmpl.length" class="tiny" style="margin:-6px 0 6px">常用回覆</p>
        <div class="tmpl" style="margin:0 0 16px"><button v-for="t in tmpl" :key="t" type="button" @click="text = t">{{ t.length > 18 ? t.slice(0, 18) + '…' : t }}</button></div>
        <div style="display:flex;gap:9px"><button class="btn out pill" @click="cur = null">取消</button><button class="btn pill" :disabled="busy" @click="send"><span v-if="busy" class="spin" /><Icon v-else n="check" />送出回覆</button></div>
      </template>
    </Sheet>
  </Page>
</template>
