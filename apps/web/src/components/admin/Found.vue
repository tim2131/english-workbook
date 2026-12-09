<script setup lang="ts">
// 套用篩選時：符合幾筆＋清除篩選
defineProps<{ n: number; show: boolean }>()
const emit = defineEmits<{ clear: [] }>()
</script>
<template>
  <p v-if="show" class="afound">符合 <b>{{ n.toLocaleString() }}</b> 筆<button type="button" class="link" @click="emit('clear')">清除篩選</button></p>
</template>
