<script setup lang="ts">
// 管理者／補習班的帳號頁：基本資料、修改密碼、切換身分說明、重設示範資料、登出
import { useRouter } from 'vue-router'
import { ref } from 'vue'
import { post } from '../../lib/api'
import { ymd } from '../../lib/format'
import { ROLE_NAME } from '../../lib/nav'
import { useSession } from '../../stores/session'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import Modal from '../../components/Modal.vue'
const s = useSession()
const router = useRouter()
const ask = ref<null | 'logout' | 'reset'>(null)
async function logout() { await s.logout(); ask.value = null; s.say('已登出'); router.replace('/login') }
async function reset() { await post('/demo/reset'); s.me = null; s.cartCount = 0; s.fbPending = 0; ask.value = null; s.say('示範資料已恢復成初始狀態'); router.replace('/login') }
const CAN: Record<string, string[]> = {
  admin: ['查看營收、訂單與會員', '辦理退款、停權或恢復帳號', '產生、匯出、作廢兌換代碼', '修改題本與題目內容', '回覆考生的問題回饋'],
  partner: ['查看發給本單位的代碼與兌換狀況', '匯出未兌換的代碼發給學生', '查看用本單位代碼的學生成績與弱點'],
}
</script>
<template>
  <Page title="帳號設定">
    <div class="dgrid">
      <div>
        <section class="panel">
          <div class="prof"><span class="avatar">{{ s.me?.name.slice(0, 1) }}</span>
            <div><h3>{{ s.me?.name }}<span class="chip i">{{ ROLE_NAME[s.role] }}</span></h3><p>{{ s.role === 'partner' ? s.me?.channel : '英語題本 營運團隊' }}</p></div></div>
          <dl class="dl"><dt>電子信箱</dt><dd>{{ s.me?.email }}</dd><dt>手機</dt><dd class="num">{{ s.me?.phone }}</dd><dt>建立日</dt><dd class="num">{{ ymd(s.me?.createdAt ?? null) }}</dd></dl>
        </section>
        <div class="list" style="margin-bottom:14px">
          <RouterLink class="row" to="/account/password"><span class="row-l"><span class="a">修改密碼</span><span class="b">修改後其他裝置會自動登出</span></span><span style="color:var(--ink-3)"><Icon n="chev" /></span></RouterLink>
          <button class="row" @click="ask = 'reset'"><span class="row-l"><span class="a">重設示範資料</span><span class="b">把這個示範環境恢復成初始狀態</span></span><span style="color:var(--ink-3)"><Icon n="replay" /></span></button>
        </div>
        <button class="btn out pill" style="width:100%" @click="ask = 'logout'"><Icon n="logout" />登出</button>
      </div>
      <aside>
        <section class="panel">
          <div class="panel-h"><h4><Icon n="check" />這個身分可以</h4></div>
          <ul class="slist"><li v-for="c in CAN[s.role] ?? []" :key="c"><Icon n="check" />{{ c }}</li></ul>
        </section>
        <p class="note">想看其他身分？登出後在登入頁切換「考生／管理者／補習班」，三個示範帳號密碼相同。</p>
      </aside>
    </div>
    <Modal :open="ask === 'logout'" title="確定要登出嗎？" @close="ask = null"><p>登出後可以在登入頁切換其他示範身分。</p>
      <template #actions><button class="btn out sm" @click="ask = null">取消</button><button class="btn sm" @click="logout">確定登出</button></template></Modal>
    <Modal :open="ask === 'reset'" title="重設示範資料？" @close="ask = null"><p>這個示範環境的所有修改（退款、停權、代碼、題目、回覆）都會清除，恢復成初始的示範資料。</p>
      <template #actions><button class="btn out sm" @click="ask = null">取消</button><button class="btn danger sm" @click="reset">確定重設</button></template></Modal>
  </Page>
</template>
