import { useState } from 'react'
import { partyColor, partyLabel } from '../lib/parties.js'
import { fmtDate, rulingStatus } from '../lib/data.js'

/** 총선 1회의 정당별 의석 — 가로 누적 막대 + 과반선 + 직접 라벨 */
export default function SeatBar({ g, compact = false, rulingParties, perspective }) {
  const [hover, setHover] = useState(null)
  const rp = rulingParties || g.ruling
  const { majority, ruling, isMajority } = rulingStatus(g, rp)
  const majPos = (majority / g.total) * 100
  const sorted = [...g.seats]
  return (
    <div className={`card seat-row`}>
      <div className="seat-head">
        <h3>제{g.n}대 총선</h3>
        <span className="meta">
          {fmtDate(g.date)} · 전체 {g.total}석 · 투표율 {g.turnout}%
        </span>
        <span className="badges">
          <span className={`badge ${isMajority ? 'solid' : ''}`}>{isMajority ? '여대야소' : '여소야대'}</span>
          <span className="badge">
            {perspective ? `${perspective} 기준 ` : ''}여당 {ruling}석 / 과반 {majority}
          </span>
        </span>
      </div>
      <div className="seat-bar" onMouseLeave={() => setHover(null)}>
        {sorted.map((s) => {
          const pct = (s.seats / g.total) * 100
          const isRuling = rp.includes(s.party)
          return (
            <div
              key={s.party}
              className={`seat-seg ${hover && hover !== s.party ? 'dim' : ''}`}
              style={{ width: `${pct}%`, background: partyColor(s.party) }}
              onMouseEnter={() => setHover(s.party)}
              title={`${partyLabel(s.party)}${isRuling ? ' (여당)' : ''} ${s.seats}석 — 지역구 ${s.district} · 비례 ${s.pr}`}
              aria-label={`${partyLabel(s.party)} ${s.seats}석`}
            >
              {pct > 9 && !compact ? `${partyLabel(s.party)} ${s.seats}` : pct > 3.5 ? s.seats : ''}
            </div>
          )
        })}
        <div className="majority-line" style={{ left: `${majPos}%` }}>
          <span className="majority-tag">과반 {majority}</span>
        </div>
      </div>
      <div className="seat-labels">
        {sorted.map((s) => (
          <span
            key={s.party}
            onMouseEnter={() => setHover(s.party)}
            onMouseLeave={() => setHover(null)}
            style={{ opacity: hover && hover !== s.party ? 0.45 : 1 }}
          >
            <span className="dot" style={{ background: partyColor(s.party) }} />
            {partyLabel(s.party)}
            {rp.includes(s.party) && <span className="muted"> (여)</span>} <b>{s.seats}</b>
            {s.satelliteOf && <span className="muted"> · 비례 위성정당</span>}
          </span>
        ))}
      </div>
      {g.rulingNote && !perspective && <div className="note" style={{ marginTop: 8 }}>※ {g.rulingNote}</div>}
    </div>
  )
}
