<script setup lang="ts">
// 訂單明細：品項、金額、付款與發票、會員；已付款可退款（填原因→確認→收回題本使用權）
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ApiError, get, post } from '../../lib/api'
import { money, ymdhm } from '../../lib/format'
import { ORDER_ST } from '../../lib/admin'
import { useSession } from '../../stores/session'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import Modal from '../../components/Modal.vue'
import AHead from '../../components/admin/AHead.vue'
interface O {
  orderNo: string; status: string; method: string; invoice: string; subtotal: number; discount: number; total: number; createdAt: string
  refundedAt: string | null; refundReason: string | null; member: { id: number; name: string; email: string; phone: string }
  items: { id: string; name: string; kind: string; price: number; attempts: number }[]
}
const route = useRoute()
const s = useSession()
const o = ref<O | null>(null)
const err = ref('')
const ask = ref(false)
const reason = ref('')
const rerr = ref('')
const busy = ref(false)
const REASONS = ['考生重複購買', '考生申請退款（未作答）', '付款金額有誤', '系統問題補償']
async function load() {
  try { o.value = (await get<{ order: O }>(`/admin/orders/${route.params.no}`)).order } catch (e) { err.value = (e as Error).message }
}
onMounted(load)
const used = computed(() => o.value?.items.some((i) => i.attempts > 0) ?? false)
async function refund() {
  rerr.value = ''
  if (reason.value.trim().length < 2) return (rerr.value = '請填寫退款原因')
  busy.value = true
  try {
    const r = await post<{ message: string }>(`/admin/orders/${route.params.no}/refund`, { reason: reason.value.trim() })
    ask.value = false
    s.say(r.message)
    await load()
  } catch (e) { rerr.value = e instanceof ApiError ? e.message : '退款失敗' } finally { busy.value = false }
}
</script>
<template>
  <Page>
    <p v-if="err" class="empty">{{ err }}</p>
    <div v-else-if="!o" class="loading"><span class="spin" />載入中…</div>
    <template v-else>
      <AHead :title="`訂單 ${o.orderNo}`" :sub="`建立於 ${ymdhm(o.createdAt)}・${o.method}`">
        <button v-if="o.status === 'paid'" class="btn danger sm" @click="ask = true; reason = ''; rerr = ''"><Icon n="restore" />辦理退款</button>
      </AHead>
      <div class="dgrid">
        <div>
          <section class="panel">
            <div class="panel-h"><h4><Icon n="tBook" />購買品項</h4><span class="chip" :class="ORDER_ST[o.status]?.[1]">{{ ORDER_ST[o.status]?.[0] }}</span></div>
            <div class="list">
              <RouterLink v-for="i in o.items" :key="i.id" class="row" :to="`/admin/books/${i.id}`">
                <span class="row-l"><span class="a">{{ i.name }}</span><span class="b">{{ i.kind }}・{{ i.attempts ? `考生已作答 ${i.attempts} 次` : '尚未作答' }}</span></span>
                <span class="mono" style="font-weight:600">{{ money(i.price) }}</span>
              </RouterLink>
            </div>
            <div class="totals">
              <div><span>小計</span><span>{{ money(o.subtotal) }}</span></div>
              <div v-if="o.discount"><span>組合優惠</span><span>− {{ money(o.discount) }}</span></div>
              <div class="sum"><span>{{ o.status === 'refunded' ? '已退款金額' : '實付金額' }}</span><span>{{ money(o.total) }}</span></div>
            </div>
          </section>
          <section v-if="o.status === 'refunded'" class="panel">
            <div class="panel-h"><h4><Icon n="restore" />退款紀錄</h4></div>
            <dl class="dl"><dt>退款時間</dt><dd class="num">{{ ymdhm(o.refundedAt) }}</dd><dt>退款原因</dt><dd>{{ o.refundReason }}</dd><dt>題本使用權</dt><dd>已收回</dd></dl>
          </section>
          <p v-if="o.status === 'failed'" class="note"><b>付款未完成：</b>考生沒有取得題本使用權，不需要退款。可以聯繫考生改用其他付款方式重新購買。</p>
        </div>
        <aside>
          <section class="panel">
            <div class="panel-h"><h4><Icon n="user" />購買會員</h4><RouterLink :to="`/admin/members/${o.member.id}`">會員資料<Icon n="chev" /></RouterLink></div>
            <dl class="dl"><dt>姓名</dt><dd>{{ o.member.name }}</dd><dt>信箱</dt><dd>{{ o.member.email }}</dd><dt>手機</dt><dd class="num">{{ o.member.phone }}</dd></dl>
          </section>
          <section class="panel">
            <div class="panel-h"><h4><Icon n="receipt" />付款與發票</h4></div>
            <dl class="dl"><dt>付款方式</dt><dd>{{ o.method }}</dd><dt>發票</dt><dd>{{ o.invoice }}</dd><dt>訂單編號</dt><dd class="num">{{ o.orderNo }}</dd></dl>
          </section>
        </aside>
      </div>
      <Modal :open="ask" title="確定要退款嗎？" @close="ask = false">
        <p>退還 <b class="mono" style="color:var(--ink)">{{ money(o.total) }}</b> 給 {{ o.member.name }}，並收回這筆訂單的 {{ o.items.length }} 本題本使用權。退款後無法復原。</p>
        <p v-if="used" class="note" style="background:var(--flag-soft);color:#6B4A12"><b>注意：</b>考生已經使用過其中的題本。</p>
        <div>
          <label class="fl" for="rf-reason"><b>※</b>退款原因</label>
          <div class="fi" :class="{ bad: !!rerr }" style="margin-bottom:8px"><input id="rf-reason" v-model="reason" maxlength="100" placeholder="例如：考生重複購買" /></div>
          <div class="tmpl" style="margin:0"><button v-for="t in REASONS" :key="t" type="button" @click="reason = t">{{ t }}</button></div>
          <p v-if="rerr" class="ferr" style="margin:8px 0 0">{{ rerr }}</p>
        </div>
        <template #actions><button class="btn out sm" @click="ask = false">取消</button><button class="btn danger sm" :disabled="busy" @click="refund"><span v-if="busy" class="spin" />確定退款</button></template>
      </Modal>
    </template>
  </Page>
</template>
