<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { registerSchema } from '@ewb/shared'
import { ApiError, post } from '../lib/api'
import Page from '../components/Page.vue'
import Field from '../components/Field.vue'
import CheckBox from '../components/CheckBox.vue'
import Icon from '../components/Icon.vue'
const router = useRouter()
const f = reactive({ email: '', password: '', confirm: '', name: '', phone: '', agree: false })
const err = reactive<Record<string, string>>({})
const busy = ref(false)
async function submit() {
  Object.keys(err).forEach((k) => delete err[k])
  const r = registerSchema.safeParse(f)
  if (!r.success) for (const i of r.error.issues) err[String(i.path[0])] ??= i.message
  if (f.password && f.confirm !== f.password) err.confirm = '兩次輸入的密碼不一樣'
  if (Object.keys(err).length) return
  busy.value = true
  try {
    const out = await post<{ email: string; verifyToken: string }>('/auth/register', r.data)
    router.push({ path: '/register/done', query: { email: out.email, t: out.verifyToken } })
  } catch (e) {
    if (e instanceof ApiError) Object.assign(err, e.fields, Object.keys(e.fields).length ? {} : { email: e.message })
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <Page title="註冊會員" side="auth">
    <form novalidate @submit.prevent="submit">
      <Field v-model="f.email" label="電子信箱" type="email" inputmode="email" autocomplete="email" placeholder="將作為登入帳號" :error="err.email" />
      <Field v-model="f.password" label="密碼" type="password" autocomplete="new-password" placeholder="8 碼以上，需含英文與數字" :error="err.password" />
      <Field v-model="f.confirm" label="確認密碼" type="password" autocomplete="new-password" placeholder="請再輸入一次密碼" :error="err.confirm" />
      <Field v-model="f.name" label="姓名" autocomplete="name" placeholder="請輸入姓名" :maxlength="20" :error="err.name" />
      <Field v-model="f.phone" label="手機號碼" type="tel" inputmode="tel" autocomplete="tel" placeholder="0912-345-678" :error="err.phone" />
      <CheckBox v-model="f.agree" box-style="border:1px solid var(--line);border-radius:5px;margin:2px 0 6px;background:var(--surface);padding:8px 10px">我已閱讀並同意 <u style="color:var(--key)">服務條款</u> 與 <u style="color:var(--key)">隱私權政策</u></CheckBox>
      <p v-if="err.agree" class="ferr" style="margin:4px 0 12px">{{ err.agree }}</p>
      <button class="btn pill" style="width:100%;margin-top:12px" :disabled="busy" :aria-busy="busy"><span v-if="busy" class="spin" /><Icon v-else n="check" />送出註冊</button>
    </form>
    <p class="tiny" style="margin:16px 0 0;text-align:center">送出後需要完成信箱驗證（示範環境不寄信，下一頁可直接驗證）</p>
  </Page>
</template>
