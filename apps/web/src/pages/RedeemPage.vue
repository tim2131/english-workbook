<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { redeemSchema } from '@ewb/shared'
import { ApiError, get, post } from '../lib/api'
import { md } from '../lib/format'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Field from '../components/Field.vue'
import Modal from '../components/Modal.vue'
interface Code { code: string; issuer: string; usedAt: string; bookName: string }
const s = useSession()
const code = ref('DEMO-2026-7K4M')
const err = ref('')
const busy = ref(false)
const ok = ref<{ bookId: string; bookName: string } | null>(null)
const list = ref<Code[]>([])
const load = async () => (list.value = (await get<{ codes: Code[] }>('/codes')).codes)
onMounted(load)
async function submit() {
  err.value = ''
  const r = redeemSchema.safeParse({ code: code.value })
  if (!r.success) return (err.value = r.error.issues[0].message)
  busy.value = true
  try {
    ok.value = await post('/redeem', r.data)
    await Promise.all([load(), s.refreshCart()])
  } catch (e) {
    err.value = e instanceof ApiError ? (e.fields.code ?? e.message) : '兌換失敗'
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <Page title="兌換代碼" side="shop">
    <p class="tiny" style="margin:0 0 16px">補習班、學校或活動取得的代碼可在此兌換。</p>
    <form novalidate @submit.prevent="submit">
      <Field v-model="code" label="兌換代碼" placeholder="XXXX-XXXX-XXXX" :maxlength="14" autocomplete="off" :error="err" />
      <div style="display:flex;margin-bottom:22px"><button class="btn" :disabled="busy"><span v-if="busy" class="spin" />兌換</button></div>
    </form>
    <p class="eyebrow" style="margin:0 0 10px">代碼使用紀錄</p>
    <div v-if="list.length" class="list">
      <RouterLink v-for="c in list" :key="c.code" class="row" to="/library"><span class="row-l"><span class="a">{{ c.bookName }}</span><span class="b">{{ md(c.usedAt) }} 兌換 · {{ c.issuer }} · {{ c.code }}</span></span><span class="chip d">已開通</span></RouterLink></div>
    <p v-else class="empty">還沒有兌換紀錄</p>
    <Modal :open="!!ok" title="兌換成功" @close="ok = null">
      <p>「{{ ok?.bookName }}」已加入你的題本。</p>
      <template #actions><button class="btn out sm" @click="ok = null">關閉</button><RouterLink class="btn sm" to="/library">查看我的題本</RouterLink></template>
    </Modal>
  </Page>
</template>
