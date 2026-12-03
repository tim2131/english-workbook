<script setup lang="ts">
// 彈窗：遮罩淡入、面板上浮；按 Esc 或遮罩關閉（可關閉時）
import { onBeforeUnmount, onMounted } from 'vue'
const props = defineProps<{ open: boolean; title: string; closable?: boolean }>()
const emit = defineEmits<{ close: [] }>()
const key = (e: KeyboardEvent) => e.key === 'Escape' && props.open && props.closable !== false && emit('close')
onMounted(() => window.addEventListener('keydown', key))
onBeforeUnmount(() => window.removeEventListener('keydown', key))
</script>
<template>
  <Teleport to=".app">
    <Transition name="ov">
      <div v-if="open" class="modal" role="dialog" aria-modal="true" :aria-label="title" @click.self="closable !== false && emit('close')">
        <div class="modal-in"><h3>{{ title }}</h3><slot /><div class="modal-row"><slot name="actions" /></div></div>
      </div>
    </Transition>
  </Teleport>
</template>
