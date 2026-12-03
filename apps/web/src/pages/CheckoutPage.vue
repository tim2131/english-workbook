<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { INVOICE_TYPES, PAY_METHODS, type Book } from '@ewb/shared'
import { ApiError, get, post } from '../lib/api'
import { money } from '../lib/format'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
import Modal from '../components/Modal.vue'
import CheckBox from '../components/CheckBox.vue'
interface Cart { items: { book: Book; selected: boolean }[]; subtotal: number; discount: number; total: number }
const s = useSession()
const router = useRouter()
const cart = ref<Cart | null>(null)
const method = ref<(typeof PAY_METHODS)[number]>('信用卡')
const invoice = ref<(typeof INVOICE_TYPES)[number]>('會員載具')
const fail = ref(false)
const busy = ref(false)
const paid = ref<{ orderNo: string; ids: string[] } | null>(null)
const items = computed(() => cart.value?.items.filter((i) => i.selected).map((i) => i.book) ?? [])
const LABEL: Record<string, string> = { 信用卡: '信用卡　•••• 4821', 'LINE Pay': 'LINE Pay', 超商代碼繳費: '超商代碼繳費', 'ATM 轉帳': 'ATM 轉帳' }
onMounted(async () => {
  cart.value = await get<Cart>('/cart')
  if (!items.value.length) { s.say('請先在購物車勾選要結帳的題本'); router.replace('/cart') }
})
async function pay() {
  busy.value = true
  try {
    const ids = items.value.map((b) => b.id)
    const r = await post<{ orderNo: string }>('/checkout', { bookIds: ids, method: method.value, invoice: invoice.value, simulateFail: fail.value })
    await s.refreshCart()
    paid.value = { orderNo: r.orderNo, ids }
  } catch (e) {
    if (e instanceof ApiError && e.code === 'PAYMENT_FAILED') router.push({ path: '/checkout/failed', query: { msg: e.message } })
    else s.say(e instanceof ApiError ? e.message : '付款失敗', true)
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <Page side="shop" body-style="padding-top:0">
    <div v-if="!cart" class="loading"><span class="spin" />載入中…</div>
    <template v-else>
      <div style="position:sticky;top:0;background:var(--paper);padding:16px 0 12px;z-index:2">
        <p class="sechead" style="margin:0 0 8px">結帳<i class="bar" /></p>
        <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;background:var(--key);color:#fff;border-radius:6px;padding:10px 14px">
          <span style="font-size:12.5px;opacity:.9">{{ items.length }} 件題本</span><span class="mono" style="font-size:18px;font-weight:700">{{ money(cart.total) }}</span></div></div>
      <div class="pcard" style="padding:4px 14px;margin:0 0 4px">
        <div v-for="b in items" :key="b.id" style="display:flex;justify-content:space-between;gap:10px;padding:9px 0;font-size:13px;border-bottom:1px solid var(--line-2)"><span>{{ b.name }}</span><span class="mono">{{ money(b.price) }}</span></div></div>
      <div class="secbar" style="margin-top:6px">付款方式</div>
      <div class="qbox" role="radiogroup" aria-label="付款方式" style="border-radius:6px;border-top:1px solid var(--line)">
        <button v-for="m in PAY_METHODS" :key="m" class="qopt" role="radio" :aria-checked="method === m" :data-on="method === m ? 1 : 0" @click="method = m"><span class="sq" :data-on="method === m ? 1 : 0"><Icon n="check" /></span><span class="tx">{{ LABEL[m] }}</span></button></div>
      <div class="secbar">發票資訊</div>
      <div class="qbox" role="radiogroup" aria-label="發票" style="border-radius:6px;border-top:1px solid var(--line)">
        <button v-for="v in INVOICE_TYPES" :key="v" class="qopt" role="radio" :aria-checked="invoice === v" :data-on="invoice === v ? 1 : 0" @click="invoice = v"><span class="sq" :data-on="invoice === v ? 1 : 0"><Icon n="check" /></span><span class="tx">{{ v }}{{ v === '會員載具' ? '（預設）' : '' }}</span></button></div>
      <div class="dark">
        <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:5px"><span style="opacity:.85">小計（{{ items.length }} 件）</span><span class="mono">{{ money(cart.subtotal) }}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:8px"><span style="opacity:.85">組合優惠</span><span class="mono">− {{ money(cart.discount) }}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:700;padding-top:9px;border-top:1px solid rgba(255,255,255,.28)"><span>應付金額</span><span class="mono">{{ money(cart.total) }}</span></div></div>
      <div class="demo-note"><b>示範環境：</b>付款為模擬流程，不會真的扣款。<CheckBox v-model="fail" label="模擬付款失敗（看失敗時的畫面）" box-style="margin-top:4px" /></div>
      <p class="tiny" style="margin:0 0 14px">付款完成後題本立即開通，可在「我的題本」找到。</p>
      <div style="display:flex;gap:9px">
        <RouterLink class="btn out pill" to="/cart"><Icon n="back" />返回</RouterLink>
        <button class="btn pill" :disabled="busy || !items.length" :aria-busy="busy" @click="pay"><span v-if="busy" class="spin" /><Icon v-else n="check" />確認付款</button></div>
    </template>
    <Modal :open="!!paid" title="付款完成" :closable="false">
      <p>題本已開通（訂單 {{ paid?.orderNo }}），可在「我的題本」找到，或現在直接開始作答。</p>
      <template #actions>
        <RouterLink class="btn out sm" to="/library">我的題本</RouterLink>
        <RouterLink class="btn sm" :to="`/library/${paid?.ids[0]}/start`">開始作答</RouterLink>
      </template>
    </Modal>
  </Page>
</template>
