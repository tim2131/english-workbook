<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import type { Book } from '@ewb/shared'
import { ApiError, get } from '../lib/api'
import { money } from '../lib/format'
import { useShop } from '../lib/shop'
import Page from '../components/Page.vue'
import BookArt from '../components/BookArt.vue'
import Icon from '../components/Icon.vue'
const route = useRoute()
const shop = useShop()
const b = ref<Book | null>(null)
const err = ref('')
onMounted(async () => {
  try {
    b.value = (await get<{ book: Book }>(`/books/${route.params.id}`)).book
  } catch (e) {
    err.value = e instanceof ApiError ? e.message : '載入失敗'
  }
})
</script>
<template>
  <Page :title="b?.name ? '題本介紹' : undefined" side="shop">
    <div v-if="err" class="empty">{{ err }}</div>
    <div v-else-if="!b" class="loading"><span class="spin" />載入中…</div>
    <div v-else class="fade-in">
      <div class="pcard cv" style="margin-bottom:16px">
        <div class="detailph"><BookArt :id="b.id" :name="b.name" :kind="b.kind" :skin="b.skin" lg /></div>
        <div class="pb"><p class="ttl">{{ b.name }}</p>
          <p class="ds" style="margin-bottom:6px">{{ b.kind }}　{{ b.qcount }} 題　{{ b.minutes ? b.minutes + ' 分鐘' : '不限時' }}</p>
          <p class="pr" style="margin-bottom:0">{{ b.owned ? '✓ 已擁有' : money(b.price) }}</p></div></div>
      <div class="secbar">題本介紹</div>
      <div class="pcard" style="padding:14px 16px">
        <p style="font-size:13px;line-height:1.9;margin:0 0 10px;color:var(--ink-2)">{{ b.intro }}</p>
        <div style="font-size:13px;line-height:2;color:var(--ink-2)"><div v-for="t in b.points" :key="t" style="display:flex;gap:8px"><span style="color:var(--key)">•</span><span>{{ t }}</span></div></div></div>
      <div class="secbar">題目配置</div>
      <div class="list" style="margin-bottom:18px">
        <div v-for="p in b.parts" :key="p.name" class="row static"><span class="row-l"><span class="a">{{ p.name }}</span><span class="b">第 {{ p.from }}–{{ p.to }} 題</span></span><span class="mono tiny">{{ p.count }} 題</span></div></div>
      <button v-if="b.owned" class="btn pill" style="width:100%" @click="shop.start(b)"><Icon n="bolt" />開始作答</button>
      <div v-else style="display:flex;gap:9px">
        <button class="btn out pill" @click="shop.add(b)"><Icon n="plus" />加入購物車</button>
        <button class="btn pill" @click="shop.buy(b)"><Icon n="bolt" />立即購買</button></div>
    </div>
  </Page>
</template>
