<script setup lang="ts">
// 搜尋框：按 Enter 或「搜尋」才送出，避免每打一個字就重新查詢；有內容時可一鍵清除
import { ref, watch } from 'vue'
import Icon from '../Icon.vue'
const props = defineProps<{ value: string; placeholder: string }>()
const emit = defineEmits<{ search: [v: string] }>()
const t = ref(props.value)
watch(() => props.value, (v) => (t.value = v))
</script>
<template>
  <form class="asearch" role="search" @submit.prevent="emit('search', t.trim())">
    <label class="fi"><Icon n="search" /><input v-model="t" type="search" :placeholder="placeholder" :aria-label="placeholder" maxlength="30" />
      <button v-if="t" type="button" class="clr" aria-label="清除搜尋" @click="t = ''; emit('search', '')"><Icon n="x" /></button></label>
    <button class="btn sm">搜尋</button>
  </form>
</template>
