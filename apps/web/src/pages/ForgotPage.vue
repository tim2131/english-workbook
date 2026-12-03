<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { forgotSchema } from '@ewb/shared'
import { ApiError, post } from '../lib/api'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Field from '../components/Field.vue'
import Icon from '../components/Icon.vue'
const s = useSession()
const router = useRouter()
const email = ref(s.demo.email)
const err = ref('')
const busy = ref(false)
async function submit() {
  const r = forgotSchema.safeParse({ email: email.value })
  if (!r.success) return (err.value = r.error.issues[0].message)
  busy.value = true
  try {
    const out = await post<{ resetToken: string | null }>('/auth/forgot', r.data)
    router.push({ path: '/forgot/sent', query: { email: r.data.email, ...(out.resetToken ? { t: out.resetToken } : {}) } })
  } catch (e) {
    err.value = e instanceof ApiError ? e.message : '送出失敗'
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <Page title="忘記密碼" side="auth">
    <p class="tiny" style="margin:0 0 16px;text-align:center">輸入註冊時的信箱，我們會寄一封重設連結給你</p>
    <form novalidate @submit.prevent="submit">
      <Field v-model="email" label="電子信箱" type="email" inputmode="email" autocomplete="email" :error="err" />
      <button class="btn pill" style="width:100%;margin-bottom:10px" :disabled="busy"><span v-if="busy" class="spin" /><Icon v-else n="mail" />送出</button>
    </form>
    <RouterLink class="btn out pill" style="width:100%" to="/login"><Icon n="back" />返回登入</RouterLink>
  </Page>
</template>
