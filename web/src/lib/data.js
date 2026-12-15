import presidentsData from '../data/presidents.json'
import approvalData from '../data/approval.json'
import electionsData from '../data/elections.json'
import portraitsData from '../data/portraits.json'

export const UPDATED = '2026-12-15'
export const CATEGORIES = presidentsData.categories
export const PRESIDENTS = presidentsData.presidents
export const APPROVAL = approvalData.presidents
export const APPROVAL_META = approvalData.meta
export const PRESIDENTIAL = electionsData.presidential
export const GENERAL = electionsData.general
export const PORTRAITS = Object.fromEntries(portraitsData.portraits.map((x) => [x.id, x]))
export const PORTRAIT_LIST = portraitsData.portraits

export const presidentById = (id) => PRESIDENTS.find((p) => p.id === id)

/** 'w:문서명' → 한국어 위키백과 URL, 그 밖에는 그대로 */
export function srcUrl(src) {
  if (!src) return null
  if (src.startsWith('w:')) {
    return `https://ko.wikipedia.org/wiki/${encodeURIComponent(src.slice(2).replace(/ /g, '_'))}`
  }
  return src
}
export function srcName(src) {
  if (!src) return ''
  if (src.startsWith('w:')) return `위키백과 「${src.slice(2)}」`
  try {
    return new URL(src).hostname.replace(/^www\./, '')
  } catch {
    return src
  }
}

/** '1993-08-12' → '1993.8.12', '1988-11' → '1988.11' */
export function fmtDate(d) {
  if (!d) return ''
  const [y, m, day] = d.split('-').map(Number)
  return [y, m, day].filter(Boolean).join('.')
}

export const yearOf = (d) => Number(d.slice(0, 4))

/** 임기 길이 (년·개월) */
export function termLength(p) {
  const s = new Date(p.start)
  const e = p.end ? new Date(p.end) : new Date(UPDATED)
  let months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth())
  if (e.getDate() < s.getDate()) months -= 1
  const y = Math.floor(months / 12)
  const m = months % 12
  return [y ? `${y}년` : '', m ? `${m}개월` : ''].filter(Boolean).join(' ') || '1개월 미만'
}

export const fmtNum = (n) => n.toLocaleString('ko-KR')
export const fmtPct = (v) =>
  v == null ? '–' : Number.isInteger(v) ? `${v}%` : `${v.toFixed(1)}%`

/** 사건 날짜가 속한 분기 n (지지율 분기와 매칭) */
export function quarterOfDate(quarters, date) {
  const ym = date.slice(0, 7)
  const q = quarters.find((q) => q.from <= ym && ym <= q.to)
  return q ? q.n : null
}

export function approvalStats(pid) {
  const a = APPROVAL[pid]
  if (!a) return null
  const vals = a.quarters.filter((q) => q.approve != null)
  if (!vals.length) return null
  const first = vals[0]
  const last = vals[vals.length - 1]
  const max = vals.reduce((m, q) => (q.approve > m.approve ? q : m), first)
  const min = vals.reduce((m, q) => (q.approve < m.approve ? q : m), first)
  return { first, last, max, min }
}

/** 총선 결과의 여당(위성정당 포함) 의석과 과반 여부 */
export function rulingStatus(g, parties = g.ruling) {
  const majority = Math.floor(g.total / 2) + 1
  const ruling = g.seats.filter((s) => parties.includes(s.party)).reduce((a, s) => a + s.seats, 0)
  return { majority, ruling, isMajority: ruling >= majority }
}

/** 날짜 기준 재임 대통령 */
export function presidentAt(date) {
  return PRESIDENTS.find((p) => p.start <= date && (!p.end || date <= p.end))
}

// 대통령별 여당(선거 결과표의 정당명 기준). 대통령 소속 정당의 계보만 반영하고,
// 공동정부·합당·탈당·보궐선거로 인한 의석 변화는 반영하지 않는다.
const RULING_PARTIES = {
  'roh-taewoo': ['민주정의당', '민주자유당'],
  'kim-youngsam': ['민주자유당', '신한국당'],
  'kim-daejung': ['새정치국민회의', '새천년민주당'],
  'roh-moohyun': ['새천년민주당', '열린우리당'],
  'lee-myungbak': ['한나라당'],
  'park-geunhye': ['새누리당'],
  'moon-jaein': ['더불어민주당', '더불어시민당'],
  'yoon-sukyeol': ['미래통합당', '미래한국당', '국민의힘', '국민의미래'],
  'lee-jaemyung': ['더불어민주당', '더불어민주연합'],
}

export const rulingPartiesOf = (pid) => RULING_PARTIES[pid] || []

/** 국회(총선 결과) × 대통령 임기로 나눈 구간 — 여대야소/여소야대 띠 */
export function assemblyPeriods(until = UPDATED) {
  const out = []
  GENERAL.forEach((g, i) => {
    const gFrom = g.date
    const gTo = GENERAL[i + 1]?.date || until
    // 이 구간에 걸친 대통령·권한대행 구간
    const cuts = new Set([gFrom, gTo])
    for (const p of PRESIDENTS) {
      if (p.start > gFrom && p.start < gTo) cuts.add(p.start)
      if (p.end && p.end > gFrom && p.end < gTo) cuts.add(p.end)
    }
    const pts = [...cuts].sort()
    for (let k = 0; k < pts.length - 1; k++) {
      const from = pts[k]
      const to = pts[k + 1]
      const mid = new Date((new Date(from).getTime() + new Date(to).getTime()) / 2).toISOString().slice(0, 10)
      const p = presidentAt(mid)
      const majority = Math.floor(g.total / 2) + 1
      if (!p) {
        out.push({ from, to, g, p: null, majority, ruling: null, isMajority: null })
        continue
      }
      const names = RULING_PARTIES[p.id] || []
      const ruling = g.seats.filter((s) => names.includes(s.party)).reduce((a, s) => a + s.seats, 0)
      out.push({ from, to, g, p, majority, ruling, isMajority: ruling >= majority })
    }
  })
  return out
}
