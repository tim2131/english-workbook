<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Book } from '@ewb/shared'
import { ApiError, del, get, post, put } from '../lib/api'
import { money } from '../lib/format'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
interface Cart { items: { book: Book; selected: boolean }[]; subtotal: number; discount: number; total: number; count: number }
const s = useSession()
const router = useRouter()
const cart = ref<Cart | null>(null)
const removed = ref<Book[]>([])
const busy = ref(false)
const apply = (c: Cart) => { cart.value = c; s.cartCount = c.count }
onMounted(async () => apply(await get<Cart>('/cart')))
const selected = computed(() => cart.value?.items.filter((i) => i.selected).map((i) => i.book.id) ?? [])
const allOn = computed(() => !!cart.value?.items.length && selected.value.length === cart.value.items.length)
async function run(fn: () => Promise<Cart>) {
  busy.value = true
  try { apply(await fn()) } catch (e) { s.say(e instanceof ApiError ? e.message : '操作失敗', true) } finally { busy.value = false }
}
const toggle = (id: string) => run(() => put<Cart>('/cart/select', { bookIds: selected.value.includes(id) ? selected.value.filter((x) => x !== id) : [...selected.value, id] }))
const toggleAll = () => run(() => put<Cart>('/cart/select', { bookIds: allOn.value ? [] : cart.value!.items.map((i) => i.book.id) }))
const remove = (b: Book) => run(async () => { const c = await del<Cart>(`/cart/${b.id}`); removed.value.push(b); return c })
const undo = (b: Book) => run(async () => { const c = await post<Cart>('/cart', { bookId: b.id }); removed.value = removed.value.filter((x) => x.id !== b.id); return c })
</script>
<template>
  <Page title="購物車" side="shop">
    <div v-if="!cart" class="loading"><span class="spin" />載入中…</div>
    <template v-else>
      <label v-if="cart.items.length" class="crow" style="margin-bottom:6px;padding:0 2px">
        <input type="checkbox" :checked="allOn" :disabled="busy" @change="toggleAll" /><span class="sq" :data-on="allOn ? 1 : 0"><Icon n="check" /></span><span class="tx">全選（{{ cart.items.length }} 件）</span></label>
      <p v-else-if="!removed.length" class="empty" style="margin-bottom:14px">購物車是空的。<RouterLink class="link" to="/store">去逛逛題本</RouterLink></p>
      <TransitionGroup name="fade" tag="div">
        <div v-for="i in cart.items" :key="i.book.id" class="pcard" style="padding:12px 14px;margin-bottom:10px;display:flex;align-items:center;gap:11px">
          <label class="crow" style="padding:0" :aria-label="`勾選 ${i.book.name}`"><input type="checkbox" :checked="i.selected" :disabled="busy" @change="toggle(i.book.id)" /><span class="sq" :data-on="i.selected ? 1 : 0"><Icon n="check" /></span></label>
          <RouterLink :to="`/books/${i.book.id}`" style="flex:1;min-width:0;color:inherit;text-decoration:none">
            <span style="display:block;font-size:13.5px;font-weight:500;line-height:1.5">{{ i.book.name }}</span>
            <span class="tiny" style="display:block">{{ i.book.kind }}　{{ i.book.qcount }} 題</span>
            <span class="mono" style="display:block;font-size:14px;font-weight:700;margin-top:3px">{{ money(i.book.price) }}</span></RouterLink>
          <button :aria-label="`刪除 ${i.book.name}`" :disabled="busy" style="color:var(--wrong);width:30px;height:30px;display:flex;align-items:center;justify-content:center;border:1px solid var(--wrong);border-radius:5px;flex:none" @click="remove(i.book)"><Icon n="trash" /></button>
        </div>
        <div v-for="b in removed" :key="'r' + b.id" class="removed"><span>已移除「{{ b.name }}」</span><button :disabled="busy" @click="undo(b)">復原</button></div>
      </TransitionGroup>
      <div class="dark" style="margin-top:14px">
        <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:5px"><span style="opacity:.85">小計（{{ selected.length }} 件）</span><span class="mono">{{ money(cart.subtotal) }}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:8px"><span style="opacity:.85">組合優惠{{ cart.discount ? '' : '（買 2 本折 30）' }}</span><span class="mono">− {{ money(cart.discount) }}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:700;padding-top:9px;border-top:1px solid rgba(255,255,255,.28)"><span>應付金額</span><span class="mono">{{ money(cart.total) }}</span></div></div>
      <div style="display:flex;gap:9px">
        <RouterLink class="btn out pill" to="/store"><Icon n="back" />繼續選購</RouterLink>
        <button class="btn pill" :disabled="!selected.length || busy" @click="router.push('/checkout')"><Icon n="cart" />前往結帳</button></div>
    </template>
  </Page>
</template>
