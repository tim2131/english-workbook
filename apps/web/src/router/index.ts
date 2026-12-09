import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import type { Role } from '@ewb/shared'
import { useSession } from '../stores/session'
import { HOME } from '../lib/nav'

declare module 'vue-router' {
  interface RouteMeta {
    /** 底部導覽列哪一格亮 */
    tab: string
    /** 桌機左側導覽哪一項亮（後台、補習班端） */
    nav?: string
    /** 限定身分：管理者或補習班；沒寫的頁面是考生端 */
    role?: Role
    /** 每種身分都能進（例如修改密碼） */
    anyRole?: boolean
    /** 層級：數字越大越深，決定轉場方向 */
    depth: number
    /** 品牌列左上的返回目的地 */
    back?: string | ((r: import('vue-router').RouteLocationNormalized) => string)
    auth?: boolean
    guest?: boolean
    narrow?: boolean
    title: string
  }
}

const r = (path: string, name: string, load: () => Promise<unknown>, meta: RouteRecordRaw['meta']): RouteRecordRaw =>
  ({ path, name, component: load, meta }) as RouteRecordRaw

const pages = import.meta.glob('../pages/{admin,partner}/*.vue')
const roleRoute = (role: Role, dir: string) => (path: string, name: string, file: string, meta: Omit<NonNullable<RouteRecordRaw['meta']>, 'role' | 'auth'>) =>
  [r(path, name, (pages[`../pages/${dir}/${file}.vue`] ?? pages[`../pages/admin/${file}.vue`]) as () => Promise<unknown>, { ...meta, role, auth: true } as RouteRecordRaw['meta'])]
const A = roleRoute('admin', 'admin')
const P = roleRoute('partner', 'partner')

