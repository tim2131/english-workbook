<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { get, post } from '../lib/api'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
import Modal from '../components/Modal.vue'
const s = useSession()
const router = useRouter()
const ask = ref<null | 'logout' | 'reset'>(null)
const replied = ref(0)
onMounted(async () => { replied.value = (await get<{ items: { reply: string | null }[] }>('/feedback')).items.filter((x) => x.reply).length })
const TILES = [['tBook', '我的題本', '/library'], ['tStore', '購買紀錄', '/orders'], ['idcard', '帳號資訊', '/account'], ['edit', '修改資訊', '/account/edit'], ['clock', '使用紀錄', '/history'], ['plus', '代碼紀錄', '/codes'], ['grid', '偏好設定', '/prefs'], ['warn', '常見問題', '/faq']]
async function logout() { await s.logout(); ask.value = null; s.say('已登出'); router.replace('/login') }
async function reset() { await post('/demo/reset'); s.me = null; s.cartCount = 0; ask.value = null; s.say('示範資料已恢復成初始狀態'); router.replace('/login') }
</script>
<template>
  <Page title="會員中心" side="study">
    <div class="dark"><h4><Icon n="user" />會員資料</h4>
      <p>姓名：{{ s.me?.name }}</p><p>電子信箱：{{ s.me?.email }}</p><p>手機：{{ s.me?.phone }}　·　{{ s.me?.verified ? '信箱已驗證' : '信箱未驗證' }}</p></div>
    <div class="tiles"><button v-for="[ic, l, to] in TILES" :key="to" @click="router.push(to)"><Icon :n="ic" /><span>{{ l }}</span></button></div>
    <div class="list">
      <RouterLink class="row" to="/feedback"><span class="row-l"><span class="a">問題回饋</span><span class="b">可帶入題本與題號</span></span><span style="color:var(--ink-3)"><Icon n="chev" /></span></RouterLink>
      <RouterLink class="row" to="/suggestions"><span class="row-l"><span class="a">查看建議</span><span class="b">{{ replied }} 則已回覆</span></span><span style="color:var(--ink-3)"><Icon n="chev" /></span></RouterLink>
      <RouterLink class="row" to="/redeem"><span class="row-l"><span class="a">兌換代碼</span><span class="b">補習班與學校通路</span></span><span style="color:var(--ink-3)"><Icon n="chev" /></span></RouterLink>
      <button class="row" @click="ask = 'reset'"><span class="row-l"><span class="a">重設示範資料</span><span class="b">把這個示範環境恢復成初始狀態</span></span><span style="color:var(--ink-3)"><Icon n="replay" /></span></button>
    </div>
    <div class="dark" style="margin-top:16px"><h4><Icon n="phone" />客服聯絡資訊</h4><p>服務時間：週一至週五 09:00–18:00</p><p>電話：(02) 0000-0000</p><p>信箱：service@example.com</p></div>
    <button class="btn out pill" style="width:100%" @click="ask = 'logout'">登出</button>
    <Modal :open="ask === 'logout'" title="確定要登出嗎？" @close="ask = null"><p>作答進度已自動儲存，下次登入可以從同一題繼續。</p>
      <template #actions><button class="btn out sm" @click="ask = null">取消</button><button class="btn sm" @click="logout">確定登出</button></template></Modal>
    <Modal :open="ask === 'reset'" title="重設示範資料？" @close="ask = null"><p>你在這個示範環境的購買、作答、註冊的帳號都會清除，恢復成初始的示範資料。</p>
      <template #actions><button class="btn out sm" @click="ask = null">取消</button><button class="btn danger sm" @click="reset">確定重設</button></template></Modal>
  </Page>
</template>
