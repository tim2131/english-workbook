<script setup lang="ts">
// 後台頁面標題列：左邊標題與說明，右邊主要動作
defineProps<{ title: string; sub?: string }>()
</script>
<template>
  <div class="ahead">
    <div class="ahead-t"><p class="sechead">{{ title }}<i class="bar" /></p><p v-if="sub" class="ahead-s">{{ sub }}</p></div>
    <div v-if="$slots.default" class="ahead-a"><slot /></div>
  </div>
</template>
