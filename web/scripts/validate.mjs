// 데이터 무결성 검사 — `npm run validate` (빌드 전에 자동 실행)
// 숫자를 손으로 옮겨 적는 사이트라서, 합계·날짜·출처가 어긋나면 빌드를 막는다.
import { readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'

const load = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8'))
const presidents = load('presidents.json')
const approval = load('approval.json')
const elections = load('elections.json')
const portraits = load('portraits.json')

const errors = []
const fail = (msg) => errors.push(msg)
const isDate = (d) => /^\d{4}-\d{2}(-\d{2})?$/.test(d)

// 1) 대통령·사건
const ids = new Set()
for (const p of presidents.presidents) {
  if (ids.has(p.id)) fail(`중복 id: ${p.id}`)
  ids.add(p.id)
  if (!isDate(p.start)) fail(`${p.name}: 시작일 형식`)
  if (p.end && !isDate(p.end)) fail(`${p.name}: 종료일 형식`)
  if (!p.end && p.endType !== '재임 중') fail(`${p.name}: 종료일 없는데 재임 중이 아님`)
  if (!elections.presidential.some((e) => e.n === p.election)) fail(`${p.name}: 대선 ${p.election}대 데이터 없음`)
  const prevDates = []
  for (const e of p.events) {
    const tag = `${p.name} · ${e.title}`
    if (!isDate(e.date)) fail(`${tag}: 날짜 형식 ${e.date}`)
    if (!presidents.categories.includes(e.cat)) fail(`${tag}: 분류 '${e.cat}' 없음`)
    if (!e.src) fail(`${tag}: 출처 없음`)
    if (!e.desc || e.desc.length < 10) fail(`${tag}: 설명 없음`)
    const after = e.title.startsWith('(퇴임 후)')
    if (!after && (e.date.slice(0, 7) < p.start.slice(0, 7) || (p.end && e.date.slice(0, 7) > p.end.slice(0, 7))))
      fail(`${tag}: 임기(${p.start}~${p.end}) 밖의 날짜 ${e.date}`)
    prevDates.push(e.date)
  }
  const sorted = [...prevDates].sort()
  if (sorted.join() !== prevDates.join()) fail(`${p.name}: 사건이 날짜순이 아님`)
  // 평가 형용사 금지어 (사실만 싣는다는 원칙)
  const banned = ['성공한', '실패한', '훌륭', '최악', '무능', '업적', '치적', '독재자', '참담']
  for (const e of p.events)
    for (const w of banned) if ((e.title + e.desc).includes(w)) fail(`${p.name} · ${e.title}: 평가 표현 '${w}'`)
}

// 2) 지지율
for (const [pid, a] of Object.entries(approval.presidents)) {
  if (!ids.has(pid)) fail(`지지율: 없는 대통령 ${pid}`)
  a.quarters.forEach((q, i) => {
    if (q.n !== i + 1) fail(`지지율 ${pid}: 분기 번호 ${q.n}`)
    if (q.approve != null && (q.approve < 0 || q.approve > 100)) fail(`지지율 ${pid} ${q.label}: 범위`)
    if (q.approve != null && q.disapprove != null && q.approve + q.disapprove > 100)
      fail(`지지율 ${pid} ${q.label}: 긍정+부정 > 100`)
    if (q.from > q.to) fail(`지지율 ${pid} ${q.label}: 기간`)
  })
}

// 3) 총선 의석 합계
for (const g of elections.general) {
  const sum = g.seats.reduce((a, s) => a + s.seats, 0)
  if (sum !== g.total) fail(`제${g.n}대 총선: 의석 합 ${sum} ≠ ${g.total}`)
  for (const s of g.seats) if (s.district + s.pr !== s.seats) fail(`제${g.n}대 ${s.party}: 지역구+비례 ≠ 합계`)
  for (const r of g.ruling) if (!g.seats.some((s) => s.party === r)) fail(`제${g.n}대: 여당 '${r}' 없음`)
}

// 4) 대선 득표율
for (const e of elections.presidential) {
  const sum = e.candidates.reduce((a, c) => a + c.pct, 0)
  if (sum > 100.01) fail(`제${e.n}대 대선: 득표율 합 ${sum}`)
  const sorted = [...e.candidates].sort((a, b) => b.votes - a.votes)
  if (sorted[0] !== e.candidates[0]) fail(`제${e.n}대 대선: 첫 후보가 1위가 아님`)
}

// 5) 대통령 사진 — 모든 대통령에 파일·저작자·라이선스·원본 링크
for (const p of presidents.presidents) {
  const x = portraits.portraits.find((x) => x.id === p.id)
  if (!x) {
    fail(`${p.name}: 사진 정보 없음`)
    continue
  }
  for (const k of ['file', 'author', 'license', 'licenseUrl', 'source']) if (!x[k]) fail(`${p.name} 사진: ${k} 없음`)
  const fileUrl = new URL(`../public/${x.file}`, import.meta.url)
  if (!existsSync(fileUrl)) {
    fail(`${p.name} 사진 파일 없음: public/${x.file}`)
    continue
  }
  // 변경금지 조건 사진은 원본과 바이트 단위로 같아야 한다
  if (x.unmodified) {
    const sha = createHash('sha256').update(readFileSync(fileUrl)).digest('hex')
    if (sha !== x.sha256) fail(`${p.name} 사진: 변경금지 원본과 다름 (sha256 불일치)`)
  }
}

if (errors.length) {
  console.error(`데이터 검사 실패 (${errors.length}건)\n- ` + errors.join('\n- '))
  process.exit(1)
}
const nEvents = presidents.presidents.reduce((a, p) => a + p.events.length, 0)
console.log(`데이터 검사 통과: 대통령 ${ids.size}명, 사건 ${nEvents}건, 총선 ${elections.general.length}회, 대선 ${elections.presidential.length}회`)
