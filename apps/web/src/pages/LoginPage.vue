<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Me } from '@ewb/shared'
import { ApiError, post } from '../lib/api'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Field from '../components/Field.vue'
import CheckBox from '../components/CheckBox.vue'
import Icon from '../components/Icon.vue'
import Logo from '../components/Logo.vue'
const s = useSession()
const router = useRouter()
const route = useRoute()
const f = reactive({ email: s.demo.email, password: s.demo.password, remember: true })
const err = reactive<Record<string, string>>({})
const busy = ref(false)
async function submit() {
  Object.keys(err).forEach((k) => delete err[k])
  if (!f.email) err.email = '請輸入帳號（電子信箱）'
  if (!f.password) err.password = '請輸入密碼'
  if (Object.keys(err).length) return
  busy.value = true
  try {
    const r = await post<{ me: Me }>('/auth/login', f)
    s.me = r.me
    await s.refreshCart()
    s.say(`歡迎回來，${r.me.name}`)
    const next = typeof route.query.next === 'string' && route.query.next.startsWith('/') ? route.query.next : '/'
    router.replace(next)
  } catch (e) {
    err.password = e instanceof ApiError ? e.message : '登入失敗'
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <Page side="auth">
    <div class="authhead"><span class="mk" style="color:#fff"><Logo :size="40" /></span><b>英語題本</b><span>模擬測驗與分項練習</span></div>
    <p class="sechead">會員登入<i class="bar" /></p>
    <form novalidate @submit.prevent="submit">
      <Field v-model="f.email" label="帳號" type="email" inputmode="email" autocomplete="username" placeholder="電子信箱" :error="err.email" />
      <Field v-model="f.password" label="密碼" type="password" autocomplete="current-password" placeholder="請輸入密碼" :error="err.password" />
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:-6px 0 20px">
        <CheckBox v-model="f.remember" label="記住我（30 天內免登入）" />
        <RouterLink to="/forgot" style="font-size:12.5px;color:var(--wrong);text-decoration:underline">忘記密碼</RouterLink></div>
      <button class="btn pill" style="width:100%;margin-bottom:10px" :aria-busy="busy" :disabled="busy"><span v-if="busy" class="spin" /><Icon v-else n="login" />登入</button>
    </form>
    <RouterLink class="btn out pill" style="width:100%" to="/register"><Icon n="user" />註冊</RouterLink>
    <p class="tiny" style="margin:20px 0 0;text-align:center;line-height:1.9">示範帳號已帶入，直接按「登入」即可體驗<br>（{{ s.demo.email }}／{{ s.demo.password }}）</p>
  </Page>
</template>
