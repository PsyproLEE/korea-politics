import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  PRESIDENTS,
  PRESIDENTIAL,
  GENERAL,
  APPROVAL,
  APPROVAL_META,
  CATEGORIES,
  approvalStats,
  fmtDate,
  fmtPct,
  fmtNum,
  termLength,
  quarterOfDate,
  srcUrl,
  rulingPartiesOf,
  PORTRAITS,
} from '../lib/data.js'
import { partyColor, partyLabel } from '../lib/parties.js'
import ApprovalChart from '../components/ApprovalChart.jsx'
import EventList from '../components/EventList.jsx'
import SeatBar from '../components/SeatBar.jsx'
import Portrait from '../components/Portrait.jsx'

export default function President() {
  const { id } = useParams()
  const idx = PRESIDENTS.findIndex((p) => p.id === id)
  const p = PRESIDENTS[idx]
  const [cat, setCat] = useState('전체')

  const a = APPROVAL[p?.id]
  const eventsByN = useMemo(() => {
    if (!a) return {}
    const map = {}
    for (const e of p.events) {
      const n = quarterOfDate(a.quarters, e.date)
      if (n) (map[n] ||= []).push(`${e.date.slice(5).replace('-', '.')} ${e.title}`)
    }
    return map
  }, [p, a])

  if (!p) return <div className="empty">대통령을 찾을 수 없어요.</div>
  const el = PRESIDENTIAL.find((e) => e.n === p.election)
  const win = el.candidates[0]
  const second = el.candidates[1]
  const st = approvalStats(p.id)
  const prev = PRESIDENTS[idx - 1]
  const next = PRESIDENTS[idx + 1]
  // 임기와 겹치는 총선(임기 중 실시 + 취임 시점의 국회)
  const assemblies = GENERAL.filter((g, i) => {
    const gEnd = GENERAL[i + 1]?.date || '9999'
    return g.date < (p.end || '9999') && gEnd > p.start
  })
  const events = cat === '전체' ? p.events : p.events.filter((e) => e.cat === cat)
  const cats = ['전체', ...CATEGORIES.filter((c) => p.events.some((e) => e.cat === c))]
  const series = a
    ? [
        {
          id: 'approve',
          name: '긍정',
          color: 'var(--approve)',
          noLabel: true,
          points: a.quarters.map((q) => ({
            n: q.n,
            value: q.approve,
            label: q.label,
            extra: q.weeks ? `주간 조사 ${q.weeks}회 평균${q.note ? ' · ' + q.note : ''}` : q.note,
          })),
        },
        ...(a.quarters.some((q) => q.disapprove != null)
          ? [
              {
                id: 'disapprove',
                name: '부정',
                color: 'var(--disapprove)',
                dashed: true,
                noLabel: true,
                points: a.quarters.map((q) => ({ n: q.n, value: q.disapprove, label: q.label })),
              },
            ]
          : []),
      ]
    : []

  return (
    <>
      <Link to="/" className="back-link">
        ← 전체 연표
      </Link>
      <div className="p-hero">
        <Portrait p={p} size="lg" />
        <div>
          <h1>
            {p.name}
            <span className="badge">{p.govName}</span>
            {p.endType === '탄핵 파면' && <span className="badge solid">탄핵 파면</span>}
            {p.endType === '재임 중' && <span className="badge accent">재임 중</span>}
          </h1>
          <div className="meta">
            {fmtDate(p.start)} ~ {p.end ? fmtDate(p.end) : '현재'} ({termLength(p)}) · {p.endType} ·{' '}
            <span className="dot" style={{ background: partyColor(p.party), marginRight: 4 }} />
            {p.party}(당선 당시)
          </div>
          <div className="summary">{p.summary}</div>
          {PORTRAITS[p.id] && (
            <a className="photo-credit" href={PORTRAITS[p.id].source} target="_blank" rel="noreferrer">
              사진: {PORTRAITS[p.id].author} · {PORTRAITS[p.id].license}
              {PORTRAITS[p.id].note ? ` · ${PORTRAITS[p.id].note.split('.')[0]}` : ''} ↗
            </a>
          )}
        </div>
      </div>

      <div className="tiles">
        <div className="tile">
          <div className="label">제{el.n}대 대선 득표율</div>
          <div className="value">{win.pct}%</div>
          <div className="sub">
            {fmtNum(win.votes)}표 · 2위와 {(win.pct - second.pct).toFixed(2)}%p
          </div>
        </div>
        {st && (
          <>
            <div className="tile">
              <div className="label">첫 분기 긍정률</div>
              <div className="value">{fmtPct(st.first.approve)}</div>
              <div className="sub">{st.first.label}</div>
            </div>
            <div className="tile">
              <div className="label">최고 분기</div>
              <div className="value">{fmtPct(st.max.approve)}</div>
              <div className="sub">{st.max.label}</div>
            </div>
            <div className="tile">
              <div className="label">최저 분기</div>
              <div className="value">{fmtPct(st.min.approve)}</div>
              <div className="sub">{st.min.label}</div>
            </div>
            <div className="tile">
              <div className="label">{p.end ? '마지막 분기 긍정률' : '최근 완료 분기'}</div>
              <div className="value">{fmtPct(st.last.approve)}</div>
              <div className="sub">{st.last.label}</div>
            </div>
          </>
        )}
        <div className="tile">
          <div className="label">법률안 재의요구(거부권)</div>
          <div className="value">{p.vetoes}회</div>
          <div className="sub">{p.vetoesAsOf ? `${p.vetoesAsOf.replace('-', '.')} 보도 기준` : '재임 중 대통령 본인 행사'}</div>
        </div>
      </div>

      {a && (
        <>
          <h2 className="section-title">
            분기별 직무 긍정률 <span className="aside">한국갤럽</span>
          </h2>
          <div className="card chart-card">
            <div className="legend">
              <span>
                <i style={{ background: 'var(--approve)' }} />
                긍정률 ("잘하고 있다")
              </span>
              {series.length > 1 && (
                <span>
                  <i className="dash" />
                  부정률
                </span>
              )}
              <span className="muted">점에 마우스를 올리면 그 분기에 있었던 사건도 같이 보여요</span>
            </div>
            <ApprovalChart series={series} maxN={Math.max(a.quarters.length, 4)} eventsByN={eventsByN} height={280} />
            <div className="note" style={{ marginTop: 6 }}>
              {APPROVAL_META.method[a.method]}.{' '}
              {a.latest && (
                <>
                  최근 주간 조사: {a.latest.label} 긍정 {a.latest.approve}% · 부정 {a.latest.disapprove}% (
                  <a href={a.latest.src} target="_blank" rel="noreferrer">
                    보도
                  </a>
                  ). {a.ongoing}.{' '}
                </>
              )}
              {a.firstPoll && <>취임 후 첫 조사({a.firstPoll.label})는 {a.firstPoll.approve}%. </>}
              자세한 기준은 <Link to="/about">출처·원칙</Link>.
            </div>
          </div>
        </>
      )}

      <h2 className="section-title">
        주요 정책·사건 <span className="aside">{p.events.length}건 · 날짜순</span>
      </h2>
      <div className="toolbar">
        <div className="chips">
          {cats.map((c) => (
            <button key={c} type="button" className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="card pad">
        <EventList events={events} highlight={(e) => e.cat === '선거' || e.title.includes('탄핵') || e.title.includes('파면')} />
      </div>

      <h2 className="section-title">
        임기 중 국회 구도 <span className="aside">총선 직후 의석</span>
      </h2>
      <p className="section-desc">
        취임 당시의 국회와 임기 중 치러진 총선 결과입니다. 여당 의석은 {p.name} 대통령 소속 정당(위성정당 포함)을 기준으로
        계산했고, 연립·합당·탈당은 반영하지 않았어요.
      </p>
      <div style={{ display: 'grid', gap: 12 }}>
        {assemblies.map((g) => (
          <SeatBar key={g.n} g={g} rulingParties={rulingPartiesOf(p.id)} perspective={`${p.name} 정부`} />
        ))}
      </div>

      <h2 className="section-title">제{el.n}대 대통령 선거</h2>
      <div className="card pad">
        <div className="note" style={{ marginBottom: 8 }}>
          {fmtDate(el.date)} · 투표율 {el.turnout}% {el.note ? `· ${el.note}` : ''}
        </div>
        {el.candidates.map((c, i) => (
          <div key={c.name} className={`cand ${i === 0 ? 'win' : ''}`}>
            <div className="who">
              {c.name}
              <small>{partyLabel(c.party)}</small>
            </div>
            <div className="track">
              <div className="fill" style={{ width: `${c.pct}%`, background: partyColor(c.party) }} />
            </div>
            <div className="pct">{c.pct}%</div>
          </div>
        ))}
        <a className="note" href={srcUrl(el.src)} target="_blank" rel="noreferrer">
          출처: 중앙선거관리위원회 공표 결과(위키백과 「{el.src.slice(2)}」) ↗
        </a>
      </div>

      <div className="pager">
        {prev ? (
          <Link to={`/president/${prev.id}`}>
            <small>← 이전</small>제{prev.order}대 {prev.name}
          </Link>
        ) : (
          <span style={{ flex: 1 }} />
        )}
        {next ? (
          <Link to={`/president/${next.id}`} className="next">
            <small>다음 →</small>제{next.order}대 {next.name}
          </Link>
        ) : (
          <span style={{ flex: 1 }} />
        )}
      </div>
    </>
  )
}
