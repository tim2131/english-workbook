// 三種身分各自的導覽：手機底部四格、桌機左側導覽
import type { Role } from '@ewb/shared'
export interface NavItem { k: string; to: string; icon: string; label: string; badge?: 'cart' | 'feedback' }
export interface NavGroup { label?: string; items: NavItem[] }
export const HOME: Record<Role, string> = { member: '/', admin: '/admin', partner: '/partner' }
/** 手機底部分頁（四格） */
export const TABS: Record<Role, NavItem[]> = {
  member: [
    { k: 'home', to: '/', icon: 'tHome', label: '首頁' },
    { k: 'store', to: '/store', icon: 'tStore', label: '購買題本' },
    { k: 'books', to: '/library', icon: 'tBook', label: '我的題本' },
    { k: 'member', to: '/member', icon: 'tUser', label: '會員中心' },
  ],
  admin: [
    { k: 'a-home', to: '/admin', icon: 'gauge', label: '總覽' },
    { k: 'a-orders', to: '/admin/orders', icon: 'receipt', label: '訂單' },
    { k: 'a-codes', to: '/admin/codes', icon: 'ticket', label: '兌換代碼' },
    { k: 'a-more', to: '/admin/more', icon: 'more', label: '更多' },
  ],
  partner: [
    { k: 'p-home', to: '/partner', icon: 'gauge', label: '總覽' },
    { k: 'p-students', to: '/partner/students', icon: 'users', label: '學生成績' },
    { k: 'p-codes', to: '/partner/codes', icon: 'ticket', label: '代碼' },
    { k: 'p-account', to: '/partner/account', icon: 'tUser', label: '帳號' },
  ],
}
/** 桌機左側導覽（後台與補習班端；考生沿用原本的 SideNav） */
export const SIDE: Record<'admin' | 'partner', NavGroup[]> = {
  admin: [
    { items: [
      { k: 'overview', to: '/admin', icon: 'gauge', label: '營運總覽' },
      { k: 'orders', to: '/admin/orders', icon: 'receipt', label: '訂單與退款' },
      { k: 'codes', to: '/admin/codes', icon: 'ticket', label: '兌換代碼' },
      { k: 'members', to: '/admin/members', icon: 'users', label: '會員管理' },
    ] },
    { label: '內容管理', items: [
      { k: 'books', to: '/admin/books', icon: 'tBook', label: '題本管理' },
      { k: 'questions', to: '/admin/questions', icon: 'list', label: '題庫管理' },
    ] },
    { label: '客服與稽核', items: [
      { k: 'feedback', to: '/admin/feedback', icon: 'message', label: '問題回饋', badge: 'feedback' },
      { k: 'logs', to: '/admin/logs', icon: 'history', label: '操作紀錄' },
    ] },
  ],
  partner: [
    { items: [
      { k: 'overview', to: '/partner', icon: 'gauge', label: '班級總覽' },
      { k: 'students', to: '/partner/students', icon: 'users', label: '學生成績' },
      { k: 'codes', to: '/partner/codes', icon: 'ticket', label: '代碼管理' },
    ] },
  ],
}
export const ROLE_NAME: Record<Role, string> = { member: '考生', admin: '管理者', partner: '補習班' }
