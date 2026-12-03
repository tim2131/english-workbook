<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { profileSchema, type Me } from '@ewb/shared'
import { ApiError, put } from '../lib/api'
import { useSession } from '../stores/session'
import Page from '../components/Page.vue'
import Field from '../components/Field.vue'
import Icon from '../components/Icon.vue'
const s = useSession()
const router = useRouter()
const f = reactive({ name: s.me?.name ?? '', phone: s.me?.phone ?? '' })
const err = reactive<Record<string, string>>({})
const busy = ref(false)
async function save() {
  Object.keys(err).forEach((k) => delete err[k])
  const r = profileSchema.safeParse(f)
  if (!r.success) { for (const i of r.error.issues) err[String(i.path[0])] ??= i.message; return }
  busy.value = true
  try { s.me = (await put<{ me: Me }>('/me', r.data)).me; s.say('已儲存'); router.push('/account') } catch (e) { if (e instanceof ApiError) Object.assign(err, e.fields) } finally { busy.value = false }
}
</script>
<template>
  <Page title="修改帳號資訊" side="member">
    <form novalidate @submit.prevent="save">
      <Field v-model="f.name" label="姓名" autocomplete="name" :maxlength="20" :error="err.name" />
      <label class="fl">電子信箱（登入帳號）</label><div class="fi" style="background:var(--surface-2)"><span class="v">{{ s.me?.email }}</span></div>
      <Field v-model="f.phone" label="手機號碼" type="tel" inputmode="tel" autocomplete="tel" :error="err.phone" />
      <p class="tiny" style="margin:0 0 16px">信箱是登入帳號，如需更換請聯絡客服。</p>
      <div style="display:flex;gap:9px"><RouterLink class="btn out pill" to="/account">取消</RouterLink><button class="btn pill" :disabled="busy"><span v-if="busy" class="spin" /><Icon v-else n="check" />儲存</button></div>
    </form>
  </Page>
</template>
