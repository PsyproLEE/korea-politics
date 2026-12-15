import { APPROVAL_META, UPDATED, fmtDate, PORTRAIT_LIST, presidentById } from '../lib/data.js'

export default function About() {
  return (
    <>
      <div className="page-head">
        <div className="eyebrow">이 사이트는</div>
        <h1>출처와 원칙</h1>
        <p>정치에 큰 관심이 없어도 흐름을 이해할 수 있도록, 평가 없이 사실과 숫자만 정리하는 것을 목표로 합니다.</p>
      </div>
      <div className="card pad prose">
        <h3>정리 원칙</h3>
        <ul>
          <li>
            <b>사실만 적습니다.</b> "성공한", "실패한" 같은 평가 표현을 쓰지 않습니다. 논쟁이 있는 사안은 표결 결과, 판결
            주문, 발표 내용처럼 기록으로 남은 사실만 적습니다. (데이터 검사 스크립트가 평가성 단어를 자동으로 막습니다.)
          </li>
          <li>
            <b>모든 사건에 출처를 답니다.</b> 각 항목 아래 링크로 원문을 확인할 수 있습니다.
          </li>
          <li>
            <b>숫자는 공식 집계를 씁니다.</b> 선거는 중앙선거관리위원회, 지지율은 한국갤럽 발표치를 기준으로 합니다.
          </li>
          <li>
            <b>재임 중인 정부</b>는 확정된 사실만 싣고, 지지율은 끝난 분기까지만 그래프에 넣습니다.
          </li>
          <li>
            <b>판결</b>은 확정 여부를 함께 적습니다(1심·항소심은 "확정 아님").
          </li>
          <li>
            <b>정당 색</b>은 구분을 위한 것입니다. 국민의힘 계열과 더불어민주당 계열은 당명이 바뀌어도 같은 색 계열로
            칠했고, 그래프에는 항상 정당 이름과 숫자를 함께 표시합니다.
          </li>
        </ul>

        <h3>데이터 출처</h3>
        <ul>
          <li>
            <b>선거 결과</b> — 중앙선거관리위원회 공표 결과 (
            <a href="https://info.nec.go.kr" target="_blank" rel="noreferrer">
              선거통계시스템
            </a>
            ). 각 선거의 한국어 위키백과 결과표와 교차 확인했습니다.
          </li>
          <li>
            <b>대통령 지지율</b> — {APPROVAL_META.source} (
            <a href={APPROVAL_META.sourceUrl} target="_blank" rel="noreferrer">
              한국갤럽 갤럽리포트
            </a>
            ). 주간 발표치는 한국어·영어 위키백과의 정리표(
            {APPROVAL_META.compiledFrom.map((u, i) => (
              <span key={u}>
                {i > 0 && ', '}
                <a href={u} target="_blank" rel="noreferrer">
                  {i + 1}
                </a>
              </span>
            ))}
            )와 언론 보도로 교차 확인했습니다.
          </li>
          <li>
            <b>정책·사건</b> — 각 항목에 단 위키백과 문서와 언론 보도. 날짜와 수치(표결 수 등)는 원문 기준입니다.
          </li>
        </ul>

        <h3>지지율 계산 방식</h3>
        <ul>
          <li>{APPROVAL_META.method.median}.</li>
          <li>{APPROVAL_META.method['weekly-avg']}.</li>
          <li>
            분기는 한국갤럽의 대통령별 구분을 따릅니다. 2월에 취임한 노태우~이명박 대통령은 3~5월이 1분기이고, 2012년
            이후는 달력 분기(1~3월, 4~6월…)를 씁니다. 6월 4일 취임한 이재명 대통령은 7~9월을 1분기로 계산했고, 이렇게 계산한
            2026년 7~9월 값(45.6%)이 한국갤럽 발표치(46%)와 일치합니다.
          </li>
          <li>노태우 정부 일부 분기는 조사가 없어 빈칸으로 둡니다.</li>
          <li>이명박 대통령의 마지막 분기는 한국갤럽 역대 비교 발표치(24%)를 썼습니다(위키백과 정리표는 23%).</li>
        </ul>

        <h3>대통령 사진</h3>
        <p>
          모든 대통령에게 같은 형식의 공식 사진을 씁니다. 위키미디어 공용에 자유 이용 라이선스로 올라온 파일을 내려받아
          4:5 비율로 자르고 크기를 줄였습니다. CC BY-SA 사진의 수정본은 원본과 같은 라이선스를 따릅니다.
        </p>
        <div className="table-wrap">
          <table className="stat" style={{ fontSize: 13 }}>
            <thead>
              <tr>
                <th className="left">대통령</th>
                <th className="left">저작자</th>
                <th className="left">라이선스</th>
                <th className="left">원본</th>
              </tr>
            </thead>
            <tbody>
              {PORTRAIT_LIST.map((x) => (
                <tr key={x.id}>
                  <td className="left">
                    {presidentById(x.id)?.name}
                    {x.note && <div className="muted" style={{ whiteSpace: 'normal', maxWidth: 260 }}>{x.note}</div>}
                  </td>
                  <td className="left">{x.author}</td>
                  <td className="left">
                    <a href={x.licenseUrl} target="_blank" rel="noreferrer">
                      {x.license}
                    </a>
                  </td>
                  <td className="left">
                    <a href={x.source} target="_blank" rel="noreferrer">
                      위키미디어 공용 ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3>업데이트</h3>
        <p>
          마지막 업데이트: <b>{fmtDate(UPDATED)}</b>. 데이터는 <code>web/src/data/*.json</code>에 있고, 빌드할 때마다
          검사 스크립트(<code>npm run validate</code>)가 의석 합계·날짜·출처·평가 표현을 확인합니다. 틀린 곳을 발견하면
          저장소 이슈로 알려 주세요.
        </p>
      </div>
    </>
  )
}
