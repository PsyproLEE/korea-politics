import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import Home from './pages/Home.jsx'
import President from './pages/President.jsx'
import Approval from './pages/Approval.jsx'
import Assembly from './pages/Assembly.jsx'
import Elections from './pages/Elections.jsx'
import Events from './pages/Events.jsx'
import Glossary from './pages/Glossary.jsx'
import About from './pages/About.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route element={<App />}>
          <Route index element={<Home />} />
          <Route path="president/:id" element={<President />} />
          <Route path="approval" element={<Approval />} />
          <Route path="assembly" element={<Assembly />} />
          <Route path="elections" element={<Elections />} />
          <Route path="events" element={<Events />} />
          <Route path="glossary" element={<Glossary />} />
          <Route path="about" element={<About />} />
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>,
)
