<script setup lang="ts">
// 首頁輪播：四張，箭頭、圓點切換，每 4 秒自動換下一張（滑鼠移入時暫停）
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import Icon from './Icon.vue'
const router = useRouter()
const SLIDES = [
  { t1: 'ENGLISH', t2: '模擬測驗與分項練習', chips: ['四大 Part', '中文解析', '弱點分析'], to: '/store' },
  { t1: '第 4 回上架', t2: '全真模擬測驗 · 100 題 75 分鐘', chips: ['新題本', 'NT$ 180'], g: 'g1', to: '/books/m4' },
  { t1: '兌換代碼', t2: '補習班、學校通路一鍵開通', chips: ['XXXX-XXXX-XXXX'], g: 'g2', to: '/redeem' },
  { t1: '弱點分析', t2: '依作答紀錄找出最該加強的題型', chips: ['自動統計'], g: 'g3', to: '/weak' },
]
const i = ref(0)
let timer = 0
const go = (n: number) => (i.value = (n + SLIDES.length) % SLIDES.length)
const start = () => { stopT(); timer = window.setInterval(() => go(i.value + 1), 4000) }
const stopT = () => clearInterval(timer)
onMounted(start)
onBeforeUnmount(stopT)
</script>
<template>
  <div class="hero ph" @mouseenter="stopT" @mouseleave="start">
    <Transition name="fade" mode="out-in">
      <div :key="i" style="position:absolute;inset:0;cursor:pointer" @click="router.push(SLIDES[i].to)">
        <div v-if="SLIDES[i].g" class="slide" :class="SLIDES[i].g" />
        <template v-else><img class="hbg" src="/hero.jpg" alt="" /><div class="shade" /></template>
        <div class="hcap"><div class="t1">{{ SLIDES[i].t1 }}</div><div class="t2">{{ SLIDES[i].t2 }}</div>
          <div class="chips"><span v-for="c in SLIDES[i].chips" :key="c">{{ c }}</span></div></div>
      </div>
    </Transition>
    <button class="harr l" aria-label="上一張" @click="go(i - 1); start()"><Icon n="back" /></button>
    <button class="harr r" aria-label="下一張" @click="go(i + 1); start()"><Icon n="chev" /></button>
    <div class="hdots"><button v-for="(_, k) in SLIDES" :key="k" :class="{ on: k === i }" :aria-label="`第 ${k + 1} 張`" :aria-current="k === i" @click="go(k); start()" /></div>
  </div>
</template>
