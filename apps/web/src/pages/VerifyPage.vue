<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ApiError, post } from '../lib/api'
import OkCard from '../components/OkCard.vue'
const route = useRoute()
const state = ref<'loading' | 'ok' | 'bad'>('loading')
const msg = ref('')
onMounted(async () => {
  try {
    await post('/auth/verify', { token: route.query.token })
    state.value = 'ok'
  } catch (e) {
    state.value = 'bad'
    msg.value = e instanceof ApiError ? e.message : '驗證失敗'
  }
})
</script>
<template>
  <div v-if="state === 'loading'" class="page"><div class="loading"><span class="spin" />驗證中…</div></div>
  <OkCard v-else-if="state === 'ok'" title="驗證完成">帳號已啟用，請用剛剛註冊的信箱與密碼登入。
    <template #actions><RouterLink class="btn" to="/login">前往登入</RouterLink></template></OkCard>
  <OkCard v-else title="驗證連結無效" bad>{{ msg }}
    <template #actions><RouterLink class="btn" to="/login">回登入</RouterLink></template></OkCard>
</template>
