<script setup lang="ts">
import Logo from './Logo.vue'
const year = new Date().getFullYear()
</script>
<template>
  <div class="splash">
    <span class="mk"><Logo :size="54" /></span>
    <b>英語題本</b><span class="t">ENGLISH WORKBOOK</span>
    <span class="ld"><i /><i /><i /></span>
    <span class="cp">© {{ year }} DEMO CO., LTD.</span>
  </div>
</template>
