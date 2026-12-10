import { Link } from 'react-router-dom'

export default function Topo({ abrirBusca, alternarMenu }) {
  const mac = typeof navigator !== 'undefined' && /Mac/.test(navigator.platform)
  return (
    <header className="topo">
      <button className="topo-menu" onClick={alternarMenu} aria-label="Abrir menu">
        <span /><span /><span />
      </button>
      <Link to="/" className="marca">
        <span className="marca-red">CYBERPUNK RED</span>
        <span className="marca-seta">→</span>
        <span className="marca-5e">D&amp;D 5e</span>
      </Link>
      <button className="topo-busca" onClick={abrirBusca}>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="2" />
        </svg>
        <span className="topo-busca-txt">Buscar regra, programa, característica…</span>
        <kbd>{mac ? '⌘' : 'Ctrl'} K</kbd>
      </button>
    </header>
  )
}
