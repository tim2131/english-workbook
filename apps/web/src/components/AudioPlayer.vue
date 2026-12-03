<script setup lang="ts">
// 聽力播放：模擬測驗只能播一次（比照正式測驗），練習可重播；播放紀錄存在本次作答期間
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { speak, speaking, stop, supported } from '../lib/speech'
import Icon from './Icon.vue'
const props = defineProps<{ text: string; label: string; limit: number; storeKey: string }>()
const plays = ref(Number(sessionStorage.getItem(props.storeKey) ?? 0))
watch(() => props.storeKey, (k) => { stop(); plays.value = Number(sessionStorage.getItem(k) ?? 0); mine.value = false })
const mine = ref(false)
const left = computed(() => props.limit - plays.value)
async function play() {
  if (mine.value && speaking.value) { stop(); mine.value = false; return }
  if (left.value <= 0) return
  plays.value++
  try { sessionStorage.setItem(props.storeKey, String(plays.value)) } catch { /* 無痕模式 */ }
  mine.value = true
  await speak(props.text)
  mine.value = false
}
onBeforeUnmount(() => mine.value && stop())
const on = computed(() => mine.value && speaking.value)
</script>
<template>
  <div class="player" :class="{ on }">
    <button class="pb" :disabled="!supported || (left <= 0 && !on)" :aria-label="on ? '停止播放' : '播放錄音'" @click="play">
      <Icon :n="on ? 'x' : plays ? 'replay' : 'play'" />
    </button>
    <span class="pt"><b>{{ label }}</b>
      <template v-if="!supported">這個瀏覽器不支援語音朗讀，請改用 Chrome、Edge 或 Safari。</template>
      <template v-else-if="on">播放中…</template>
      <template v-else-if="limit === 1">{{ plays ? '已播放（模擬測驗只能播放一次）' : '按下播放，錄音只播放一次' }}</template>
      <template v-else>可重複播放，已播放 {{ plays }} 次</template>
    </span>
    <span class="wave" aria-hidden="true"><i /><i /><i /><i /><i /></span>
  </div>
</template>
