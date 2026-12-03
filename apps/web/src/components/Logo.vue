<script setup lang="ts">
// 品牌標誌：答案卡的四格劃記，右下一格填實
defineProps<{ size?: number; solid?: boolean }>()
</script>
<template>
  <svg :width="size ?? 40" :height="size ?? 40" viewBox="0 0 40 40" aria-hidden="true">
    <rect v-if="solid" width="40" height="40" rx="10.5" fill="var(--key)" />
    <g :stroke="solid ? '#fff' : 'currentColor'" stroke-width="2">
      <circle cx="14" cy="14" r="4.6" fill="none" opacity=".52" />
      <circle cx="26" cy="14" r="4.6" fill="none" opacity=".52" />
      <circle cx="14" cy="26" r="4.6" fill="none" opacity=".52" />
      <circle cx="26" cy="26" r="4.6" :fill="solid ? '#fff' : 'currentColor'" />
    </g>
  </svg>
</template>
