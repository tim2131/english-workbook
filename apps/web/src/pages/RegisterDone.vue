<script setup lang="ts">
import { useRoute } from 'vue-router'
import OkCard from '../components/OkCard.vue'
const route = useRoute()
</script>
<template>
  <OkCard title="註冊成功">
    驗證信已寄到 <b>{{ route.query.email }}</b>，請於 24 小時內完成驗證。
    <div class="demo-note" style="margin:14px 0 0;text-align:left"><b>示範環境：</b>不會真的寄信，按「我已收到驗證信」就等於點了信裡的驗證連結。</div>
    <template #actions>
      <RouterLink class="btn out" to="/login">回登入</RouterLink>
      <RouterLink class="btn" :to="{ path: '/verify', query: { token: route.query.t } }">我已收到驗證信</RouterLink>
    </template>
  </OkCard>
</template>
