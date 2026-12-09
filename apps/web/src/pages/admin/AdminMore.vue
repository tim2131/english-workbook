<script setup lang="ts">
// 更多功能（手機底部第四格）：其餘後台功能的入口＋帳號
import { useSession } from '../../stores/session'
import { SIDE } from '../../lib/nav'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
const s = useSession()
const items = SIDE.admin.flatMap((g) => g.items).filter((i) => !['overview', 'orders', 'codes'].includes(i.k))
</script>
<template>
  <Page title="更多功能">
    <div class="dark"><h4><Icon n="gauge" />管理後台</h4><p>{{ s.me?.name }}・管理者</p><p>{{ s.me?.email }}</p></div>
    <div class="hub">
      <RouterLink v-for="i in items" :key="i.k" :to="i.to"><Icon :n="i.icon" /><span>{{ i.label }}</span><em v-if="i.badge === 'feedback' && s.fbPending">{{ s.fbPending }}</em></RouterLink>
      <RouterLink to="/admin/account"><Icon n="user" /><span>帳號設定</span></RouterLink>
    </div>
    <p class="note">後台的所有修改（題本、題目、退款、停權、代碼）只影響你這個示範環境，不會影響其他訪客；可以在「帳號設定」重設示範資料。</p>
  </Page>
</template>
