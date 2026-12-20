import { useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Topo from './components/Topo.jsx'
import Lateral from './components/Lateral.jsx'
import Busca from './components/Busca.jsx'
import Inicio from './pages/Inicio.jsx'
import Secao from './pages/Secao.jsx'
import Ficha from './pages/Ficha.jsx'

export default function App() {
  const [busca, setBusca] = useState(false)
  const [menu, setMenu] = useState(false)
  const loc = useLocation()

  useEffect(() => setMenu(false), [loc.pathname])

  useEffect(() => {
    const tecla = (e) => {
      const digitando = /INPUT|TEXTAREA/.test(document.activeElement?.tagName)
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !digitando)) {
        e.preventDefault()
        setBusca(true)
      }
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [])

  return (
    <div className={'app' + (menu ? ' menu-aberto' : '')}>
      <Topo abrirBusca={() => setBusca(true)} alternarMenu={() => setMenu((m) => !m)} />
      <Lateral />
      <div className="veu" onClick={() => setMenu(false)} />
      <main className="principal">
        <Routes>
          <Route path="/" element={<Inicio abrirBusca={() => setBusca(true)} />} />
          <Route path="/ficha" element={<Ficha />} />
          <Route path="/:id" element={<Secao />} />
        </Routes>
      </main>
      {busca && <Busca fechar={() => setBusca(false)} />}
    </div>
  )
}
