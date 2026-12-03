<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Book } from '@ewb/shared'
import { get } from '../lib/api'
import { useShop } from '../lib/shop'
import Page from '../components/Page.vue'
import BookCard from '../components/BookCard.vue'
const router = useRouter()
const shop = useShop()
const books = ref<Book[]>([])
const loading = ref(true)
const filter = ref<'all' | '模擬測驗' | '練習題本'>('all')
const list = computed(() => books.value.filter((b) => filter.value === 'all' || b.kind === filter.value))
onMounted(async () => {
  books.value = (await get<{ books: Book[] }>('/books')).books
  loading.value = false
})
</script>
<template>
  <Page title="購買題本" side="shop">
    <div class="fchips" role="tablist">
      <button v-for="[k, l] in [['all', '全部'], ['模擬測驗', '模擬測驗'], ['練習題本', '練習題本']]" :key="k" role="tab" :class="{ on: filter === k }" :aria-selected="filter === k" @click="filter = k as typeof filter">{{ l }}</button>
    </div>
    <div v-if="loading" class="bgrid"><div v-for="k in 4" :key="k" class="skel" style="height:250px" /></div>
    <TransitionGroup v-else name="fade" tag="div" class="bgrid">
      <BookCard v-for="b in list" :key="b.id" :b="b" @open="router.push(`/books/${b.id}`)" @add="shop.add(b)" @buy="shop.buy(b)" @start="shop.start(b)" />
    </TransitionGroup>
    <p class="tiny" style="margin-top:6px">已擁有的題本不隱藏，改標記狀態——避免重複購買。</p>
  </Page>
</template>
