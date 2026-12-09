<script setup lang="ts">
// 班級總覽：代碼發放與兌換、學生數、平均模考、近 14 天活躍；班級各 Part 答對率；各批次進度；最近兌換
import { computed, onMounted, ref } from 'vue'
import { get } from '../../lib/api'
import { md } from '../../lib/format'
import { ago, pct, rateTone } from '../../lib/admin'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import AHead from '../../components/admin/AHead.vue'
interface D {
  channel: { name: string; kind: string; contact: string | null }
  kpi: { codes: number; used: number; rate: number; students: number; avgScore: number | null; active: number }
  batches: { id: number; name: string; book: string; qty: number; used: number; expiresAt: string | null; createdAt: string }[]
  parts: { part: number; name: string; rate: number }[]
  recent: { code: string; student: string; book: string; usedAt: string }[]
}
const d = ref<D | null>(null)
const err = ref('')
onMounted(async () => { try { d.value = await get<D>('/partner/overview') } catch (e) { err.value = (e as Error).message } })
const weakest = computed(() => (d.value?.parts.length ? [...d.value.parts].sort((a, b) => a.rate - b.rate)[0] : null))
const expired = (iso: string | null) => !!iso && new Date(iso).getTime() < Date.now()
</script>
<template>
  <Page>
    <p v-if="err" class="empty">{{ err }}</p>
    <template v-else-if="!d">
      <div class="kpis"><div v-for="i in 4" :key="i" class="skel" style="height:96px" /></div>
      <div class="skel" style="height:240px" />
    </template>
    <template v-else>
      <AHead :title="d.channel.name" :sub="`${d.channel.kind}・用本單位代碼開通題本的學生成績與代碼兌換狀況`">
        <RouterLink class="btn out sm" to="/partner/codes?status=unused"><Icon n="ticket" />未兌換代碼</RouterLink>
        <RouterLink class="btn sm" to="/partner/students?sort=low"><Icon n="users" />需要關心的學生</RouterLink>
      </AHead>
      <div class="kpis">
        <div class="kpi key"><span class="k"><Icon n="ticket" />代碼兌換率</span><span class="v">{{ d.kpi.rate }}<small>%</small></span><span class="d">{{ d.kpi.used }} / {{ d.kpi.codes }} 組已兌換</span></div>
        <RouterLink class="kpi" to="/partner/students"><span class="k"><Icon n="users" />學生人數</span><span class="v">{{ d.kpi.students }}<small>人</small></span><span class="d">近 14 天有作答 {{ d.kpi.active }} 人</span></RouterLink>
        <RouterLink class="kpi" to="/partner/students?sort=score"><span class="k"><Icon n="chart" />平均模考分數</span><span class="v">{{ d.kpi.avgScore ?? '—' }}<small v-if="d.kpi.avgScore">/ 990</small></span><span class="d">所有已交卷的模擬測驗</span></RouterLink>
        <RouterLink class="kpi" to="/partner/students?level=none"><span class="k"><Icon n="clock" />活躍度</span><span class="v">{{ pct(d.kpi.active, d.kpi.students) }}<small>%</small></span><span class="d">{{ d.kpi.students - d.kpi.active }} 人近 14 天沒有練習</span></RouterLink>
      </div>
      <div class="cols">
        <section class="panel">
          <div class="panel-h"><h4><Icon n="chart" />班級各 Part 答對率</h4></div>
          <div v-if="d.parts.length" class="bars">
            <div v-for="p in d.parts" :key="p.part" class="bar-row">
              <div class="bar-top"><span>{{ p.name }}<span v-if="weakest && p.part === weakest.part" class="chip w" style="margin-left:8px;font-size:10.5px;padding:1px 7px">最弱</span></span><b class="mono">{{ p.rate }}%</b></div>
              <div class="bar"><i :class="rateTone(p.rate)" :style="{ width: p.rate + '%' }" /></div>
            </div>
          </div>
          <p v-else class="tiny">學生還沒有交卷紀錄</p>
          <p v-if="weakest" class="note" style="margin-top:14px"><b>教學建議：</b>{{ weakest.name }} 是全班最弱的部分（答對 {{ weakest.rate }}%），可以優先安排這個題型的講解與練習。</p>
        </section>
        <section class="panel">
          <div class="panel-h"><h4><Icon n="ticket" />最近兌換</h4><RouterLink to="/partner/codes?status=used">全部<Icon n="chev" /></RouterLink></div>
          <ul v-if="d.recent.length" class="feed">
            <li v-for="r in d.recent" :key="r.code"><i class="dot" /><span class="bd"><b>{{ r.student }}</b><p>{{ r.book }}・<span class="mono">{{ r.code }}</span></p></span><span class="tm">{{ ago(r.usedAt) }}</span></li>
          </ul>
          <p v-else class="tiny">還沒有學生兌換</p>
        </section>
      </div>
      <section class="panel">
        <div class="panel-h"><h4><Icon n="list" />代碼批次</h4><RouterLink to="/partner/codes">代碼管理<Icon n="chev" /></RouterLink></div>
        <div class="tblwrap">
          <table class="atable">
            <thead><tr><th>批次</th><th>題本</th><th>兌換進度</th><th>到期日</th><th /></tr></thead>
            <tbody>
              <tr v-for="b in d.batches" :key="b.id" class="go" :class="{ dim: expired(b.expiresAt) }" tabindex="0" @click="$router.push(`/partner/codes?batch=${b.id}`)" @keydown.enter="$router.push(`/partner/codes?batch=${b.id}`)">
                <td class="main"><span class="t1">{{ b.name }}</span><span class="t2">發放於 {{ md(b.createdAt) }}</span></td>
                <td data-label="題本">{{ b.book }}</td>
                <td data-label="兌換進度" class="full"><span class="mini"><span class="bar"><i :style="{ width: pct(b.used, b.qty) + '%' }" /></span><span class="num">{{ b.used }}/{{ b.qty }}</span></span></td>
                <td data-label="到期日" class="num nowrap"><span v-if="expired(b.expiresAt)" class="chip n">已過期</span><template v-else>{{ b.expiresAt ? md(b.expiresAt) : '不設期限' }}</template></td>
                <td class="chev"><Icon n="chev" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </Page>
</template>
