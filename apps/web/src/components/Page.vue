<script setup lang="ts">
// 每一頁的外框：可捲動的內容區＋（平板）右側欄
import { useWide } from '../lib/media'
import SidePanel from './SidePanel.vue'
const props = defineProps<{ title?: string; side?: 'shop' | 'study' | 'member' | 'auth' | 'custom'; flush?: boolean; bodyStyle?: string }>()
const wide = useWide()
</script>
<template>
  <div class="page">
    <slot name="top" />
    <div class="body" :class="{ 'has-side': wide && props.side }" :style="(flush ? 'padding:0;' : '') + (bodyStyle ?? '')">
      <p v-if="title" class="sechead">{{ title }}<i class="bar" /></p>
      <template v-if="wide && props.side">
        <div class="bmain"><slot /></div>
        <aside class="bside">
          <slot v-if="props.side === 'custom'" name="side" />
          <SidePanel v-else :kind="props.side" />
        </aside>
      </template>
      <slot v-else />
    </div>
  </div>
</template>
