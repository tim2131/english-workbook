// 購買動作：加入購物車、立即購買（只勾選這本直接結帳）、開始作答
import { useRouter } from 'vue-router'
import type { Book } from '@ewb/shared'
import { ApiError, post, put } from './api'
import { useSession } from '../stores/session'

export function useShop() {
  const router = useRouter()
  const s = useSession()
  const needLogin = () => {
    s.say('請先登入會員')
    router.push({ path: '/login', query: { next: router.currentRoute.value.fullPath } })
  }
  return {
    async add(b: Book) {
      if (!s.me) return needLogin()
      try {
        const r = await post<{ count: number }>('/cart', { bookId: b.id })
        s.cartCount = r.count
        s.say(`已加入購物車：${b.name}`)
      } catch (e) {
        s.say(e instanceof ApiError ? e.message : '加入失敗', true)
      }
    },
    async buy(b: Book) {
      if (!s.me) return needLogin()
      try {
        const r = await post<{ count: number }>('/cart', { bookId: b.id })
        s.cartCount = r.count
        await put('/cart/select', { bookIds: [b.id] })
        router.push('/checkout')
      } catch (e) {
        s.say(e instanceof ApiError ? e.message : '無法購買', true)
      }
    },
    start(b: { id: string; kind: string }) {
      if (!s.me) return needLogin()
      router.push(`/library/${b.id}/start`)
    },
  }
}
