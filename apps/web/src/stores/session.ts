import { defineStore } from 'pinia'
import type { Me, Role } from '@ewb/shared'
import { get, post, setCsrf } from '../lib/api'

export const useSession = defineStore('session', {
  state: () => ({
    ready: false,
    me: null as Me | null,
    demo: { email: '', password: '' },
    expiresAt: '',
    cartCount: 0,
    /** 三種身分的示範帳號（登入頁切換） */
    accounts: [] as { role: Role; email: string; label: string; name: string }[],
    /** 後台：待回覆的問題回饋數（左側導覽紅點） */
    fbPending: 0,
    toast: null as null | { text: string; err?: boolean; id: number },
  }),
  getters: {
    role: (st): Role => st.me?.role ?? 'member',
  },
  actions: {
    async load() {
      const r = await get<{ csrf: string; me: Me | null; demo: { email: string; password: string }; sandboxExpiresAt: string; accounts: { role: Role; email: string; label: string; name: string }[] }>('/session')
      setCsrf(r.csrf)
      this.me = r.me
      this.demo = r.demo
      this.expiresAt = r.sandboxExpiresAt
      this.accounts = r.accounts ?? []
      this.ready = true
      await this.afterLogin()
    },
    /** 登入後依身分載入：考生抓購物車數字，管理者抓待回覆數 */
    async afterLogin() {
      if (!this.me) return
      if (this.role === 'member') await this.refreshCart()
      if (this.role === 'admin') await this.refreshBadges()
    },
    async refreshBadges() {
      try {
        this.fbPending = (await get<{ counts: Record<string, number> }>('/admin/feedback?status=pending')).counts.pending ?? 0
      } catch {
        /* 只是提示 */
      }
    },
    async refreshCart() {
      if (!this.me || this.role !== 'member') return (this.cartCount = 0)
      try {
        this.cartCount = (await get<{ count: number }>('/cart')).count
      } catch {
        /* 購物車數字只是提示 */
      }
    },
    async logout() {
      await post('/auth/logout')
      this.me = null
      this.cartCount = 0
      this.fbPending = 0
    },
    say(text: string, err = false) {
      const id = Date.now()
      this.toast = { text, err, id }
      setTimeout(() => {
        if (this.toast?.id === id) this.toast = null
      }, err ? 4200 : 2600)
    },
  },
})
