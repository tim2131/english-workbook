<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { get } from '../lib/api'
import { md } from '../lib/format'
import Page from '../components/Page.vue'
import Icon from '../components/Icon.vue'
interface F { id: number; category: string; bookName: string | null; qno: number | null; content: string; reply: string | null; createdAt: string; repliedAt: string | null }
const list = ref<F[] | null>(null)
const open = ref<number | null>(null)
onMounted(async () => { list.value = (await get<{ items: F[] }>('/feedback')).items; open.value = list.value[0]?.id ?? null })
</script>
<template>
  <Page title="查看建議" side="member">
    <div v-if="!list" class="loading"><span class="spin" />載入中…</div>
    <p v-else-if="!list.length" class="empty">還沒有送出過回饋</p>
    <div v-for="x in list ?? []" :key="x.id" class="acc" :class="{ open: open === x.id }">
      <button class="hd" :aria-expanded="open === x.id" @click="open = open === x.id ? null : x.id">
        <span><span class="t">{{ x.category }}<template v-if="x.bookName"> · {{ x.bookName.replace('全真模擬測驗 ', '') }}</template><template v-if="x.qno"> 第 {{ x.qno }} 題</template></span>
          <span class="tiny" style="display:block">{{ md(x.createdAt) }} 送出{{ x.repliedAt ? ` · ${md(x.repliedAt)} 已回覆` : '' }}</span></span>
        <span style="display:flex;align-items:center;gap:8px;flex:none"><span class="chip" :class="x.reply ? 'd' : 'f'">{{ x.reply ? '已回覆' : '處理中' }}</span><span class="ic"><Icon n="down" /></span></span></button>
      <div v-if="open === x.id" class="bd"><p style="margin:0 0 8px"><b>你的問題：</b>{{ x.content }}</p>
        <p v-if="x.reply" style="margin:0">{{ x.reply }}<br><span class="tiny">客服人員　王小華</span></p><p v-else class="tiny" style="margin:0">客服會在 3 個工作天內回覆。</p></div>
    </div>
    <div style="display:flex;margin-top:16px"><RouterLink class="btn" to="/feedback">新增回饋</RouterLink></div>
  </Page>
</template>
