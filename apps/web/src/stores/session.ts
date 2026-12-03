import { defineStore } from 'pinia'
import type { Me } from '@ewb/shared'
import { get, post, setCsrf } from '../lib/api'

export const useSession = defineStore('session', {
  state: () => ({
    ready: false,
    me: null as Me | null,
    demo: { email: '', password: '' },
    expiresAt: '',
    cartCount: 0,
    toast: null as null | { text: string; err?: boolean; id: number },
  }),
  actions: {
    async load() {
      const r = await get<{ csrf: string; me: Me | null; demo: { email: string; password: string }; sandboxExpiresAt: string }>('/session')
      setCsrf(r.csrf)
      this.me = r.me
      this.demo = r.demo
      this.expiresAt = r.sandboxExpiresAt
      this.ready = true
      if (this.me) await this.refreshCart()
    },
    async refreshCart() {
      if (!this.me) return (this.cartCount = 0)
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
