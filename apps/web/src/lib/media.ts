import { onBeforeUnmount, ref } from 'vue'
/** 平板版面：畫面寬度 ≥ 700 */
export function useWide() {
  const mq = window.matchMedia('(min-width:700px)')
  const wide = ref(mq.matches)
  const on = () => (wide.value = mq.matches)
  mq.addEventListener('change', on)
  onBeforeUnmount(() => mq.removeEventListener('change', on))
  return wide
}
