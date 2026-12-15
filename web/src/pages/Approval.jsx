import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PRESIDENTS, APPROVAL, APPROVAL_META, approvalStats, fmtPct } from '../lib/data.js'
import ApprovalChart from '../components/ApprovalChart.jsx'

const SLOTS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)']
const MAX_PICK = 3

export default function Approval() {
  const [picked, setPicked] = useState(['kim-daejung', 'moon-jaein', 'lee-jaemyung'])
  const [view, setView] = useState('chart')

  // 색은 선택 순서가 아니라 '선택 슬롯'에 고정 — 하나를 빼도 나머지 색이 바뀌지 않게
  const [slots, setSlots] = useState({ 'kim-daejung': 0, 'moon-jaein': 1, 'lee-jaemyung': 2 })
  const toggle = (id) => {
    if (picked.includes(id)) {
      setPicked(picked.filter((x) => x !== id))
      const { [id]: _, ...rest } = slots
      setSlots(rest)
      return
    }
    if (picked.length >= MAX_PICK) return
    const used = new Set(Object.values(slots))
    const free = [0, 1, 2].find((s) => !used.has(s))
    setPicked([...picked, id])
    setSlots({ ...slots, [id]: free })
  }

  const series = PRESIDENTS.map((p) => {
    const on = picked.includes(p.id)
    return {
      id: p.id,
      name: p.name,
      color: on ? SLOTS[slots[p.id]] : 'var(--chart-muted)',
      muted: !on,
      points: APPROVAL[p.id].quarters.map((q) => ({
        n: q.n,
        value: q.approve,
        label: q.label,
        extra: q.weeks ? `주간 조사 ${q.weeks}회 평균` : null,
      })),
    }
  }).sort((a, b) => Number(!a.muted) - Number(!b.muted)) // 강조선이 위로

  return (
    <>
      <div className="page-head">
        <div className="eyebrow">한국갤럽 대통령 직무 수행 평가</div>
        <h1>역대 대통령 지지율 비교</h1>
        <p>
          취임 후 같은 시점(n번째 분기)에 나란히 놓고 직무 긍정률을 비교합니다. 최대 3명까지 골라 강조할 수 있고, 나머지는
          회색으로 배경에 깔립니다.
        </p>
      </div>

      <div className="toolbar">
        <div className="chips">
          {PRESIDENTS.map((p) => {
            const on = picked.includes(p.id)
            return (
              <button
                key={p.id}
                type="button"
                className={`chip ${on ? 'on' : ''}`}
                onClick={() => toggle(p.id)}
                disabled={!on && picked.length >= MAX_PICK}
                style={!on && picked.length >= MAX_PICK ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
              >
                {on && <span className="swatch" style={{ background: SLOTS[slots[p.id]] }} />}
                {p.name}
              </button>
            )
          })}
        </div>
        <span className="seg" style={{ marginLeft: 'auto' }}>
          <button type="button" className={view === 'chart' ? 'on' : ''} onClick={() => setView('chart')}>
            그래프
          </button>
          <button type="button" className={view === 'table' ? 'on' : ''} onClick={() => setView('table')}>
            표
          </button>
        </span>
      </div>

      {view === 'chart' ? (
        <div className="card chart-card">
          <div className="legend">
            {picked.map((id) => (
              <span key={id}>
                <i style={{ background: SLOTS[slots[id]] }} />
                {PRESIDENTS.find((p) => p.id === id).name}
              </span>
            ))}
            <span>
              <i style={{ background: 'var(--chart-muted)' }} />
              그 밖의 대통령
            </span>
          </div>
          <ApprovalChart series={series} maxN={20} height={340} />
          <div className="note" style={{ marginTop: 6 }}>
            선이 끊긴 곳은 조사가 없던 분기입니다(노태우 정부 일부). 박근혜·윤석열 전 대통령은 탄핵소추로 직무가 정지된
            시점까지, 이재명 대통령은 완료된 분기까지 표시합니다.
          </div>
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="stat">
            <thead>
              <tr>
                <th className="left">분기</th>
                {PRESIDENTS.map((p) => (
                  <th key={p.id}>{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                <tr key={n}>
                  <td className="left">
                    {Math.ceil(n / 4)}년차 {((n - 1) % 4) + 1}분기
                  </td>
                  {PRESIDENTS.map((p) => {
                    const q = APPROVAL[p.id].quarters.find((q) => q.n === n)
                    return (
                      <td key={p.id} title={q?.label}>
                        {q ? (q.approve == null ? <span className="muted">미조사</span> : fmtPct(q.approve)) : ''}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="section-title">대통령별 요약</h2>
      <div className="card table-wrap">
        <table className="stat">
          <thead>
            <tr>
              <th className="left">대통령</th>
              <th>첫 분기</th>
              <th>최고</th>
              <th>최저</th>
              <th>마지막 분기</th>
              <th className="left">집계 방식</th>
            </tr>
          </thead>
          <tbody>
            {PRESIDENTS.map((p) => {
              const s = approvalStats(p.id)
              return (
                <tr key={p.id}>
                  <td className="left">
                    <Link to={`/president/${p.id}`}>
                      <b>{p.name}</b>
                    </Link>
                  </td>
                  <td title={s.first.label}>{fmtPct(s.first.approve)}</td>
                  <td title={s.max.label}>{fmtPct(s.max.approve)}</td>
                  <td title={s.min.label}>{fmtPct(s.min.approve)}</td>
                  <td title={s.last.label}>
                    {fmtPct(s.last.approve)}
                    {!p.end && <span className="muted"> (진행 중)</span>}
                  </td>
                  <td className="left muted">{APPROVAL[p.id].method === 'median' ? '분기 중위수' : '주간 평균'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="card pad" style={{ marginTop: 16 }}>
        <div className="note">
          <b>읽는 법</b> · 질문은 “요즘 ○○○ 대통령이 대통령으로서의 직무를 잘 수행하고 있다고 보십니까, 잘못 수행하고 있다고
          보십니까?” (한국갤럽, 1988년부터 같은 문항). {APPROVAL_META.method.median}. {APPROVAL_META.method['weekly-avg']}.
          두 방식이 달라 1988~2011년과 2012년 이후 수치를 단순 비교할 때는 주의가 필요합니다.
        </div>
      </div>
    </>
  )
}
