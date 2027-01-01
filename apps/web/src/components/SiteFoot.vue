<script setup lang="ts">
import Logo from './Logo.vue'
const year = new Date().getFullYear()
</script>
<template>
  <div class="sitefoot">
    <span class="lockup"><span style="display:inline-flex"><Logo :size="38" solid /></span><span class="tx"><b>英語題本</b><span>ENGLISH WORKBOOK</span></span></span>
    <p class="co">臺灣區總代理　示範股份有限公司</p>
    <p><span class="ln">Tel：(02) 0000-0000</span><i class="dot">　·　</i><span class="ln">Fax：(02) 0000-0001</span></p>
    <p>Add：100 示範市示範路一段 1 號 2 樓</p>
    <p>Email：service@example.com</p>
    <p class="cp">© {{ year }} DEMO CO., LTD. · 作品集示範，資料皆為虛構</p>
  </div>
</template>
