<script setup lang="ts">
// 狀態頁籤（帶筆數）：清單最常用的切換放在最上面，一眼看到各狀態有幾筆
defineProps<{ items: readonly (readonly [string, string])[]; value: string; counts?: Record<string, number> }>()
const emit = defineEmits<{ change: [k: string] }>()
</script>
<template>
  <div class="stabs" role="tablist">
    <button v-for="[k, t] in items" :key="k" type="button" role="tab" :aria-selected="value === k" :class="{ on: value === k }" @click="emit('change', k)">
      {{ t }}<em v-if="counts && counts[k] != null">{{ counts[k] }}</em>
    </button>
  </div>
</template>
