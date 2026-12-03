<script setup lang="ts">
import Icon from './Icon.vue'
defineProps<{ title: string; bad?: boolean }>()
</script>
<template>
  <div class="page">
    <div class="body fade-in" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:32px 24px">
      <div style="background:var(--surface);border:1px solid var(--line);border-radius:8px;width:100%;max-width:440px;padding:30px 22px 24px;display:flex;flex-direction:column;align-items:center">
        <div :style="{ width: '52px', height: '52px', borderRadius: '50%', border: '2px solid', borderColor: bad ? 'var(--wrong)' : 'var(--key)', color: bad ? 'var(--wrong)' : 'var(--key)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }">
          <span style="font-size:24px"><Icon :n="bad ? 'x' : 'check'" /></span></div>
        <h2 style="font-size:17px;font-weight:700;margin:0 0 8px;line-height:1.5">{{ title }}</h2>
        <div class="tiny" style="margin:0 0 22px;max-width:34ch"><slot /></div>
        <div style="display:flex;gap:9px;width:100%"><slot name="actions" /></div>
      </div>
    </div>
  </div>
</template>
