import { NavLink } from 'react-router-dom'
import { base, classes } from '../data/index.js'

export default function Lateral() {
  return (
    <nav className="lateral" aria-label="Seções">
      <div className="lateral-grupo">
        <div className="lateral-rotulo">// Base</div>
        <NavLink to="/" end className="lateral-link">Introdução</NavLink>
        {base.map((s) => (
          <NavLink key={s.id} to={'/' + s.id} className="lateral-link">{s.titulo}</NavLink>
        ))}
      </div>
      <div className="lateral-grupo">
        <div className="lateral-rotulo">// Ferramentas</div>
        <NavLink to="/ficha" className="lateral-link lateral-ficha">
          <i className="pino" />
          Criador de ficha
        </NavLink>
      </div>
      <div className="lateral-grupo">
        <div className="lateral-rotulo">// Classes</div>
        {classes.map((c) => (
          <NavLink key={c.id} to={'/' + c.id} className="lateral-link" style={{ '--cor': c.cor }}>
            <i className="pino" />
            {c.titulo}
            <span className="lateral-dado">{c.meta.dado}</span>
          </NavLink>
        ))}
      </div>
      <div className="lateral-rodape">Edição 1.0 · homebrew de @Tsumiki</div>
    </nav>
  )
}
