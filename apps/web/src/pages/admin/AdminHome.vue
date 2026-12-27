<script setup lang="ts">
// 營運總覽：本月營收、訂單、新會員、代碼兌換率；近 14 天營收；熱銷題本；待處理事項
import { computed, onMounted, ref } from 'vue'
import { get } from '../../lib/api'
import { md, money } from '../../lib/format'
import { ago, ORDER_ST, pct } from '../../lib/admin'
import { useSession } from '../../stores/session'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
import AHead from '../../components/admin/AHead.vue'
interface D {
  kpi: { revenue: number; revenueLast: number; orders: number; newMembers: number; members: number; redeemRate: number; codesUsed: number; codesAll: number; pendingFeedback: number; failed7: number }
  revenue14: { date: string; total: number; orders: number }[]
  top: { id: string; name: string; kind: string; sold: number; revenue: number }[]
  recentOrders: { orderNo: string; status: string; total: number; createdAt: string; member: string }[]
  pendingFeedback: { id: number; category: string; content: string; createdAt: string; member: string }[]
  expiring: { id: number; name: string; expiresAt: string; qty: number; left: number }[]
}
const s = useSession()
const d = ref<D | null>(null)
const err = ref('')
onMounted(async () => {
  try { d.value = await get<D>('/admin/overview'); s.fbPending = d.value.kpi.pendingFeedback } catch (e) { err.value = (e as Error).message }
})
const diff = computed(() => {
  if (!d.value) return null
  const { revenue, revenueLast } = d.value.kpi
  if (!revenueLast) return null
  return Math.round(((revenue - revenueLast) / revenueLast) * 100)
})
const max14 = computed(() => Math.max(1, ...(d.value?.revenue14.map((x) => x.total) ?? [1])))
const sum14 = computed(() => d.value?.revenue14.reduce((a, x) => a + x.total, 0) ?? 0)
const ord14 = computed(() => d.value?.revenue14.reduce((a, x) => a + x.orders, 0) ?? 0)
const topMax = computed(() => Math.max(1, ...(d.value?.top.map((x) => x.revenue) ?? [1])))
const monthName = new Date().toLocaleDateString('zh-TW', { timeZone: 'Asia/Taipei', month: 'long' })
const k = (n: number) => (n >= 10000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1) + 'k' : n.toLocaleString())
const dayLabel = (iso: string) => String(Number(iso.slice(8, 10)))
</script>
<template>
  <Page>
    <AHead title="營運總覽" :sub="`${monthName}的營收、會員與代碼兌換，以及需要處理的事項`">
      <RouterLink class="btn out sm" to="/admin/codes?new=1"><Icon n="plus" />產生代碼</RouterLink>
      <RouterLink class="btn sm" to="/admin/orders"><Icon n="receipt" />查看訂單</RouterLink>
    </AHead>
    <p v-if="err" class="empty">{{ err }}</p>
    <template v-else-if="!d">
      <div class="kpis"><div v-for="i in 4" :key="i" class="skel" style="height:96px" /></div>
      <div class="skel" style="height:240px;margin-bottom:14px" />
    </template>
    <template v-else>
      <div class="kpis">
        <div class="kpi key">
          <span class="k"><Icon n="chart" />{{ monthName }}營收</span>
          <span class="v">{{ money(d.kpi.revenue) }}</span>
          <span class="d"><template v-if="diff != null"><span :class="diff >= 0 ? 'up' : 'dn'">{{ diff >= 0 ? '▲' : '▼' }} {{ Math.abs(diff) }}%</span> 比上月同期</template><template v-else>上月 {{ money(d.kpi.revenueLast) }}</template></span>
        </div>
        <RouterLink class="kpi" to="/admin/orders?status=paid&range=month">
          <span class="k"><Icon n="receipt" />本月付款訂單</span>
          <span class="v">{{ d.kpi.orders }}<small>筆</small></span>
          <span class="d">平均每筆 {{ money(d.kpi.orders ? Math.round(d.kpi.revenue / d.kpi.orders) : 0) }}</span>
        </RouterLink>
        <RouterLink class="kpi" to="/admin/members">
          <span class="k"><Icon n="users" />近 30 天新會員</span>
          <span class="v">{{ d.kpi.newMembers }}<small>人</small></span>
          <span class="d">累計 {{ d.kpi.members }} 位考生</span>
        </RouterLink>
        <RouterLink class="kpi" to="/admin/codes">
          <span class="k"><Icon n="ticket" />代碼兌換率</span>
          <span class="v">{{ d.kpi.redeemRate }}<small>%</small></span>
          <span class="d">{{ d.kpi.codesUsed }} / {{ d.kpi.codesAll }} 組已兌換</span>
        </RouterLink>
      </div>

      <div v-if="d.kpi.pendingFeedback || d.kpi.failed7 || d.expiring.length" class="alerts">
        <RouterLink v-if="d.kpi.pendingFeedback" class="alert" to="/admin/feedback?status=pending">
          <Icon n="message" /><span><b>{{ d.kpi.pendingFeedback }} 則問題回饋</b>等待回覆，最久的已經 {{ ago(d.pendingFeedback[0]?.createdAt ?? null) }}</span><span class="go"><Icon n="chev" /></span>
        </RouterLink>
        <RouterLink v-if="d.kpi.failed7" class="alert w" to="/admin/orders?status=failed&range=7d">
          <Icon n="warn" /><span>近 7 天有 <b>{{ d.kpi.failed7 }} 筆付款失敗</b>，可聯繫考生改用其他付款方式</span><span class="go"><Icon n="chev" /></span>
        </RouterLink>
        <RouterLink v-for="b in d.expiring" :key="b.id" class="alert i" :to="`/admin/codes/${b.id}`">
          <Icon n="clock" /><span>代碼批次「<b>{{ b.name }}</b>」將在 {{ md(b.expiresAt) }} 到期，還有 {{ b.left }} / {{ b.qty }} 組未兌換</span><span class="go"><Icon n="chev" /></span>
        </RouterLink>
      </div>

      <div class="cols">
        <section class="panel">
          <div class="panel-h"><h4><Icon n="chart" />近 14 天營收</h4><RouterLink to="/admin/orders?status=paid&range=30d">訂單明細<Icon n="chev" /></RouterLink></div>
          <div class="chart" role="img" :aria-label="`近 14 天營收合計 ${money(sum14)}`">
            <div v-for="(x, i) in d.revenue14" :key="x.date" class="c" :class="{ on: x.total === max14 && x.total > 0, z: !x.total }" :title="`${x.date.slice(5).replace('-', '/')}：${money(x.total)}（${x.orders} 筆）`">
              <em>{{ x.total ? k(x.total) : '' }}</em>
              <i :style="{ height: `calc((100% - 36px) * ${x.total / max14 || 0})` }" />
              <b>{{ dayLabel(x.date) }}</b>
            </div>
          </div>
          <div class="chart-f"><span>合計 <b>{{ money(sum14) }}</b></span><span>付款訂單 <b>{{ ord14 }}</b> 筆</span><span>日均 <b>{{ money(Math.round(sum14 / 14)) }}</b></span></div>
        </section>
        <section class="panel">
          <div class="panel-h"><h4><Icon n="tBook" />熱銷題本・近 90 天</h4><RouterLink to="/admin/books">題本管理<Icon n="chev" /></RouterLink></div>
          <ol v-if="d.top.length" class="rank">
            <li v-for="(b, i) in d.top.slice(0, 5)" :key="b.id">
              <span class="n">{{ i + 1 }}</span>
              <RouterLink class="t" :to="`/admin/books/${b.id}`" style="color:inherit;text-decoration:none">{{ b.name }}</RouterLink>
              <span class="m">{{ money(b.revenue) }}</span>
              <span class="bar"><i :style="{ width: pct(b.revenue, topMax) + '%' }" /></span>
            </li>
          </ol>
          <p v-else class="tiny">近 90 天沒有銷售</p>
        </section>
      </div>

      <div class="cols even">
        <section class="panel">
          <div class="panel-h"><h4><Icon n="receipt" />最新訂單</h4><RouterLink to="/admin/orders">全部訂單<Icon n="chev" /></RouterLink></div>
          <ul class="feed">
            <li v-for="o in d.recentOrders" :key="o.orderNo">
              <i class="dot" :class="ORDER_ST[o.status]?.[1] === 'd' ? '' : ORDER_ST[o.status]?.[1]" />
              <RouterLink class="bd" :to="`/admin/orders/${o.orderNo}`"><b>{{ o.member }}</b>・<span class="mono">{{ money(o.total) }}</span>
                <p><span class="mono">{{ o.orderNo }}</span>・{{ ORDER_ST[o.status]?.[0] }}</p></RouterLink>
              <span class="tm">{{ ago(o.createdAt) }}</span>
            </li>
          </ul>
        </section>
        <section class="panel">
          <div class="panel-h"><h4><Icon n="message" />待回覆的問題回饋</h4><RouterLink to="/admin/feedback?status=pending">前往回覆<Icon n="chev" /></RouterLink></div>
          <ul v-if="d.pendingFeedback.length" class="feed">
            <li v-for="f in d.pendingFeedback" :key="f.id">
              <i class="dot f" />
              <RouterLink class="bd" :to="`/admin/feedback?status=pending&q=${encodeURIComponent(f.member)}`"><b>{{ f.member }}</b>・{{ f.category }}<p>{{ f.content }}</p></RouterLink>
              <span class="tm">{{ ago(f.createdAt) }}</span>
            </li>
          </ul>
          <p v-else class="tiny">目前沒有待回覆的回饋，都處理完了</p>
        </section>
      </div>
    </template>
  </Page>
</template>
