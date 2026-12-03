<script setup lang="ts">
// 題本商品圖：一本書的正面（自繪，不用照片）
import { computed } from 'vue'
const props = defineProps<{ id: string; name: string; kind: string; skin: string[]; lg?: boolean }>()
const mock = computed(() => props.kind === '模擬測驗')
const big = computed(() => (mock.value ? ((props.name.match(/(\d+)/) || [, ''])[1] ?? '').padStart(2, '0') : 'P' + (props.name.match(/Part (\d)/)?.[1] ?? '5')))
</script>
<template>
  <div class="bookart" :class="{ lg }" :style="{ '--bk': skin[0], '--bt': skin[1], '--ba': skin[2] }">
    <span class="shadow" /><span class="pages" />
    <div class="book"><span class="spine" />
      <div><div class="bn">ENGLISH WORKBOOK</div></div>
      <div><div class="bg">{{ big }}</div><div class="bs">{{ mock ? 'FULL TEST' : 'PRACTICE' }}</div><div class="band" style="margin-top:6px" /></div>
    </div>
  </div>
</template>
