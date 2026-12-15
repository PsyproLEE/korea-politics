import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { UPDATED, fmtDate } from './lib/data.js'

const MENU = [
  { to: '/', label: '연표', end: true },
  { to: '/approval', label: '지지율' },
  { to: '/assembly', label: '국회 구도' },
  { to: '/elections', label: '대선' },
  { to: '/events', label: '사건' },
  { to: '/glossary', label: '용어' },
  { to: '/about', label: '출처·원칙' },
]

export default function App() {
  const { pathname } = useLocation()
  const [theme, setTheme] = useState(() => {
    let saved = null
    try {
      saved = localStorage.getItem('theme')
    } catch {
      /* 저장소를 막아 둔 브라우저 */
    }
    return saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  })
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('theme', theme)
    } catch {
      /* 무시 */
    }
  }, [theme])

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/" className="brand">
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" />
            한국 정치 기록실
            <small>1988–2026</small>
          </NavLink>
          <nav className="mainnav">
            {MENU.map((m) => (
              <NavLink key={m.to} to={m.to} end={m.end}>
                {m.label}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            title={theme === 'dark' ? '라이트 모드로' : '다크 모드로'}
            aria-label="테마 전환"
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </div>
      </header>
      <main className="shell">
        <Outlet />
        <footer className="footer">
          선거: 중앙선거관리위원회 · 지지율: 한국갤럽 · 사건: 항목별 출처 링크 — 자세한 기준은 <NavLink to="/about">출처·원칙</NavLink>
          <br />
          평가 없이 사실과 숫자만 정리합니다. 마지막 업데이트 {fmtDate(UPDATED)}
        </footer>
      </main>
    </>
  )
}
