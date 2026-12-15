import { Link } from 'react-router-dom'
import { fmtDate, srcName, srcUrl, presidentAt } from '../lib/data.js'

/** 사건 세로 타임라인. showWho=true면 당시 대통령 표시 */
export default function EventList({ events, showWho = false, highlight }) {
  if (!events.length) return <div className="card empty">조건에 맞는 사건이 없어요.</div>
  return (
    <ul className="events">
      {events.map((e) => {
        const p = showWho ? e._p || presidentAt(e.date.length === 7 ? `${e.date}-15` : e.date) : null
        return (
          <li key={`${e.date}-${e.title}`} className={`event ${highlight?.(e) ? 'hl' : ''}`}>
            <div className="date">{fmtDate(e.date)}</div>
            <div className="pin" />
            <div className="body">
              <h4>
                {e.title}
                <span className="badge">{e.cat}</span>
                {showWho && p && (
                  <Link to={`/president/${p.id}`} className="who">
                    {p.name} 정부
                  </Link>
                )}
              </h4>
              <p>{e.desc}</p>
              <a className="src" href={srcUrl(e.src)} target="_blank" rel="noreferrer">
                출처: {srcName(e.src)} ↗
              </a>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
