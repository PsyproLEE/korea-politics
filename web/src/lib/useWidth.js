import { useEffect, useRef, useState } from 'react'

/** 요소의 현재 너비(px) — 차트를 반응형으로 그리기 위해 사용 */
export function useWidth(initial = 800) {
  const ref = useRef(null)
  const [width, setWidth] = useState(initial)
  useEffect(() => {
    if (!ref.current) return
    const el = ref.current
    setWidth(el.clientWidth)
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width]
}
