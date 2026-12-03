// 聽力朗讀：用瀏覽器內建的語音合成（不需要音檔）。M:／W: 開頭的句子換成男聲／女聲
import { ref } from 'vue'

export const speaking = ref(false)
export const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
let voices: SpeechSynthesisVoice[] = []
const load = () => (voices = window.speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang)))
if (supported) {
  load()
  window.speechSynthesis.addEventListener?.('voiceschanged', load)
}
const pick = (gender: 'M' | 'W' | null) => {
  if (!voices.length) load()
  const us = voices.filter((v) => /en[-_]US/i.test(v.lang))
  const pool = us.length ? us : voices
  const female = /female|samantha|victoria|karen|zira|jenny|aria|google us english/i
  const male = /male|daniel|alex|fred|david|guy|mark/i
  if (gender === 'W') return pool.find((v) => female.test(v.name)) ?? pool[0]
  if (gender === 'M') return pool.find((v) => male.test(v.name) && !/female/i.test(v.name)) ?? pool[1] ?? pool[0]
  return pool[0]
}

let token = 0
export function stop() {
  token++
  if (supported) window.speechSynthesis.cancel()
  speaking.value = false
}

/** 依序朗讀幾段文字；回傳的 Promise 在讀完（或被中斷）時結束 */
export function speak(text: string, rate = 0.95): Promise<void> {
  stop()
  if (!supported) return Promise.resolve()
  const my = ++token
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  speaking.value = true
  return new Promise((resolve) => {
    let i = 0
    const next = () => {
      if (my !== token) return resolve()
      if (i >= lines.length) {
        speaking.value = false
        return resolve()
      }
      const m = lines[i++].match(/^([MW]):\s*(.*)$/)
      const u = new SpeechSynthesisUtterance(m ? m[2] : lines[i - 1])
      u.lang = 'en-US'
      u.rate = rate
      const v = pick(m ? (m[1] as 'M' | 'W') : null)
      if (v) u.voice = v
      if (m?.[1] === 'M') u.pitch = 0.85
      if (m?.[1] === 'W') u.pitch = 1.1
      u.onend = () => setTimeout(next, 280)
      u.onerror = () => setTimeout(next, 0)
      window.speechSynthesis.speak(u)
    }
    next()
  })
}
