<script setup lang="ts">
import { useRoute } from 'vue-router'
import OkCard from '../components/OkCard.vue'
const route = useRoute()
</script>
<template>
  <OkCard title="重設信已送出">
    如果 <b>{{ route.query.email }}</b> 是已註冊的帳號，30 分鐘內有效的重設連結會寄到信箱。沒收到的話記得看看垃圾信件匣。
    <div v-if="route.query.t" class="demo-note" style="margin:14px 0 0;text-align:left"><b>示範環境：</b>不會真的寄信，按「前往重設」就等於點了信裡的連結。</div>
    <template #actions>
      <RouterLink class="btn out" to="/login">回登入</RouterLink>
      <RouterLink v-if="route.query.t" class="btn" :to="{ path: '/reset', query: { token: route.query.t } }">前往重設</RouterLink>
    </template>
  </OkCard>
</template>
