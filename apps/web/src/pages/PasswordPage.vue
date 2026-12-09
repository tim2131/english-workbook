<script setup lang="ts">
import { reactive, ref } from 'vue'
import { changePasswordSchema } from '@ewb/shared'
import { ApiError, post } from '../lib/api'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Field from '../components/Field.vue'
import Icon from '../components/Icon.vue'
import OkCard from '../components/OkCard.vue'
import { computed } from 'vue'
const s = useSession()
const f = reactive({ current: '', next: '', confirm: '' })
const err = reactive<Record<string, string>>({})
const busy = ref(false)
const backTo = computed(() => ({ member: '/account', admin: '/admin/account', partner: '/partner/account' })[s.role])
const done = ref(false)
async function save() {
  Object.keys(err).forEach((k) => delete err[k])
  const r = changePasswordSchema.safeParse(f)
  if (!r.success) for (const i of r.error.issues) err[String(i.path[0])] ??= i.message
  if (f.next && f.confirm !== f.next) err.confirm = '兩次輸入的密碼不一樣'
  if (Object.keys(err).length) return
  busy.value = true
  try { await post('/auth/password', r.data); s.me = null; s.cartCount = 0; done.value = true } catch (e) { if (e instanceof ApiError) Object.assign(err, Object.keys(e.fields).length ? e.fields : { current: e.message }) } finally { busy.value = false }
}
</script>
<template>
  <OkCard v-if="done" title="密碼已修改">請用新密碼重新登入。其他裝置已自動登出。
    <template #actions><RouterLink class="btn" to="/login">重新登入</RouterLink></template></OkCard>
  <Page v-else title="修改密碼" :side="s.role === 'member' ? 'member' : undefined">
    <form novalidate @submit.prevent="save">
      <Field v-model="f.current" label="目前密碼" type="password" autocomplete="current-password" placeholder="請輸入目前密碼" :error="err.current" />
      <Field v-model="f.next" label="新密碼" type="password" autocomplete="new-password" placeholder="8 碼以上，需含英文與數字" :error="err.next" />
      <Field v-model="f.confirm" label="確認新密碼" type="password" autocomplete="new-password" placeholder="請再輸入一次新密碼" :error="err.confirm" />
      <p class="tiny" style="margin:0 0 16px">修改後其他裝置會自動登出。</p>
      <div style="display:flex;gap:9px"><RouterLink class="btn out pill" :to="backTo">取消</RouterLink><button class="btn pill" :disabled="busy"><span v-if="busy" class="spin" /><Icon v-else n="check" />確認修改</button></div>
    </form>
  </Page>
</template>