const routes: RouteRecordRaw[] = [
  r('/login', 'login', () => import('../pages/LoginPage.vue'), { tab: 'member', depth: 1, guest: true, narrow: true, title: '會員登入' }),
  r('/register', 'register', () => import('../pages/RegisterPage.vue'), { tab: 'member', depth: 2, guest: true, narrow: true, back: '/login', title: '註冊會員' }),
  r('/register/done', 'registerDone', () => import('../pages/RegisterDone.vue'), { tab: 'member', depth: 3, narrow: true, back: '/login', title: '註冊成功' }),
  r('/verify', 'verify', () => import('../pages/VerifyPage.vue'), { tab: 'member', depth: 4, narrow: true, title: '信箱驗證' }),
  r('/forgot', 'forgot', () => import('../pages/ForgotPage.vue'), { tab: 'member', depth: 2, narrow: true, back: '/login', title: '忘記密碼' }),
  r('/forgot/sent', 'forgotSent', () => import('../pages/ForgotSent.vue'), { tab: 'member', depth: 3, narrow: true, back: '/login', title: '重設信已送出' }),
  r('/reset', 'reset', () => import('../pages/ResetPage.vue'), { tab: 'member', depth: 4, narrow: true, back: '/login', title: '重設密碼' }),

  r('/', 'home', () => import('../pages/HomePage.vue'), { tab: 'home', depth: 0, auth: true, title: '首頁' }),
  r('/store', 'store', () => import('../pages/StorePage.vue'), { tab: 'store', depth: 0, back: '/', title: '購買題本' }),
  r('/books/:id', 'item', () => import('../pages/ItemPage.vue'), { tab: 'store', depth: 1, back: '/store', title: '題本介紹' }),
  r('/cart', 'cart', () => import('../pages/CartPage.vue'), { tab: 'store', depth: 2, auth: true, back: '/store', title: '購物車' }),
  r('/checkout', 'checkout', () => import('../pages/CheckoutPage.vue'), { tab: 'store', depth: 3, auth: true, back: '/cart', title: '結帳' }),
  r('/checkout/failed', 'payFail', () => import('../pages/PayFailPage.vue'), { tab: 'store', depth: 4, auth: true, narrow: true, back: '/checkout', title: '付款未完成' }),
  r('/redeem', 'redeem', () => import('../pages/RedeemPage.vue'), { tab: 'store', depth: 1, auth: true, narrow: true, back: '/', title: '兌換代碼' }),

  r('/library', 'library', () => import('../pages/LibraryPage.vue'), { tab: 'books', depth: 0, auth: true, back: '/', title: '我的題本' }),
  r('/library/:id/start', 'brief', () => import('../pages/BriefPage.vue'), { tab: 'books', depth: 1, auth: true, back: '/library', title: '測驗說明' }),
  r('/attempts/:id', 'attempt', () => import('../pages/AttemptPage.vue'), { tab: 'books', depth: 2, auth: true, back: '/library', title: '作答' }),
  r('/attempts/:id/result', 'result', () => import('../pages/ResultPage.vue'), { tab: 'books', depth: 3, auth: true, back: '/library', title: '成績' }),
  r('/attempts/:id/review', 'review', () => import('../pages/ReviewPage.vue'), { tab: 'books', depth: 4, auth: true, back: (to) => `/attempts/${to.params.id}/result`, title: '查看解答' }),
  r('/weak', 'weak', () => import('../pages/WeakPage.vue'), { tab: 'books', depth: 1, auth: true, back: '/library', title: '弱點分析' }),
  r('/history', 'history', () => import('../pages/HistoryPage.vue'), { tab: 'books', depth: 1, auth: true, back: '/member', title: '使用紀錄' }),

  r('/member', 'member', () => import('../pages/MemberPage.vue'), { tab: 'member', depth: 0, auth: true, title: '會員中心' }),
  r('/account', 'account', () => import('../pages/AccountPage.vue'), { tab: 'member', depth: 1, auth: true, back: '/member', title: '帳號資訊' }),
  r('/account/edit', 'accountEdit', () => import('../pages/AccountEdit.vue'), { tab: 'member', depth: 2, auth: true, narrow: true, back: '/account', title: '修改資訊' }),
  r('/account/password', 'password', () => import('../pages/PasswordPage.vue'), { tab: 'member', depth: 2, auth: true, anyRole: true, narrow: true, back: () => ({ member: '/account', admin: '/admin/account', partner: '/partner/account' })[useSession().role], title: '修改密碼' }),
  r('/prefs', 'prefs', () => import('../pages/PrefsPage.vue'), { tab: 'member', depth: 1, auth: true, narrow: true, back: '/member', title: '偏好設定' }),
  r('/orders', 'orders', () => import('../pages/OrdersPage.vue'), { tab: 'member', depth: 1, auth: true, back: '/member', title: '購買紀錄' }),
  r('/orders/:no', 'order', () => import('../pages/OrderPage.vue'), { tab: 'member', depth: 2, auth: true, back: '/orders', title: '訂單明細' }),
  r('/codes', 'codes', () => import('../pages/CodesPage.vue'), { tab: 'member', depth: 1, auth: true, back: '/member', title: '代碼紀錄' }),
  r('/faq', 'faq', () => import('../pages/FaqPage.vue'), { tab: 'member', depth: 1, back: '/member', title: '常見問題' }),
  r('/feedback', 'feedback', () => import('../pages/FeedbackPage.vue'), { tab: 'member', depth: 1, auth: true, narrow: true, back: '/member', title: '問題回饋' }),
  r('/suggestions', 'suggestions', () => import('../pages/SuggestionsPage.vue'), { tab: 'member', depth: 2, auth: true, back: '/member', title: '查看建議' }),
  /* ---------- 管理後台 ---------- */
  ...A('/admin', 'adminHome', 'AdminHome', { tab: 'a-home', nav: 'overview', depth: 0, title: '營運總覽' }),
  ...A('/admin/orders', 'adminOrders', 'AdminOrders', { tab: 'a-orders', nav: 'orders', depth: 0, title: '訂單與退款' }),
  ...A('/admin/orders/:no', 'adminOrder', 'AdminOrder', { tab: 'a-orders', nav: 'orders', depth: 1, back: '/admin/orders', title: '訂單明細' }),
  ...A('/admin/codes', 'adminCodes', 'AdminCodes', { tab: 'a-codes', nav: 'codes', depth: 0, title: '兌換代碼' }),
  ...A('/admin/codes/:id', 'adminBatch', 'AdminBatch', { tab: 'a-codes', nav: 'codes', depth: 1, back: '/admin/codes', title: '批次明細' }),
  ...A('/admin/more', 'adminMore', 'AdminMore', { tab: 'a-more', depth: 0, title: '更多功能' }),
  ...A('/admin/members', 'adminMembers', 'AdminMembers', { tab: 'a-more', nav: 'members', depth: 1, back: '/admin/more', title: '會員管理' }),
  ...A('/admin/members/:id', 'adminMember', 'AdminMember', { tab: 'a-more', nav: 'members', depth: 2, back: '/admin/members', title: '會員資料' }),
  ...A('/admin/books', 'adminBooks', 'AdminBooks', { tab: 'a-more', nav: 'books', depth: 1, back: '/admin/more', title: '題本管理' }),
  ...A('/admin/books/:id', 'adminBook', 'AdminBookEdit', { tab: 'a-more', nav: 'books', depth: 2, back: '/admin/books', title: '編輯題本' }),
  ...A('/admin/questions', 'adminQuestions', 'AdminQuestions', { tab: 'a-more', nav: 'questions', depth: 1, back: '/admin/more', title: '題庫管理' }),
  ...A('/admin/questions/:id', 'adminQuestion', 'AdminQuestionEdit', { tab: 'a-more', nav: 'questions', depth: 2, back: '/admin/questions', title: '編輯題目' }),
  ...A('/admin/feedback', 'adminFeedback', 'AdminFeedback', { tab: 'a-more', nav: 'feedback', depth: 1, back: '/admin/more', title: '問題回饋' }),
  ...A('/admin/logs', 'adminLogs', 'AdminLogs', { tab: 'a-more', nav: 'logs', depth: 1, back: '/admin/more', title: '操作紀錄' }),
  ...A('/admin/account', 'adminAccount', 'RoleAccount', { tab: 'a-more', nav: 'account', depth: 1, back: '/admin/more', title: '帳號設定' }),

  /* ---------- 補習班（通路）端 ---------- */
  ...P('/partner', 'partnerHome', 'PartnerHome', { tab: 'p-home', nav: 'overview', depth: 0, title: '班級總覽' }),
  ...P('/partner/students', 'partnerStudents', 'PartnerStudents', { tab: 'p-students', nav: 'students', depth: 0, title: '學生成績' }),
  ...P('/partner/students/:id', 'partnerStudent', 'PartnerStudent', { tab: 'p-students', nav: 'students', depth: 1, back: '/partner/students', title: '學生成績單' }),
  ...P('/partner/codes', 'partnerCodes', 'PartnerCodes', { tab: 'p-codes', nav: 'codes', depth: 0, title: '代碼管理' }),
  ...P('/partner/account', 'partnerAccount', 'RoleAccount', { tab: 'p-account', nav: 'account', depth: 0, title: '帳號設定' }),
  { path: '/:rest(.*)*', redirect: '/' },
]

export const router = createRouter({ history: createWebHistory(), routes, scrollBehavior: () => ({ top: 0 }) })

router.beforeEach(async (to) => {
  const s = useSession()
  if (!s.ready) await s.load().catch(() => {})
  if (to.meta.auth && !s.me) return { path: '/login', query: to.fullPath !== '/' ? { next: to.fullPath } : {} }
  if (!s.me) return
  const home = HOME[s.role]
  if (to.meta.guest) return home
  // 身分不符：後台與補習班端只能進自己的頁面；考生進不了後台
  if (to.meta.role ? to.meta.role !== s.role : !to.meta.anyRole && s.role !== 'member') return home
})
router.afterEach((to) => {
  document.title = `${to.meta.title}｜英語題本${to.meta.role === 'admin' ? '管理後台' : to.meta.role === 'partner' ? '補習班專區' : ''}`
})
