<script setup lang="ts">
// 會員資料：基本資料、擁有題本（購買／代碼）、訂單、作答紀錄、回饋；停權／恢復、寄送重設密碼信
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ApiError, get, patch as _p, post } from '../../lib/api'
import { money, ymd, ymdhm } from '../../lib/format'
import { ago, ORDER_ST, scoreTone } from '../../lib/admin'
import { useSession } from '../../stores/session'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import Modal from '../../components/Modal.vue'
interface D {
  member: { id: number; name: string; email: string; phone: string; verified: boolean; status: string; createdAt: string; lastLoginAt: string | null; locked: boolean }
  owned: { bookId: string; name: string; kind: string; source: string; ref: string; createdAt: string }[]
  orders: { orderNo: string; status: string; total: number; createdAt: string }[]
  attempts: { id: number; book: string; mode: string; status: string; score: number | null; correct: number; total: number; at: string }[]
  feedback: { id: number; category: string; content: string; replied: boolean; createdAt: string }[]
}
const route = useRoute()
const s = useSession()
const d = ref<D | null>(null)
const err = ref('')
const ask = ref<null | 'status' | 'reset'>(null)
const reason = ref('')
const busy = ref(false)
async function load() { try { d.value = await get<D>(`/admin/members/${route.params.id}`) } catch (e) { err.value = (e as Error).message } }
onMounted(load)
async function toggle() {
  if (!d.value) return
  busy.value = true
  try {
    const next = d.value.member.status === 'suspended' ? 'active' : 'suspended'
    const r = await _p<{ message: string }>(`/admin/members/${d.value.member.id}/status`, { status: next, reason: reason.value.trim() || undefined })
    s.say(r.message); ask.value = null; reason.value = ''; await load()
  } catch (e) { s.say(e instanceof ApiError ? e.message : '操作失敗', true) } finally { busy.value = false }
}
async function reset() {
  if (!d.value) return
  busy.value = true
  try { const r = await post<{ message: string }>(`/admin/members/${d.value.member.id}/reset`); s.say(r.message); ask.value = null } catch (e) { s.say(e instanceof ApiError ? e.message : '寄送失敗', true) } finally { busy.value = false }
}
const MODE: Record<string, string> = { exam: '模擬測驗', practice: '練習' }
</script>
<template>
  <Page>
    <p v-if="err" class="empty">{{ err }}</p>
    <div v-else-if="!d" class="loading"><span class="spin" />載入中…</div>
    <template v-else>
      <div class="dgrid flip">
        <aside>
          <section class="panel">
            <div class="prof"><span class="avatar" :style="d.member.status === 'suspended' ? 'background:var(--line-3)' : ''">{{ d.member.name.slice(0, 1) }}</span>
              <div style="min-width:0"><h3>{{ d.member.name }}<span class="chip" :class="d.member.status === 'suspended' ? 'w' : 'd'">{{ d.member.status === 'suspended' ? '已停權' : '正常' }}</span></h3><p>會員編號 #{{ d.member.id }}</p></div></div>
            <dl class="dl">
              <dt>電子信箱</dt><dd>{{ d.member.email }}<span class="chip" :class="d.member.verified ? 'd' : 'f'" style="margin-left:6px;font-size:10.5px;padding:1px 7px">{{ d.member.verified ? '已驗證' : '未驗證' }}</span></dd>
              <dt>手機</dt><dd class="num">{{ d.member.phone }}</dd>
              <dt>註冊日</dt><dd class="num">{{ ymd(d.member.createdAt) }}</dd>
              <dt>最近登入</dt><dd>{{ d.member.lastLoginAt ? ymdhm(d.member.lastLoginAt) : '從未登入' }}</dd>
              <template v-if="d.member.locked"><dt>登入鎖定</dt><dd style="color:var(--wrong)">密碼錯誤次數過多，暫時鎖定中</dd></template>
            </dl>
            <div class="acts" style="margin-top:16px">
              <button class="btn out sm" @click="ask = 'reset'"><Icon n="mail" />寄送重設密碼信</button>
              <button v-if="d.member.status === 'suspended'" class="btn sm" @click="ask = 'status'; reason = ''"><Icon n="restore" />恢復帳號</button>
              <button v-else class="btn out sm danger-o" @click="ask = 'status'; reason = ''"><Icon n="ban" />停權</button>
            </div>
          </section>
          <section class="panel">
            <div class="panel-h"><h4><Icon n="message" />問題回饋</h4><RouterLink :to="`/admin/feedback?q=${encodeURIComponent(d.member.name)}`">全部<Icon n="chev" /></RouterLink></div>
            <ul v-if="d.feedback.length" class="feed">
              <li v-for="f in d.feedback" :key="f.id"><i class="dot" :class="f.replied ? 'n' : 'f'" /><span class="bd"><b>{{ f.category }}</b>・{{ f.replied ? '已回覆' : '待回覆' }}<p>{{ f.content }}</p></span><span class="tm">{{ ago(f.createdAt) }}</span></li>
            </ul>
            <p v-else class="tiny">沒有回饋紀錄</p>
          </section>
        </aside>
        <div>
          <section class="panel">
            <div class="panel-h"><h4><Icon n="tBook" />擁有的題本・{{ d.owned.length }} 本</h4></div>
            <div v-if="d.owned.length" class="list">
              <div v-for="o in d.owned" :key="o.bookId" class="row static">
                <span class="row-l"><span class="a">{{ o.name }}</span><span class="b">{{ ymd(o.createdAt) }} 開通・<span class="mono">{{ o.ref }}</span></span></span>
                <span class="chip" :class="o.source === 'purchase' ? 'i' : 'f'">{{ o.source === 'purchase' ? '購買' : '代碼兌換' }}</span>
              </div>
            </div>
            <p v-else class="tiny">還沒有題本</p>
          </section>
          <section class="panel">
            <div class="panel-h"><h4><Icon n="receipt" />訂單</h4><RouterLink :to="`/admin/orders?q=${encodeURIComponent(d.member.email)}`">全部訂單<Icon n="chev" /></RouterLink></div>
            <div v-if="d.orders.length" class="list">
              <RouterLink v-for="o in d.orders" :key="o.orderNo" class="row" :to="`/admin/orders/${o.orderNo}`">
                <span class="row-l"><span class="a mono">{{ o.orderNo }}</span><span class="b">{{ ymdhm(o.createdAt) }}・{{ money(o.total) }}</span></span>
                <span style="display:flex;align-items:center;gap:8px"><span class="chip" :class="ORDER_ST[o.status]?.[1]">{{ ORDER_ST[o.status]?.[0] }}</span><span style="color:var(--ink-3)"><Icon n="chev" /></span></span>
              </RouterLink>
            </div>
            <p v-else class="tiny">沒有訂單</p>
          </section>
          <section class="panel">
            <div class="panel-h"><h4><Icon n="clock" />最近作答</h4></div>
            <div v-if="d.attempts.length" class="tblwrap">
              <table class="atable tight">
                <thead><tr><th>題本</th><th>模式</th><th class="r">成績</th><th>時間</th></tr></thead>
                <tbody>
                  <tr v-for="a in d.attempts" :key="a.id">
                    <td class="main"><span class="t1">{{ a.book }}</span></td>
                    <td data-label="模式">{{ MODE[a.mode] }}<span v-if="a.status !== 'submitted'" class="chip n" style="margin-left:6px">作答中</span></td>
                    <td data-label="成績" class="r"><span v-if="a.status !== 'submitted'" class="t2">—</span><span v-else-if="a.mode === 'exam'" class="score-t" :class="scoreTone(a.score)">{{ a.score }}</span><span v-else class="num">{{ a.correct }}/{{ a.total }}</span></td>
                    <td data-label="時間" class="num nowrap">{{ ymdhm(a.at) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p v-else class="tiny">還沒有作答紀錄</p>
          </section>
        </div>
      </div>
      <Modal :open="ask === 'status'" :title="d.member.status === 'suspended' ? `恢復 ${d.member.name} 的帳號？` : `停權 ${d.member.name}？`" @close="ask = null">
        <p v-if="d.member.status === 'suspended'">恢復後考生可以重新登入，原本的題本與作答紀錄都還在。</p>
        <p v-else>停權後考生無法登入，所有已登入的裝置會立即登出。題本與紀錄會保留，可以隨時恢復。</p>
        <div><label class="fl" for="st-r">原因（選填，會寫進操作紀錄）</label><div class="fi" style="margin:0"><input id="st-r" v-model="reason" maxlength="100" :placeholder="d.member.status === 'suspended' ? '例如：已確認身分' : '例如：帳號共用'" /></div></div>
        <template #actions><button class="btn out sm" @click="ask = null">取消</button><button class="btn sm" :class="{ danger: d.member.status !== 'suspended' }" :disabled="busy" @click="toggle">{{ d.member.status === 'suspended' ? '確定恢復' : '確定停權' }}</button></template>
      </Modal>
      <Modal :open="ask === 'reset'" title="寄送重設密碼信？" @close="ask = null">
        <p>會寄一封重設密碼連結到 <b style="color:var(--ink)">{{ d.member.email }}</b>，30 分鐘內有效，並解除登入鎖定。（示範環境不會真的寄信）</p>
        <template #actions><button class="btn out sm" @click="ask = null">取消</button><button class="btn sm" :disabled="busy" @click="reset">寄送</button></template>
      </Modal>
    </template>
  </Page>
</template>
