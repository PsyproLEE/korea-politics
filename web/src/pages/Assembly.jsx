import { useState } from 'react'
import { GENERAL, fmtDate, rulingStatus, presidentAt } from '../lib/data.js'
import { partyColor, partyLabel } from '../lib/parties.js'
import SeatBar from '../components/SeatBar.jsx'

export default function Assembly() {
  const [view, setView] = useState('bars')
  const list = [...GENERAL].reverse()
  return (
    <>
      <div className="page-head">
        <div className="eyebrow">국회의원 선거 제13대 ~ 제22대</div>
        <h1>국회 구도</h1>
        <p>
          총선마다 어느 정당이 몇 석을 얻었는지, 그리고 대통령의 여당이 과반을 차지했는지(여대야소) 못 했는지(여소야대)를
          정리했습니다. 점선은 과반선입니다.
        </p>
      </div>
      <div className="toolbar">
        <span className="seg">
          <button type="button" className={view === 'bars' ? 'on' : ''} onClick={() => setView('bars')}>
            막대
          </button>
          <button type="button" className={view === 'table' ? 'on' : ''} onClick={() => setView('table')}>
            표
          </button>
        </span>
        <span className="note">의석 = 지역구 + 비례대표(전국구). 출처: 중앙선거관리위원회</span>
      </div>

      {view === 'bars' ? (
        <div style={{ display: 'grid', gap: 12 }}>
          {list.map((g) => (
            <SeatBar key={g.n} g={g} />
          ))}
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="stat">
            <thead>
              <tr>
                <th className="left">선거</th>
                <th className="left">당시 대통령</th>
                <th className="left">정당</th>
                <th>지역구</th>
                <th>비례</th>
                <th>합계</th>
                <th>비율</th>
              </tr>
            </thead>
            <tbody>
              {list.flatMap((g) => {
                const p = presidentAt(g.date)
                const st = rulingStatus(g)
                return g.seats.map((s, i) => (
                  <tr key={`${g.n}-${s.party}`}>
                    <td className="left">
                      {i === 0 && (
                        <>
                          <b>제{g.n}대</b> <span className="muted">{fmtDate(g.date)}</span>
                        </>
                      )}
                    </td>
                    <td className="left">
                      {i === 0 && (
                        <>
                          {p?.name} <span className="muted">· {st.isMajority ? '여대야소' : '여소야대'}</span>
                        </>
                      )}
                    </td>
                    <td className="left">
                      <span className="dot" style={{ background: partyColor(s.party) }} />
                      {partyLabel(s.party)}
                      {g.ruling.includes(s.party) && <span className="muted"> (여당)</span>}
                    </td>
                    <td>{s.district}</td>
                    <td>{s.pr}</td>
                    <td>
                      <b>{s.seats}</b>
                    </td>
                    <td>{((s.seats / g.total) * 100).toFixed(1)}%</td>
                  </tr>
                ))
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="card pad" style={{ marginTop: 16 }}>
        <div className="note">
          <b>참고</b> · 제16대 국회는 의원 정수가 273석이었고 나머지는 299~300석입니다. 제21·22대 총선에서는 준연동형
          비례대표제에 맞춰 큰 정당들이 비례대표용 정당(위성정당)을 따로 만들었기 때문에, 여당 의석은 위성정당을 합쳐
          계산했습니다. 선거 이후의 합당·탈당·보궐선거로 바뀐 의석은 반영하지 않았습니다.
        </div>
      </div>
    </>
  )
}
