<script setup lang="ts">
// 頁碼列（比照森活營家）：最前頁、上一頁、數字頁碼、下一頁、最後頁
// 頁數多時固定顯示 7 格（手機 5 格），中間用「…」省略，點「…」一次跳 5 頁（手機 3 頁）；格數固定，換頁時整列不會跳動
import { computed, onBeforeUnmount, ref } from 'vue'
import Icon from '../Icon.vue'
const props = defineProps<{ page: number; pages: number; total: number; per?: number }>()
const emit = defineEmits<{ go: [p: number] }>()
const mq = window.matchMedia('(max-width: 480px)')
const narrow = ref(mq.matches)
const on = () => (narrow.value = mq.matches)
mq.addEventListener('change', on)
onBeforeUnmount(() => mq.removeEventListener('change', on))
const items = computed<(number | 'prev-gap' | 'next-gap')[]>(() => {
  const { page, pages } = props
  const slots = narrow.value ? 5 : 7
  if (pages <= slots) return Array.from({ length: pages }, (_, i) => i + 1)
  const side = slots === 5 ? 1 : 2
  const head = slots - 2
  if (page <= head - 1) return [...Array.from({ length: head }, (_, i) => i + 1), 'next-gap', pages]
  if (page >= pages - head + 2) return [1, 'prev-gap', ...Array.from({ length: head }, (_, i) => pages - head + 1 + i)]
  const mid: number[] = []
  for (let k = page - side + 1; k <= page + side - 1; k++) mid.push(k)
  return [1, 'prev-gap', ...mid, 'next-gap', pages]
})
const jump = computed(() => (narrow.value ? 3 : 5))
const root = ref<HTMLElement | null>(null)
const go = (p: number) => {
  const n = Math.min(props.pages, Math.max(1, p))
  if (n === props.page) return
  emit('go', n)
  // 換頁後回到清單上方
  root.value?.closest('.body')?.scrollTo({ top: 0, behavior: 'smooth' })
}
const from = computed(() => (props.total ? (props.page - 1) * (props.per ?? 12) + 1 : 0))
const to = computed(() => Math.min(props.total, props.page * (props.per ?? 12)))
</script>
<template>
  <div ref="root" class="apager">
    <span class="sum">共 {{ total.toLocaleString() }} 筆<template v-if="pages > 1">・第 {{ from }}–{{ to }} 筆</template></span>
    <nav v-if="pages > 1" class="pnav" aria-label="頁碼">
      <button type="button" class="pe" :disabled="page <= 1" aria-label="最前頁" title="最前頁" @click="go(1)"><Icon n="first" /></button>
      <button type="button" class="pe" :disabled="page <= 1" aria-label="上一頁" title="上一頁" @click="go(page - 1)"><Icon n="prev" /></button>
      <template v-for="k in items" :key="k">
        <button v-if="typeof k === 'string'" type="button" class="gap" :aria-label="k === 'prev-gap' ? `往前 ${jump} 頁` : `往後 ${jump} 頁`" :title="k === 'prev-gap' ? `往前 ${jump} 頁` : `往後 ${jump} 頁`" @click="go(k === 'prev-gap' ? page - jump : page + jump)">…</button>
        <button v-else type="button" :class="{ on: k === page }" :aria-current="k === page ? 'page' : undefined" :aria-label="`第 ${k} 頁`" @click="go(k)">{{ k }}</button>
      </template>
      <button type="button" class="pe" :disabled="page >= pages" aria-label="下一頁" title="下一頁" @click="go(page + 1)"><Icon n="next" /></button>
      <button type="button" class="pe" :disabled="page >= pages" aria-label="最後頁" title="最後頁" @click="go(pages)"><Icon n="last" /></button>
    </nav>
  </div>
</template>
