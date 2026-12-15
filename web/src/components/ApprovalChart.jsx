import { useMemo, useRef, useState } from 'react'
import { useWidth } from '../lib/useWidth.js'
import { fmtPct } from '../lib/data.js'

/**
 * 지지율 선 그래프 (x = 취임 후 n번째 분기, y = 0~100%)
 * series: [{ id, name, color, muted?, dashed?, points: [{ n, value, label, extra? }] }]
 * eventsByN: { [n]: ['사건', ...] } — 툴팁에 '이 분기의 사건'으로 표시 (선택)
 */
export default function ApprovalChart({ series, maxN, height = 300, eventsByN, yMax = 100 }) {
  const [ref, width] = useWidth()
  const [hover, setHover] = useState(null)
  const svgRef = useRef(null)
  const m = { top: 14, right: 64, bottom: 34, left: 36 }
  const w = Math.max(width, 280)
  const iw = w - m.left - m.right
  const ih = height - m.top - m.bottom
  const x = (n) => m.left + ((n - 1) / Math.max(maxN - 1, 1)) * iw
  const y = (v) => m.top + ih - (v / yMax) * ih
  const yTicks = [0, 20, 40, 60, 80, 100].filter((t) => t <= yMax)
  const xStep = maxN > 12 ? 4 : maxN > 6 ? 2 : 1
  const xTicks = Array.from({ length: maxN }, (_, i) => i + 1).filter((n) => n === 1 || n % xStep === 0)

  // 결측(미조사) 분기에서 선을 끊는다
  const paths = useMemo(
    () =>
      series.map((s) => {
        let d = ''
        let pen = false
        for (const p of s.points) {
          if (p.value == null) {
            pen = false
            continue
          }
          d += `${pen ? 'L' : 'M'}${x(p.n).toFixed(1)},${y(p.value).toFixed(1)}`
          pen = true
        }
        return d
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, w, height, maxN],
  )

  // 끝 라벨: 강조 시리즈(최대 4개)만, 겹치면 살짝 밀어 낸다
  const endLabels = useMemo(() => {
    const labels = series
      .filter((s) => !s.muted && !s.noLabel)
      .map((s) => {
        const pts = s.points.filter((p) => p.value != null)
        const last = pts[pts.length - 1]
        return last ? { id: s.id, name: s.name, x: x(last.n), y: y(last.value), value: last.value } : null
      })
      .filter(Boolean)
      .sort((a, b) => a.y - b.y)
    for (let i = 1; i < labels.length; i++) {
      if (labels[i].y - labels[i - 1].y < 15) labels[i].y = labels[i - 1].y + 15
    }
    return labels
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series, w, height, maxN])

  const onMove = (e) => {
    const rect = svgRef.current.getBoundingClientRect()
    const px = e.clientX - rect.left
    const n = Math.round(((px - m.left) / iw) * (maxN - 1)) + 1
    if (n < 1 || n > maxN) return setHover(null)
    setHover(n)
  }

  const hoverRows = hover
    ? series
        .filter((s) => !s.muted)
        .map((s) => ({ s, p: s.points.find((p) => p.n === hover) }))
        .filter((r) => r.p)
    : []
  const tipLeft = hover ? Math.min(Math.max(x(hover) + 12, 0), w - 220) : 0
  const flip = hover && x(hover) > w * 0.62

  return (
    <div className="chart-wrap" ref={ref}>
      <svg
        ref={svgRef}
        width={w}
        height={height}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label="분기별 대통령 직무 긍정률 선 그래프"
      >
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={m.left} x2={m.left + iw} y1={y(t)} y2={y(t)} stroke="var(--chart-grid)" />
            <text x={m.left - 8} y={y(t) + 4} textAnchor="end" className="axis-label">
              {t}%
            </text>
          </g>
        ))}
        <line x1={m.left} x2={m.left + iw} y1={y(0)} y2={y(0)} stroke="var(--chart-axis)" />
        {xTicks.map((n) => (
          <text key={n} x={x(n)} y={height - 12} textAnchor="middle" className="axis-label">
            {n}
          </text>
        ))}
        <text x={m.left + iw} y={height - 0} textAnchor="end" className="axis-label">
          취임 후 분기 →
        </text>
        {hover && (
          <line x1={x(hover)} x2={x(hover)} y1={m.top} y2={m.top + ih} stroke="var(--chart-axis)" strokeDasharray="3 3" />
        )}
        {series.map((s, i) => (
          <path
            key={s.id}
            d={paths[i]}
            fill="none"
            stroke={s.muted ? 'var(--chart-muted)' : s.color}
            strokeWidth={s.muted ? 1.5 : 2}
            strokeDasharray={s.dashed ? '5 4' : undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
        {series
          .filter((s) => !s.muted)
          .map((s) =>
            s.points
              .filter((p) => p.value != null && (p.n === hover || s.points.length <= 6))
              .map((p) => (
                <circle
                  key={`${s.id}-${p.n}`}
                  cx={x(p.n)}
                  cy={y(p.value)}
                  r={4.5}
                  fill={s.color}
                  stroke="var(--card)"
                  strokeWidth={2}
                />
              )),
          )}
        {endLabels.map((l) => (
          <text key={l.id} x={l.x + 8} y={l.y + 4} className="direct-label">
            {l.name}
          </text>
        ))}
      </svg>
      {hover && hoverRows.length > 0 && (
        <div
          className="tooltip"
          style={{
            left: flip ? undefined : tipLeft,
            right: flip ? w - x(hover) + 12 : undefined,
            top: 8,
          }}
        >
          <div className="tt-title">취임 후 {hover}번째 분기</div>
          {hoverRows.map(({ s, p }) => (
            <div key={s.id}>
              <div className="tt-row">
                <span>
                  <span className="dot" style={{ background: s.color }} />
                  {s.name}
                  {p.label && <span className="muted"> · {p.label}</span>}
                </span>
                <b>{p.value == null ? '미조사' : fmtPct(p.value)}</b>
              </div>
              {p.extra && <div className="muted" style={{ fontSize: 11.5, marginLeft: 16 }}>{p.extra}</div>}
            </div>
          ))}
          {eventsByN?.[hover]?.length > 0 && (
            <div className="tt-events">
              {eventsByN[hover].map((t) => (
                <div key={t}>{t}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
