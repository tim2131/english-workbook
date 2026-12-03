<script setup lang="ts">
// 表單欄位：※ 必填標籤＋方框輸入，密碼可切換顯示，錯誤訊息顯示在下方
import { ref } from 'vue'
import Icon from './Icon.vue'
const model = defineModel<string>({ default: '' })
const props = defineProps<{ label: string; type?: string; placeholder?: string; error?: string; optional?: boolean; autocomplete?: string; inputmode?: 'text' | 'email' | 'tel' | 'numeric'; textarea?: boolean; maxlength?: number; id?: string }>()
const show = ref(false)
const fid = props.id ?? 'f-' + Math.random().toString(36).slice(2, 8)
</script>
<template>
  <label class="fl" :for="fid"><b v-if="!optional">※</b>{{ label }}</label>
  <div class="fi" :class="{ bad: !!error }">
    <textarea v-if="textarea" :id="fid" v-model="model" :placeholder="placeholder" :maxlength="maxlength" :aria-invalid="!!error" />
    <input v-else :id="fid" v-model="model" :type="type === 'password' && show ? 'text' : (type ?? 'text')" :placeholder="placeholder"
      :autocomplete="autocomplete" :inputmode="inputmode" :maxlength="maxlength" :aria-invalid="!!error" />
    <button v-if="type === 'password'" type="button" :aria-label="show ? '隱藏密碼' : '顯示密碼'" @click="show = !show"><Icon :n="show ? 'eyeOpen' : 'eye'" /></button>
  </div>
  <p v-if="error" class="ferr" role="alert">{{ error }}</p>
</template>
