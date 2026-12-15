import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWidth } from '../lib/useWidth.js'
import { PRESIDENTS, UPDATED, assemblyPeriods, fmtDate, GENERAL } from '../lib/data.js'
import { partyColor } from '../lib/parties.js'

const START = '1988-01-01'
const t = (d) => new Date(d).getTime()

/** 1988~현재 한 줄 연표: 위 = 대통령 임기, 아래 = 총선 결과 기준 여대야소/여소야대 */
export default function EraStrip() {
  const [ref, width] = useWidth()
  const [hover, setHover] = useState(null)
  const nav = useNavigate()
  const w = Math.max(width, 300)
  const m = { l: 2, r: 2 }
  const t0 = t(START)
  const t1 = t(UPDATED)
  const x = (d) => m.l + ((t(d) - t0) / (t1 - t0)) * (w - m.l - m.r)
  const periods = assemblyPeriods()
  const narrow = w < 640
  const years = []
  for (let y = 1990; y <= 2026; y += narrow ? 8 : 4) years.push(y)

  const rowP = { y: 18, h: 34 }
  const rowA = { y: 80, h: 16 }
  const H = 120

  return (
    <div className="chart-wrap" ref={ref}>
      <svg width={w} height={H} role="img" aria-label="1988년부터 현재까지 대통령 임기와 국회 여야 구도">
        {/* 대통령 */}
        {PRESIDENTS.map((p) => {
          const x0 = x(p.start)
          const x1 = x(p.end || UPDATED)
          const wd = Math.max(x1 - x0 - 2, 1)
          return (
            <g
              key={p.id}
              onMouseEnter={() => setHover({ kind: 'p', p, cx: (x0 + x1) / 2 })}
              onMouseLeave={() => setHover(null)}
              onClick={() => nav(`/president/${p.id}`)}
              style={{ cursor: 'pointer' }}
            >
              <rect x={x0 + 1} y={rowP.y} width={wd} height={rowP.h} rx={4} fill={partyColor(p.party)} opacity={hover?.p && hover.p !== p ? 0.45 : 1} />
              {wd > (narrow ? 34 : 46) && (
                <text x={x0 + 1 + wd / 2} y={rowP.y + rowP.h / 2 + 4.5} textAnchor="middle" fill="#fff" fontSize={narrow ? 11 : 12.5} fontWeight={700}>
                  {p.name}
                </text>
              )}
            </g>
          )
        })}
        {/* 국회 구도 */}
        {periods.map((s, i) => {
          const x0 = x(s.from)
          const x1 = x(s.to)
          const fill = s.isMajority == null ? 'url(#hatch)' : s.isMajority ? 'var(--yeo)' : 'var(--ya)'
          return (
            <rect
              key={i}
              x={x0 + 0.5}
              y={rowA.y}
              width={Math.max(x1 - x0 - 1, 0.5)}
              height={rowA.h}
              fill={fill}
              rx={2}
              onMouseEnter={() => setHover({ kind: 'a', s, cx: (x0 + x1) / 2 })}
              onMouseLeave={() => setHover(null)}
            />
          )
        })}
        {GENERAL.map((g) => (
          <line key={g.n} x1={x(g.date)} x2={x(g.date)} y1={rowA.y - 3} y2={rowA.y + rowA.h + 3} stroke="var(--ink-2)" strokeWidth={1} />
        ))}
        <defs>
          <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="5" fill="var(--card)" />
            <line x1="0" y1="0" x2="0" y2="5" stroke="var(--ink-3)" strokeWidth="1.5" />
          </pattern>
        </defs>
        {years.map((y) => (
          <text key={y} x={x(`${y}-01-01`)} y={H - 6} textAnchor="middle" className="axis-label">
            {y}
          </text>
        ))}
        <text x={2} y={11} className="axis-label">대통령 (당선 당시 소속 정당 색)</text>
        <text x={2} y={rowA.y - 6} className="axis-label">국회 — 여당 의석 과반 여부</text>
      </svg>
      {hover && (
        <div
          className="tooltip"
          style={{
            left: Math.min(Math.max(hover.cx - 110, 0), w - 240),
            top: hover.kind === 'p' ? rowP.y + rowP.h + 8 : rowA.y + rowA.h + 8,
          }}
        >
          {hover.kind === 'p' ? (
            <>
              <div className="tt-title">
                제{hover.p.order}대 {hover.p.name}
              </div>
              <div className="muted">
                {fmtDate(hover.p.start)} ~ {hover.p.end ? fmtDate(hover.p.end) : '재임 중'} · {hover.p.endType}
              </div>
              <div className="muted">클릭하면 상세 페이지로 이동</div>
            </>
          ) : (
            <>
              <div className="tt-title">
                제{hover.s.g.n}대 국회 · {hover.s.p ? `${hover.s.p.name} 정부 시기` : '대통령 권한대행 시기'}
              </div>
              <div className="muted">
                {fmtDate(hover.s.from)} ~ {fmtDate(hover.s.to)}
              </div>
              {hover.s.p && (
                <div className="tt-row">
                  <span>
                    여당 의석 {hover.s.ruling} / 과반 {hover.s.majority}
                  </span>
                  <b>{hover.s.isMajority ? '여대야소' : '여소야대'}</b>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
