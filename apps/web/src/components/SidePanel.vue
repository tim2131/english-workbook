<script setup lang="ts">
// 平板右側欄：購買須知／學習概況／會員卡片／品牌介紹
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { get } from '../lib/api'
import { useSession } from '../stores/session'
import Icon from './Icon.vue'
const props = defineProps<{ kind: 'shop' | 'study' | 'member' | 'auth' }>()
const s = useSession()
const route = useRoute()
interface Stats { days: { date: string; count: number }[]; total: number; streak: number; lastScore: number | null; target: number; weak: { part: number; type: string; rate: number } | null; owned: number; attempts: number; codes: number }
const st = ref<Stats | null>(null)
onMounted(async () => {
  if ((props.kind === 'study' || props.kind === 'member') && s.me) st.value = await get<Stats>('/stats').catch(() => null)
})
const WD = ['日', '一', '二', '三', '四', '五', '六']
const bars = computed(() => {
  const max = Math.max(1, ...(st.value?.days.map((d) => d.count) ?? [1]))
  return (st.value?.days ?? []).map((d, i, a) => ({ label: WD[new Date(d.date + 'T00:00:00+08:00').getDay()], h: Math.max(6, Math.round((d.count / max) * 100)), on: i === a.length - 1, n: d.count }))
})
const initial = computed(() => s.me?.name.slice(0, 1) ?? '')
</script>
<template>
  <template v-if="kind === 'shop'">
    <div class="scard"><h5><Icon n="check" />購買須知</h5>
      <ul class="slist">
        <li><Icon n="check" /><span>購買後永久開通，不限次數重做</span></li>
        <li><Icon n="check" /><span>手機、平板登入同一帳號，進度自動同步</span></li>
        <li><Icon n="check" /><span>一次購買 2 本，折抵 NT$ 30</span></li>
        <li><Icon n="check" /><span>支援信用卡、LINE Pay、超商、ATM（示範環境不會真的扣款）</span></li>
      </ul></div>
    <div v-if="route.name === 'redeem'" class="scard warm"><h5><Icon n="warn" />代碼使用說明</h5>
      <p>代碼格式為 XXXX-XXXX-XXXX，不分大小寫。每組代碼限兌換一次，兌換後題本會出現在「我的題本」。</p></div>
    <div v-else class="scard key"><h5><Icon n="plus" />有兌換代碼？</h5>
      <p>補習班、學校或活動發放的代碼，可直接開通題本。</p>
      <RouterLink class="sbtn" to="/redeem">輸入兌換代碼</RouterLink></div>
    <div class="scard"><h5><Icon n="phone" />需要協助</h5><p>週一至週五 09:00–18:00<br>(02) 0000-0000<br>service@example.com</p></div>
  </template>

  <template v-else-if="kind === 'study'">
    <div class="scard"><h5><Icon n="clock" />本週學習</h5>
      <div style="display:flex;align-items:baseline;gap:6px"><span class="sbig">{{ st?.total ?? '—' }}</span><span class="tiny">題　·　連續 {{ st?.streak ?? 0 }} 天</span></div>
      <div class="sweek"><span v-for="(b, i) in bars" :key="i" :title="`${b.n} 題`"><i :class="{ on: b.on }" :style="{ height: b.h + '%' }" /><b>{{ b.label }}</b></span></div></div>
    <div class="scard"><h5><Icon n="ruler" :size="16" />最近一次成績</h5>
      <div style="display:flex;align-items:baseline;justify-content:space-between"><span class="sbig">{{ st?.lastScore ?? '—' }}</span><span class="tiny">目標 {{ st?.target ?? 750 }}</span></div>
      <div class="sprog"><i :style="{ width: Math.min(100, Math.round(((st?.lastScore ?? 0) / (st?.target ?? 750)) * 100)) + '%' }" /></div>
      <p v-if="st?.lastScore">{{ st.lastScore >= st.target ? '已達標！可以挑戰更高目標。' : `再進步 ${st.target - st.lastScore} 分就達標。` }}</p>
      <p v-else>完成一回模擬測驗後，這裡會顯示成績。</p></div>
    <div v-if="route.name === 'weak'" class="scard key"><h5><Icon n="bolt" />今天的建議</h5>
      <p>挑答對率最低的題型，用練習題本做 20 題，約 25 分鐘。</p>
      <RouterLink class="sbtn" to="/library">前往我的題本</RouterLink></div>
    <div v-else-if="st?.weak" class="scard warm"><h5><Icon n="warn" />弱點提醒</h5>
      <p>Part {{ st.weak.part }}「{{ st.weak.type }}」答對率 {{ st.weak.rate }}%，是目前最需要加強的題型。</p>
      <RouterLink class="sbtn out" to="/weak">看弱點分析</RouterLink></div>
  </template>

  <template v-else-if="kind === 'member'">
    <div class="scard"><div style="display:flex;gap:12px;align-items:center"><span class="avatar">{{ initial }}</span>
      <span style="min-width:0"><b style="display:block;font-size:15px">{{ s.me?.name }}</b><span class="tiny" style="word-break:break-all">{{ s.me?.email }}</span></span></div>
      <div class="sstat"><span><b>{{ st?.owned ?? '—' }}</b><em>題本</em></span><span><b>{{ st?.attempts ?? '—' }}</b><em>作答</em></span><span><b>{{ st?.codes ?? '—' }}</b><em>代碼</em></span></div></div>
    <div class="scard key"><h5><Icon n="phone" />客服聯絡</h5><p>週一至週五 09:00–18:00<br>(02) 0000-0000<br>service@example.com</p>
      <RouterLink v-if="route.name === 'feedback'" class="sbtn" to="/faq">先看常見問題</RouterLink>
      <RouterLink v-else class="sbtn" to="/feedback">問題回饋</RouterLink></div>
  </template>

  <template v-else>
    <div class="scard key" style="padding:22px 20px"><h5 style="font-size:17px;margin-bottom:4px">英語題本</h5>
      <p style="opacity:.9;margin-bottom:16px">模擬測驗與分項練習</p>
      <ul class="slist"><li><Icon n="check" /><span>四大 Part 分項練習</span></li><li><Icon n="check" /><span>每題都有中文解析</span></li>
        <li><Icon n="check" /><span>成績與弱點分析</span></li><li><Icon n="check" /><span>手機、平板進度同步，可安裝到主畫面</span></li></ul></div>
    <div class="scard"><h5><Icon n="idcard" />作品集示範</h5><p>每位訪客都有一份獨立的示範資料，24 小時後自動清除；註冊、付款都是模擬，不會寄信或扣款。</p></div>
  </template>
</template>
