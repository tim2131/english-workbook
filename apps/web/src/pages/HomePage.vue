<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Book } from '@ewb/shared'
import { get } from '../lib/api'
import { md } from '../lib/format'
import { useShop } from '../lib/shop'
import Page from '../components/Page.vue'
import Hero from '../components/Hero.vue'
import BookCard from '../components/BookCard.vue'
import SiteFoot from '../components/SiteFoot.vue'
import Icon from '../components/Icon.vue'
interface Lib { id: string; name: string; kind: string; qcount: number; current: { id: number; mode: string; answered: number; deadlineAt: string | null } | null; last: { id: number; score: number | null; correct: number; total: number; submittedAt: string } | null }
const router = useRouter()
const shop = useShop()
const books = ref<Book[]>([])
const lib = ref<Lib[]>([])
const loading = ref(true)
onMounted(async () => {
  const [b, l] = await Promise.all([get<{ books: Book[] }>('/books'), get<{ books: Lib[] }>('/library')])
  books.value = b.books
  lib.value = l.books
  loading.value = false
})
const remain = (iso: string | null) => (iso ? Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 60000)) : 0)
const latest = () => lib.value.filter((x) => x.last && x.kind === '模擬測驗').sort((a, b) => b.last!.submittedAt.localeCompare(a.last!.submittedAt))[0]
</script>
<template>
  <Page flush>
    <div class="fade-in">
      <Hero />
      <div class="wrap" style="padding:18px 16px 20px">
        <p class="sechead">購買題本<i class="bar" /></p>
        <div v-if="loading" class="bgrid"><div v-for="k in 4" :key="k" class="skel" style="height:250px" /></div>
        <div v-else class="bgrid">
          <BookCard v-for="b in books" :key="b.id" :b="b" @open="router.push(`/books/${b.id}`)" @add="shop.add(b)" @buy="shop.buy(b)" @start="shop.start(b)" />
        </div>
        <RouterLink class="btn acc pill" style="width:100%;margin-top:2px" to="/store">查看更多題本<Icon n="chev" /></RouterLink>

        <div class="home2"><div>
        <p class="sechead" style="margin:26px 0 14px">我的進度<i class="bar" /></p>
        <template v-for="x in lib.filter((l) => l.current)" :key="x.id">
          <div class="pcard" style="padding:14px">
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:9px">
              <span style="font-size:14px;font-weight:700">{{ x.name }}</span>
              <span class="mono" style="font-size:13px;color:var(--key)">{{ x.current!.answered }}/{{ x.qcount }}</span></div>
            <div class="track" style="margin-bottom:10px"><i v-for="k in 40" :key="k" :data-s="k / 40 <= x.current!.answered / x.qcount ? 'done' : 'todo'" /></div>
            <p class="tiny" style="margin:0 0 12px">{{ x.current!.mode === 'exam' ? `模擬測驗　·　剩餘約 ${remain(x.current!.deadlineAt)} 分鐘` : '練習中　·　不限時' }}</p>
            <div class="acts">
              <RouterLink class="btn xs out" to="/library"><Icon n="tBook" />我的題本</RouterLink>
              <RouterLink class="btn xs" :to="`/attempts/${x.current!.id}`"><Icon n="bolt" />繼續作答</RouterLink></div>
          </div>
        </template>
        <div v-if="!loading && !lib.some((l) => l.current)" class="empty">目前沒有進行中的測驗。<RouterLink class="link" to="/library">到我的題本開始作答</RouterLink></div>

        </div><div>
        <p class="sechead" style="margin:26px 0 14px">其他入口<i class="bar" /></p>
        <div class="list">
          <RouterLink class="row" to="/library"><span class="row-l"><span class="a">練習題本</span><span class="b">不限時 · 選完即時對答案</span></span><span style="color:var(--ink-3)"><Icon n="chev" /></span></RouterLink>
          <RouterLink class="row" to="/weak"><span class="row-l"><span class="a">弱點題型</span><span class="b">依作答紀錄統計答對率最低的題型</span></span><span style="color:var(--ink-3)"><Icon n="chev" /></span></RouterLink>
          <RouterLink class="row" to="/redeem"><span class="row-l"><span class="a">兌換代碼</span><span class="b">補習班與學校通路</span></span><span style="color:var(--ink-3)"><Icon n="chev" /></span></RouterLink>
          <RouterLink v-if="latest()" class="row" :to="`/attempts/${latest()!.last!.id}/result`"><span class="row-l"><span class="a">最近成績</span><span class="b">{{ latest()!.name }} {{ latest()!.last!.score }} 分 · {{ md(latest()!.last!.submittedAt) }}</span></span><span style="color:var(--ink-3)"><Icon n="chev" /></span></RouterLink>
        </div>
        </div></div>
      </div>
      <SiteFoot />
    </div>
  </Page>
</template>
