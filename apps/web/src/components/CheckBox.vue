<script setup lang="ts">
import Icon from './Icon.vue'
const model = defineModel<boolean>({ default: false })
defineProps<{ label?: string; boxStyle?: string }>()
</script>
<template>
  <label class="crow" :style="boxStyle">
    <input v-model="model" type="checkbox" />
    <span class="sq" :data-on="model ? 1 : 0"><Icon n="check" /></span>
    <span v-if="label || $slots.default" class="tx"><slot>{{ label }}</slot></span>
  </label>
</template>
