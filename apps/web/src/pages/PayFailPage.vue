<script setup lang="ts">
import { useRoute } from 'vue-router'
import OkCard from '../components/OkCard.vue'
const route = useRoute()
</script>
<template>
  <OkCard title="付款未完成" bad>{{ route.query.msg || '信用卡授權沒有通過。題本尚未開通，也沒有扣款，可以換個付款方式再試一次。' }}
    <template #actions><RouterLink class="btn out" to="/cart">回購物車</RouterLink><RouterLink class="btn" to="/checkout">重新付款</RouterLink></template></OkCard>
</template>
