import { Link } from 'react-router-dom'
import { PRESIDENTS, PRESIDENTIAL, APPROVAL, approvalStats, fmtDate, fmtPct, termLength } from '../lib/data.js'
import { partyColor } from '../lib/parties.js'
import EraStrip from '../components/EraStrip.jsx'
import Sparkline from '../components/Sparkline.jsx'

const KEY_EVENTS = 3

export default function Home() {
  const list = [...PRESIDENTS].reverse()
  return (
    <>
      <div className="page-head">
        <div className="eyebrow">1987년 개헌 이후 · 제13대 ~ 제21대</div>
        <h1>대통령별로 보는 한국 정치 기록</h1>
        <p>
          직선제 개헌(1987) 이후 9명의 대통령 임기 동안 있었던 주요 정책·사건, 분기별 지지율, 국회 의석 구도를
          날짜와 숫자로 정리했습니다. 평가는 빼고, 언제 무슨 일이 있었고 숫자가 어땠는지만 적었습니다.
        </p>
      </div>

      <h2 className="section-title">한눈에 보는 연표</h2>
      <div className="card era-strip">
        <EraStrip />
        <div className="era-legend">
          <span>
            <i style={{ background: 'var(--yeo)' }} />
            여대야소 (여당 의석 ≥ 과반)
          </span>
          <span>
            <i style={{ background: 'var(--ya)' }} />
            여소야대
          </span>
          <span>
            <i style={{ background: 'repeating-linear-gradient(45deg, var(--ink-3) 0 1.5px, var(--card) 1.5px 4px)' }} />
            대통령 권한대행
          </span>
          <span className="muted">세로선 = 총선. 선거 직후 의석 기준이라 합당·탈당(예: 1990년 3당 합당)은 반영하지 않았어요.</span>
        </div>
      </div>

      <h2 className="section-title">
        역대 대통령 <span className="aside">최근 순 · 카드를 누르면 상세</span>
      </h2>
      <div className="pres-list">
        {list.map((p) => {
          const el = PRESIDENTIAL.find((e) => e.n === p.election)
          const win = el.candidates[0]
          const st = approvalStats(p.id)
          const key = p.events.filter((e) => !e.title.startsWith('(퇴임 후)')).slice(-KEY_EVENTS)
          return (
            <Link key={p.id} to={`/president/${p.id}`} className="pres-card">
              <div className="pres-order" style={{ '--pc': partyColor(p.party) }}>
                {p.order}
                <small>대</small>
              </div>
              <div className="pres-main">
                <h3>
                  {p.name}
                  <span className="badge">{p.govName}</span>
                  {p.endType === '탄핵 파면' && <span className="badge solid">탄핵 파면</span>}
                  {p.endType === '재임 중' && <span className="badge accent">재임 중</span>}
                </h3>
                <div className="meta">
                  {fmtDate(p.start)} ~ {p.end ? fmtDate(p.end) : '현재'} ({termLength(p)}) · <span className="dot" style={{ background: partyColor(p.party), marginRight: 4 }} />
                  {p.party} · 득표율 {win.pct}%
                </div>
                <div className="key-events">
                  {key.map((e) => (
                    <span key={e.title}>
                      {e.date.slice(0, 4)} {e.title}
                    </span>
                  ))}
                </div>
              </div>
              <div className="pres-side">
                {st ? (
                  <>
                    <div>
                      <div className="lbl">첫 분기 → 마지막 분기</div>
                      <div className="big">
                        {fmtPct(st.first.approve)} → {fmtPct(st.last.approve)}
                      </div>
                    </div>
                    <Sparkline quarters={APPROVAL[p.id].quarters} />
                  </>
                ) : null}
              </div>
            </Link>
          )
        })}
      </div>
    </>
  )
}
