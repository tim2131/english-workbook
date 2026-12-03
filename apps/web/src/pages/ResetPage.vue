<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { resetSchema } from '@ewb/shared'
import { ApiError, post } from '../lib/api'
import Page from '../components/Page.vue'
import Field from '../components/Field.vue'
import Icon from '../components/Icon.vue'
import OkCard from '../components/OkCard.vue'
const route = useRoute()
const f = reactive({ password: '', confirm: '' })
const err = reactive<Record<string, string>>({})
const busy = ref(false)
const done = ref(false)
async function submit() {
  Object.keys(err).forEach((k) => delete err[k])
  const r = resetSchema.safeParse({ token: route.query.token, password: f.password })
  if (!r.success) for (const i of r.error.issues) err[String(i.path[0])] ??= i.message
  if (f.confirm !== f.password) err.confirm = '兩次輸入的密碼不一樣'
  if (err.token) err.password = '重設連結無效，請重新申請'
  if (Object.keys(err).length) return
  busy.value = true
  try {
    await post('/auth/reset', r.data)
    done.value = true
  } catch (e) {
    err.password = e instanceof ApiError ? e.message : '重設失敗'
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <OkCard v-if="done" title="密碼已重設">請用新密碼重新登入。其他裝置已自動登出。
    <template #actions><RouterLink class="btn" to="/login">重新登入</RouterLink></template></OkCard>
  <Page v-else title="重設密碼" side="auth">
    <form novalidate @submit.prevent="submit">
      <Field v-model="f.password" label="新密碼" type="password" autocomplete="new-password" placeholder="8 碼以上，需含英文與數字" :error="err.password" />
      <Field v-model="f.confirm" label="確認新密碼" type="password" autocomplete="new-password" placeholder="請再輸入一次新密碼" :error="err.confirm" />
      <button class="btn pill" style="width:100%" :disabled="busy"><span v-if="busy" class="spin" /><Icon v-else n="check" />確認重設</button>
    </form>
  </Page>
</template>
