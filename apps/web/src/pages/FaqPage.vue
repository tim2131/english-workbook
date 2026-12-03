<script setup lang="ts">
import { ref } from 'vue'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
const FAQ = [
  ['題本有使用期限嗎？', '購買後永久開通，可以無限次重做；每次作答紀錄都會分開保存。'],
  ['可以在平板和手機之間接續作答嗎？', '可以。每選一題就自動儲存，換裝置登入同一個帳號後，會從同一題繼續。'],
  ['模擬測驗的錄音可以重聽嗎？', '模擬測驗比照正式測驗只播放一次；練習模式不限次數，對答案後還可以看錄音稿。'],
  ['聽力沒有聲音怎麼辦？', '請確認裝置沒有靜音。錄音使用瀏覽器內建的英文語音朗讀，建議使用 Chrome、Edge 或 Safari 最新版。'],
  ['分數怎麼算的？', '模擬測驗依答對題數換算成 10–990 分，方便和正式測驗的分數區間對照，僅供練習參考。'],
  ['兌換代碼在哪裡取得？', '補習班、學校或活動通路發放，格式為 XXXX-XXXX-XXXX。示範環境可以用 DEMO-2026-7K4M。'],
  ['可以把 App 裝到手機主畫面嗎？', '可以。iPhone 用 Safari 的「分享 → 加入主畫面」；Android 用 Chrome 選單的「安裝應用程式」。'],
  ['可以退款嗎？', '題本開通後恕不退款，購買前可以先查看題本介紹與題目配置。'],
]
const open = ref(0)
</script>
<template>
  <Page title="常見問題" side="member">
    <div v-for="([q, a], i) in FAQ" :key="i" class="acc" :class="{ open: open === i }">
      <button class="hd" :aria-expanded="open === i" @click="open = open === i ? -1 : i"><span class="t">{{ q }}</span><span class="ic"><Icon n="down" /></span></button>
      <div v-if="open === i" class="bd">{{ a }}</div></div>
    <p class="tiny" style="margin-top:16px">找不到答案？<RouterLink class="link" to="/feedback">問題回饋</RouterLink></p>
  </Page>
</template>
