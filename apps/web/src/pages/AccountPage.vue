<script setup lang="ts">
import { ymd } from '../lib/format'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
const s = useSession()
</script>
<template>
  <Page title="帳號資訊" side="member">
    <div class="dark"><h4><Icon n="idcard" />基本資料</h4>
      <p>姓名：{{ s.me?.name }}</p><p>電子信箱：{{ s.me?.email }}（{{ s.me?.verified ? '已驗證' : '未驗證' }}）</p><p>手機：{{ s.me?.phone }}</p><p>註冊日期：{{ ymd(s.me?.createdAt ?? null) }}</p></div>
    <div class="list">
      <RouterLink class="row" to="/account/password"><span class="row-l"><span class="a">密碼</span><span class="b">修改後其他裝置會自動登出</span></span><span style="color:var(--ink-3)"><Icon n="chev" /></span></RouterLink>
      <RouterLink class="row" to="/prefs"><span class="row-l"><span class="a">偏好設定</span><span class="b">通知、作答、字級</span></span><span style="color:var(--ink-3)"><Icon n="chev" /></span></RouterLink></div>
    <div style="display:flex;gap:9px;margin-top:16px">
      <RouterLink class="btn out pill" to="/account/edit"><Icon n="edit" />修改資訊</RouterLink>
      <RouterLink class="btn pill" to="/account/password">修改密碼</RouterLink></div>
  </Page>
</template>
