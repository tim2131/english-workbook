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
import { HOME } from '../lib/nav'
const s = useSession()
const router = useRouter()
const route = useRoute()
const f = reactive({ email: s.demo.email, password: s.demo.password, remember: true })
const err = reactive<Record<string, string>>({})
const busy = ref(false)
// 示範帳號切換：考生／管理者／補習班，密碼相同
const ROLE_HINT: Record<string, string> = { member: '購買題本、模擬測驗、查看成績與弱點', admin: '營運總覽、訂單退款、代碼批次、題庫與會員管理', partner: '發給學生的代碼、學生成績與班級弱點' }
const ROLE_IC: Record<string, string> = { member: 'tUser', admin: 'gauge', partner: 'school' }
const pick = (email: string) => { f.email = email; f.password = s.demo.password; Object.keys(err).forEach((k) => delete err[k]) }
async function submit() {
  Object.keys(err).forEach((k) => delete err[k])
  if (!f.email) err.email = '請輸入帳號（電子信箱）'
  if (!f.password) err.password = '請輸入密碼'
  if (Object.keys(err).length) return
  busy.value = true
  try {
    const r = await post<{ me: Me }>('/auth/login', f)
    s.me = r.me
    await s.afterLogin()
    s.say(`歡迎回來，${r.me.name}`)
    // 只有同一身分的頁面才導回原頁，否則到該身分的首頁
    const home = HOME[r.me.role]
    const next = typeof route.query.next === 'string' && route.query.next.startsWith('/') ? route.query.next : home
    const nextRole = router.resolve(next).meta.role
    router.replace(r.me.role === 'member' ? (nextRole ? home : next) : nextRole === r.me.role ? next : home)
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
    <div v-if="s.accounts.length" class="rolepick" role="radiogroup" aria-label="選擇示範身分">
      <button v-for="a in s.accounts" :key="a.role" type="button" role="radio" :aria-checked="f.email === a.email" :class="{ on: f.email === a.email }" @click="pick(a.email)">
        <Icon :n="ROLE_IC[a.role]" /><b>{{ a.label }}</b><span>{{ a.name }}</span>
      </button>
    </div>
    <p v-if="s.accounts.find((a) => a.email === f.email)" class="rolehint">{{ ROLE_HINT[s.accounts.find((a) => a.email === f.email)!.role] }}</p>
    <form novalidate @submit.prevent="submit">
      <Field v-model="f.email" label="帳號" type="email" inputmode="email" autocomplete="username" placeholder="電子信箱" :error="err.email" />
      <Field v-model="f.password" label="密碼" type="password" autocomplete="current-password" placeholder="請輸入密碼" :error="err.password" />
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:-6px 0 20px">
        <CheckBox v-model="f.remember" label="記住我（30 天內免登入）" />
        <RouterLink to="/forgot" style="font-size:12.5px;color:var(--wrong);text-decoration:underline">忘記密碼</RouterLink></div>
      <button class="btn pill" style="width:100%;margin-bottom:10px" :aria-busy="busy" :disabled="busy"><span v-if="busy" class="spin" /><Icon v-else n="login" />登入</button>
    </form>
    <RouterLink class="btn out pill" style="width:100%" to="/register"><Icon n="user" />註冊</RouterLink>
    <p class="tiny" style="margin:20px 0 0;text-align:center;line-height:1.9">示範帳號已帶入，選好身分直接按「登入」即可體驗<br>（三個身分密碼都是 {{ s.demo.password }}）</p>
  </Page>
</template>
