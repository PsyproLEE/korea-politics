import { useState } from 'react'
import { PORTRAITS } from '../lib/data.js'
import { partyColor } from '../lib/parties.js'

/** 대통령 공식 사진 (4:5). 파일이 없거나 못 불러오면 이름 첫 글자로 대신한다. */
export default function Portrait({ p, size = 'md' }) {
  const [failed, setFailed] = useState(false)
  const info = PORTRAITS[p.id]
  return (
    <div className={`portrait ${size}`} style={{ '--pc': partyColor(p.party) }}>
      {info && !failed ? (
        <img
          src={`${import.meta.env.BASE_URL}${info.file}`}
          alt={`${p.name} 대통령 공식 사진`}
          loading="lazy"
          className={info.unmodified ? 'as-is' : undefined}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="ph">{p.name.slice(0, 1)}</span>
      )}
      <span className="ord">{p.order}대</span>
    </div>
  )
}
