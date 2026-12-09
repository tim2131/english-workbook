<script setup lang="ts">
// 下拉篩選：前面帶篩選名稱，選了條件就以主色框標示
import Icon from '../Icon.vue'
// plain：必選的條件（例如題庫的題本）不算「篩選」，不加主色框
defineProps<{ label: string; value: string; options: readonly (readonly [string, string])[]; plain?: boolean }>()
const emit = defineEmits<{ change: [v: string] }>()
</script>
<template>
  <label class="asel" :class="{ on: value !== '' && !plain }">
    <span class="lb">{{ label }}</span>
    <select :value="value" :aria-label="label" @change="emit('change', ($event.target as HTMLSelectElement).value)">
      <option v-for="[k, t] in options" :key="k" :value="k">{{ t }}</option>
    </select>
    <Icon n="down" />
  </label>
</template>
