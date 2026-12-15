import { useMemo, useState } from 'react'
import { PRESIDENTS, CATEGORIES } from '../lib/data.js'
import EventList from '../components/EventList.jsx'

export default function Events() {
  const [cat, setCat] = useState('전체')
  const [pid, setPid] = useState('전체')
  const [q, setQ] = useState('')
  const all = useMemo(
    () => PRESIDENTS.flatMap((p) => p.events.map((e) => ({ ...e, _p: p }))).sort((a, b) => (a.date < b.date ? 1 : -1)),
    [],
  )
  const list = all.filter(
    (e) =>
      (cat === '전체' || e.cat === cat) &&
      (pid === '전체' || e._p.id === pid) &&
      (!q || (e.title + e.desc).includes(q.trim())),
  )
  return (
    <>
      <div className="page-head">
        <div className="eyebrow">1988 ~ 현재</div>
        <h1>사건 연표</h1>
        <p>정책 발표, 법 통과, 판결, 선거, 외교·남북 사건을 한 줄로 모았습니다. 모든 항목에 출처 링크가 있어요.</p>
      </div>
      <div className="toolbar">
        <select value={pid} onChange={(e) => setPid(e.target.value)} aria-label="정부 선택">
          <option value="전체">전체 정부</option>
          {PRESIDENTS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} 정부
            </option>
          ))}
        </select>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="검색 (예: 탄핵, FTA, 부동산)" aria-label="검색" />
        <span className="note">{list.length}건</span>
      </div>
      <div className="toolbar" style={{ marginTop: 0 }}>
        <div className="chips">
          {['전체', ...CATEGORIES].map((c) => (
            <button key={c} type="button" className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="card pad">
        <EventList events={list} showWho />
      </div>
    </>
  )
}
