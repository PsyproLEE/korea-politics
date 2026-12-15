/** 대통령 카드용 작은 지지율 추이 (분기별 긍정률, 0~100 고정 축) */
export default function Sparkline({ quarters, width = 120, height = 34 }) {
  const pts = quarters
  const n = 20
  const x = (i) => (i / (n - 1)) * (width - 4) + 2
  const y = (v) => height - 2 - (v / 100) * (height - 4)
  let d = ''
  let pen = false
  pts.forEach((q, i) => {
    if (q.approve == null) {
      pen = false
      return
    }
    d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(q.approve).toFixed(1)}`
    pen = true
  })
  const last = [...pts].reverse().find((q) => q.approve != null)
  const li = pts.lastIndexOf(last)
  return (
    <svg className="spark" width={width} height={height} aria-hidden="true">
      <line x1={0} x2={width} y1={y(50)} y2={y(50)} stroke="var(--chart-grid)" strokeDasharray="2 3" />
      <path d={d} fill="none" stroke="var(--ink)" strokeWidth={1.6} strokeLinejoin="round" />
      {last && <circle cx={x(li)} cy={y(last.approve)} r={2.6} fill="var(--accent)" />}
    </svg>
  )
}
