<script setup lang="ts">
// 桌機登入／註冊流程左半邊的品牌主視覺（寬度 ≥ 1100 才顯示）
import Icon from './Icon.vue'
import Logo from './Logo.vue'
const year = new Date().getFullYear()
const FEATS = [
  ['四大 Part 分項練習', '照片描述、應答問題、簡短對話、簡短獨白'],
  ['每題都有中文解析', '題幹、選項都附翻譯，錯在哪一眼看懂'],
  ['成績與弱點分析', '換算 990 分，找出答對率最低的題型'],
  ['手機、平板、電腦同步', '換裝置接著寫，可安裝到主畫面'],
]
</script>
<template>
  <aside class="authart" aria-hidden="false">
    <img class="aa-bg" src="/hero.jpg" alt="" />
    <div class="aa-shade" />
    <div class="aa-in">
      <span class="aa-brand"><span class="sn-mk"><Logo :size="30" /></span><span class="sn-tx"><b>英語題本</b><span>ENGLISH WORKBOOK</span></span></span>
      <div class="aa-hd">
        <p class="aa-eb">MOCK TESTS · PRACTICE</p>
        <h1>零碎時間練題<br>考試當天不慌</h1>
        <p class="aa-sub">100 題 75 分鐘的全真模擬，也能拆成一次 10 分鐘的分項練習。</p>
      </div>
      <ul class="aa-ft">
        <li v-for="f in FEATS" :key="f[0]"><span class="aa-ic"><Icon n="check" /></span><span><b>{{ f[0] }}</b><em>{{ f[1] }}</em></span></li>
      </ul>
      <p class="aa-cp">© {{ year }} DEMO CO., LTD. · 作品集示範，資料皆為虛構</p>
    </div>
  </aside>
</template>
