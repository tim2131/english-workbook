<script setup lang="ts">
import { reactive, ref } from 'vue'
import { DEFAULT_PREFS, FONT_SIZES, type Me, type Prefs } from '@ewb/shared'
import { ApiError, put } from '../lib/api'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
const s = useSession()
const p = reactive<Prefs>({ ...DEFAULT_PREFS, ...s.me?.prefs })
const saving = ref(false)
async function set<K extends keyof Prefs>(k: K, v: Prefs[K]) {
  const old = p[k]
  p[k] = v
  saving.value = true
  try { s.me = (await put<{ me: Me }>('/me/prefs', p)).me } catch (e) { p[k] = old; s.say(e instanceof ApiError ? e.message : '儲存失敗', true) } finally { saving.value = false }
}
const SW: [keyof Prefs, string, string][] = [['remindExpire', '題本到期提醒', '到期前 7 天'], ['remindDaily', '每日練習提醒', '每天 21:00'], ['promo', '優惠與新題本', '']]
</script>
<template>
  <Page title="偏好設定" side="member">
    <p class="eyebrow" style="margin:0 0 10px">通知</p>
    <div class="list">
      <button v-for="[k, a, b] in SW" :key="k" class="row" role="switch" :aria-checked="!!p[k]" style="width:100%" @click="set(k, !p[k] as never)">
        <span class="row-l"><span class="a">{{ a }}</span><span v-if="b" class="b">{{ b }}</span></span><span class="switch" :class="{ on: p[k] }"><i /></span></button></div>
    <p class="eyebrow" style="margin:20px 0 10px">作答</p>
    <div class="list">
      <div class="row static"><span class="row-l"><span class="a">錄音播放次數</span><span class="b">模擬測驗固定 1 次（不開放調整）</span></span><span class="chip n">比照正式測驗</span></div>
      <button class="row" role="switch" :aria-checked="p.autoCheck" style="width:100%" @click="set('autoCheck', !p.autoCheck)">
        <span class="row-l"><span class="a">練習模式自動對答案</span><span class="b">選完立即顯示解析</span></span><span class="switch" :class="{ on: p.autoCheck }"><i /></span></button>
      <div class="row static"><span class="row-l"><span class="a">字級</span></span>
        <span class="fchips" style="margin:0;flex-wrap:nowrap"><button v-for="f in FONT_SIZES" :key="f" :class="{ on: p.fontSize === f }" :aria-pressed="p.fontSize === f" @click="set('fontSize', f)">{{ f }}</button></span></div>
    </div>
    <p class="tiny" style="margin-top:18px">{{ saving ? '儲存中…' : '變更會自動儲存，換裝置登入也會套用。' }}</p>
  </Page>
</template>
