<script setup lang="ts">
// 抽屜：由下往上滑出
import Icon from './Icon.vue'
defineProps<{ open: boolean; title: string; sub?: string }>()
const emit = defineEmits<{ close: [] }>()
</script>
<template>
  <Teleport to=".app">
    <Transition name="ov">
      <div v-if="open" class="sheet" role="dialog" aria-modal="true" :aria-label="title" @click.self="emit('close')">
        <div class="sheet-in">
          <div class="sheet-hd"><div><h2 style="font-size:16px;font-weight:700;margin:0">{{ title }}</h2><p v-if="sub" class="tiny" style="margin:2px 0 0">{{ sub }}</p></div>
            <button class="iconbtn" aria-label="關閉" @click="emit('close')"><Icon n="x" /></button></div>
          <div class="sheet-bd"><slot /></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
