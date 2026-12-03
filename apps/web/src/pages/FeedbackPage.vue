<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { FEEDBACK_TYPES, feedbackSchema } from '@ewb/shared'
import { ApiError, get, post } from '../lib/api'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Field from '../components/Field.vue'
import Icon from '../components/Icon.vue'
const s = useSession()
const route = useRoute()
const router = useRouter()
const books = ref<{ id: string; name: string }[]>([])
const f = reactive({ category: (route.query.book ? '題目有誤' : route.query.order ? '系統問題' : '其他建議') as (typeof FEEDBACK_TYPES)[number], bookId: (route.query.book as string) ?? '', qno: route.query.no ? String(route.query.no) : '', content: route.query.order ? `訂單 ${route.query.order}：` : '' })
const err = reactive<Record<string, string>>({})
const busy = ref(false)
onMounted(async () => (books.value = (await get<{ books: { id: string; name: string }[] }>('/library')).books))
async function send() {
  Object.keys(err).forEach((k) => delete err[k])
  const r = feedbackSchema.safeParse({ category: f.category, bookId: f.bookId || null, qno: f.qno ? Number(f.qno) : null, content: f.content })
  if (!r.success) { for (const i of r.error.issues) err[String(i.path[0])] ??= i.message; return }
  busy.value = true
  try { await post('/feedback', r.data); s.say('已送出，我們會在 3 個工作天內回覆'); router.push('/suggestions') } catch (e) { err.content = e instanceof ApiError ? e.message : '送出失敗' } finally { busy.value = false }
}
</script>
<template>
  <Page title="問題回饋" side="member">
    <p class="tiny" style="margin:0 0 16px">我們會在 3 個工作天內回覆，回覆會顯示在「查看建議」。</p>
    <form novalidate @submit.prevent="send">
      <label class="fl" for="fb-cat"><b>※</b>問題類型</label>
      <div class="fi"><select id="fb-cat" v-model="f.category"><option v-for="c in FEEDBACK_TYPES" :key="c">{{ c }}</option></select><Icon n="down" /></div>
      <label class="fl" for="fb-book">相關題本</label>
      <div class="fi"><select id="fb-book" v-model="f.bookId"><option value="">（不指定）</option><option v-for="b in books" :key="b.id" :value="b.id">{{ b.name }}</option></select><Icon n="down" /></div>
      <Field v-model="f.qno" label="題號" optional inputmode="numeric" placeholder="例如 34" :maxlength="3" :error="err.qno" />
      <Field v-model="f.content" label="問題描述" textarea placeholder="請描述遇到的狀況（5–500 字）" :maxlength="500" :error="err.content" />
      <div style="display:flex;gap:9px;margin-top:4px"><RouterLink class="btn out pill" to="/member">取消</RouterLink><button class="btn pill" :disabled="busy"><span v-if="busy" class="spin" /><Icon v-else n="mail" />送出</button></div>
    </form>
  </Page>
</template>
