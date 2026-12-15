import { Link } from 'react-router-dom'
import { PRESIDENTIAL, PRESIDENTS, fmtDate, fmtNum, srcUrl } from '../lib/data.js'
import { partyColor, partyLabel } from '../lib/parties.js'

export default function Elections() {
  const list = [...PRESIDENTIAL].reverse()
  const maxTurnout = 100
  return (
    <>
      <div className="page-head">
        <div className="eyebrow">대통령 선거 제13대 ~ 제21대</div>
        <h1>대통령 선거 결과</h1>
        <p>1987년 직선제 개헌 이후 치러진 9번의 대통령 선거 득표율과 투표율입니다. 주요 후보만 표시했습니다.</p>
      </div>

      <h2 className="section-title">투표율 추이</h2>
      <div className="card pad">
        {PRESIDENTIAL.map((e) => (
          <div key={e.n} className="cand" style={{ gridTemplateColumns: '120px 1fr 60px' }}>
            <div className="who">
              제{e.n}대 <small>{e.date.slice(0, 4)}</small>
            </div>
            <div className="track">
              <div className="fill" style={{ width: `${(e.turnout / maxTurnout) * 100}%`, background: 'var(--ink-2)' }} />
            </div>
            <div className="pct">{e.turnout}%</div>
          </div>
        ))}
      </div>

      {list.map((e) => {
        const p = PRESIDENTS.find((x) => x.election === e.n)
        const gap = e.candidates[0].votes - e.candidates[1].votes
        return (
          <div key={e.n}>
            <h2 className="section-title">
              제{e.n}대 대통령 선거 <span className="aside">{fmtDate(e.date)}</span>
            </h2>
            <div className="card pad">
              <div className="note" style={{ marginBottom: 8 }}>
                투표율 {e.turnout}% · 1·2위 표차 {fmtNum(gap)}표 ({(e.candidates[0].pct - e.candidates[1].pct).toFixed(2)}%p)
                {e.note ? ` · ${e.note}` : ''}
              </div>
              {e.candidates.map((c, i) => (
                <div key={c.name} className={`cand ${i === 0 ? 'win' : ''}`}>
                  <div className="who">
                    {i === 0 && p ? <Link to={`/president/${p.id}`}>{c.name}</Link> : c.name}
                    <small>{partyLabel(c.party)}</small>
                  </div>
                  <div className="track">
                    <div className="fill" style={{ width: `${c.pct}%`, background: partyColor(c.party) }} />
                  </div>
                  <div className="pct">{c.pct}%</div>
                </div>
              ))}
              <a className="note" href={srcUrl(e.src)} target="_blank" rel="noreferrer">
                출처: 중앙선거관리위원회 공표 결과(위키백과 「{e.src.slice(2)}」) ↗
              </a>
            </div>
          </div>
        )
      })}
    </>
  )
}
