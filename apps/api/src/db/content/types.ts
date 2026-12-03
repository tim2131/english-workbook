// 題庫資料格式：一本題本由多個「題組」組成；Part 1、2、5 一題一組，Part 3、4 一段對話／獨白三題
export interface Q {
  /** 題型（弱點分析依這個統計） */
  t: string
  /** 題目文字：Part 3、4、5 印在題本上；Part 1、2 只用聽的（null） */
  p?: string
  o: string[]
  /** 正確答案 0～3 */
  a: number
  /** 中文解析 */
  x: string
}
export interface G {
  part: 1 | 2 | 3 | 4 | 5
  /** Part 1 的圖片代碼 */
  scene?: string
  /** Part 3、4 的錄音稿；M:／W: 開頭代表男聲／女聲 */
  script?: string
  /** Part 2 的提問（只用聽的） */
  ask?: string
  qs: Q[]
}
export interface BookContent {
  id: string
  name: string
  kind: '模擬測驗' | '練習題本'
  minutes: number
  price: number
  onSale: boolean
  sort: number
  intro: string
  points: string[]
  skin: [string, string, string]
  groups: G[]
}

export const g1 = (scene: string, t: string, o: string[], a: number, x: string): G => ({ part: 1, scene, qs: [{ t, o, a, x }] })
export const g2 = (t: string, ask: string, o: string[], a: number, x: string): G => ({ part: 2, ask, qs: [{ t, o, a, x }] })
export const g34 = (part: 3 | 4, script: string, qs: Q[]): G => ({ part, script: script.trim().replace(/\n\s+/g, '\n'), qs })
export const q = (t: string, p: string, o: string[], a: number, x: string): Q => ({ t, p, o, a, x })
export const g5 = (t: string, p: string, o: string[], a: number, x: string): G => ({ part: 5, qs: [{ t, p, o, a, x }] })
