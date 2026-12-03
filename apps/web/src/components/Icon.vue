<script setup lang="ts">
import { computed } from 'vue'
import { ICONS } from '../lib/icons'
const props = defineProps<{ n: string; size?: number }>()
const svg = computed(() => {
  const raw = ICONS[props.n] ?? ''
  return props.size ? raw.replace(/width="\d+" height="\d+"/, `width="${props.size}" height="${props.size}"`) : raw
})
</script>
<template><i class="fai" aria-hidden="true" v-html="svg" /></template>
