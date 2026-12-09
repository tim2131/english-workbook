<script setup lang="ts">
// 學生成績單：最佳／最近模考、各 Part 答對率、最弱的題型、所有作答紀錄、使用的代碼
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { get } from '../../lib/api'
import { ymd, ymdhm } from '../../lib/format'
import { rateTone, scoreTone } from '../../lib/admin'
import Page from '../../components/Page.vue'
import Icon from '../../components/Icon.vue'
interface D {
  student: { id: number; name: string; email: string; createdAt: string }
  codes: { code: string; book: string; batch: string; usedAt: string }[]
  attempts: { id: number; book: string; mode: string; status: string; score: number | null; correct: number; total: number; answered: number; startedAt: string; submittedAt: string | null }[]
  parts: { part: number; name: string; rate: number; total: number }[]
  weak: { part: number; type: string; total: number; rate: number }[]
}
const route = useRoute()
const d = ref<D | null>(null)
const err = ref('')
onMounted(async () => { try { d.value = await get<D>(`/partner/students/${route.params.id}`) } catch (e) { err.value = (e as Error).message } })
const exams = computed(() => d.value?.attempts.filter((a) => a.mode === 'exam' && a.status === 'submitted') ?? [])
const best = computed(() => (exams.value.length ? Math.max(...exams.value.map((a) => a.score ?? 0)) : null))
const latest = computed(() => exams.value[0]?.score ?? null)
const trend = computed(() => (exams.value.length >= 2 ? (exams.value[0].score ?? 0) - (exams.value[1].score ?? 0) : null))
const MODE: Record<string, string> = { exam: '模擬測驗', practice: '練習' }
</script>
<template>
  <Page>
    <p v-if="err" class="empty">{{ err }}</p>
    <div v-else-if="!d" class="loading"><span class="spin" />載入中…</div>
    <template v-else>
      <div class="prof"><span class="avatar">{{ d.student.name.slice(0, 1) }}</span>
        <div style="min-width:0"><h3>{{ d.student.name }}</h3><p>{{ d.student.email }}・{{ ymd(d.student.createdAt) }} 加入</p></div></div>
      <div class="stats s4">
        <span><b :class="['score-t', scoreTone(best)]" style="font-size:18px">{{ best ?? '—' }}</b><em>最佳模考</em></span>
        <span><b :class="['score-t', scoreTone(latest)]" style="font-size:18px">{{ latest ?? '—' }}</b><em>最近模考<template v-if="trend != null">・<span :style="{ color: trend >= 0 ? 'var(--right)' : 'var(--wrong)' }">{{ trend >= 0 ? '+' : '' }}{{ trend }}</span></template></em></span>
        <span><b>{{ d.attempts.length }}</b><em>作答次數</em></span>
        <span><b>{{ d.codes.length }}</b><em>使用代碼</em></span>
      </div>
      <div class="cols">
        <section class="panel">
          <div class="panel-h"><h4><Icon n="chart" />各 Part 答對率</h4></div>
          <div v-if="d.parts.length" class="bars">
            <div v-for="p in d.parts" :key="p.part" class="bar-row">
              <div class="bar-top"><span>{{ p.name }}</span><b class="mono">{{ p.rate }}%<span class="tiny" style="font-weight:400;margin-left:6px">{{ p.total }} 題</span></b></div>
              <div class="bar"><i :class="rateTone(p.rate)" :style="{ width: p.rate + '%' }" /></div>
            </div>
          </div>
          <p v-else class="tiny">還沒有交卷紀錄</p>
        </section>
        <section class="panel">
          <div class="panel-h"><h4><Icon n="bolt" />最需要加強的題型</h4></div>
          <ol v-if="d.weak.length" class="rank">
            <li v-for="(w, i) in d.weak" :key="w.part + w.type"><span class="n">{{ i + 1 }}</span><span class="t">Part {{ w.part }}・{{ w.type }}</span><span class="m" :style="{ color: w.rate < 55 ? 'var(--wrong)' : 'var(--ink)' }">{{ w.rate }}%</span><span class="bar"><i :class="rateTone(w.rate)" :style="{ width: w.rate + '%' }" /></span></li>
          </ol>
          <p v-else class="tiny">作答題數還不夠，至少每個題型 3 題才會分析</p>
        </section>
      </div>
      <section class="panel">
        <div class="panel-h"><h4><Icon n="clock" />作答紀錄</h4></div>
        <div v-if="d.attempts.length" class="tblwrap">
          <table class="atable">
            <thead><tr><th>題本</th><th>模式</th><th class="r">成績</th><th class="c">答對</th><th>開始時間</th></tr></thead>
            <tbody>
              <tr v-for="a in d.attempts" :key="a.id">
                <td class="main"><span class="t1">{{ a.book }}</span></td>
                <td data-label="模式">{{ MODE[a.mode] }}<span v-if="a.status !== 'submitted'" class="chip n" style="margin-left:6px">作答中・{{ a.answered }}/{{ a.total }}</span></td>
                <td data-label="成績" class="r"><span v-if="a.status === 'submitted' && a.mode === 'exam'" class="score-t" :class="scoreTone(a.score)">{{ a.score }}</span><span v-else class="t2">—</span></td>
                <td data-label="答對" class="c num">{{ a.status === 'submitted' ? `${a.correct}/${a.total}` : '—' }}</td>
                <td data-label="開始時間" class="num nowrap">{{ ymdhm(a.startedAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="tiny">還沒有開始作答，可以提醒學生登入練習</p>
      </section>
      <section class="panel">
        <div class="panel-h"><h4><Icon n="ticket" />使用的代碼</h4></div>
        <div class="list">
          <div v-for="c in d.codes" :key="c.code" class="row static"><span class="row-l"><span class="a">{{ c.book }}</span><span class="b">{{ c.batch }}・{{ ymdhm(c.usedAt) }} 兌換</span></span><span class="code">{{ c.code }}</span></div>
        </div>
      </section>
    </template>
  </Page>
</template>
