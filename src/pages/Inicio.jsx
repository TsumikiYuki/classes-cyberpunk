import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { capa, intro, classes, base } from '../data/index.js'

export default function Inicio({ abrirBusca }) {
  useEffect(() => {
    document.title = 'Cyberpunk RED → D&D 5e · Manual de Classes'
    window.scrollTo(0, 0)
  }, [])
  return (
    <div className="inicio">
      <section className="hero">
        <img src={capa} alt="Capa: Cyberpunk RED para D&D 5e" />
      </section>

      <section className="intro">
        <div className="intro-texto">
          <div className="sobretitulo">// Introdução</div>
          <div className="texto" dangerouslySetInnerHTML={{ __html: intro.html }} />
        </div>
        <div className="atalhos">
          {base.map((s) => (
            <Link key={s.id} to={'/' + s.id} className="atalho">
              <small>{s.id === 'racas' ? '9 opções' : s.toc.map((t) => t.titulo).join(' · ')}</small>
              <strong>{s.titulo}</strong>
              <span className="seta">→</span>
            </Link>
          ))}
          <Link to="/ficha" className="atalho atalho-ficha">
            <small>Calcula PV, CA, perícias e ataques</small>
            <strong>Criador de ficha</strong>
            <span className="seta">→</span>
          </Link>
          <button className="atalho atalho-busca" onClick={abrirBusca}>
            <small>Ctrl K ou /</small>
            <strong>Buscar no manual</strong>
            <span className="seta">⌕</span>
          </button>
        </div>
      </section>

      <section>
        <div className="secao-cab">
          <div className="sobretitulo">// As 10 classes</div>
          <span className="contagem">10 papéis · níveis 1 a 20</span>
        </div>
        <div className="grade">
          {classes.map((c, i) => (
            <Link key={c.id} to={'/' + c.id} className="tile" style={{ '--cor': c.cor }}>
              <div className="tile-img"><img src={c.banner} alt="" loading="lazy" /></div>
              <div className="tile-corpo">
                <div className="tile-num">{String(i + 1).padStart(2, '0')}</div>
                <h2>{c.titulo}</h2>
                <p>{c.lede[1] || c.lede[0]}</p>
                <dl>
                  <div><dt>Dado</dt><dd>{c.meta.dado}</dd></div>
                  <div><dt>Atributo</dt><dd>{c.meta.atributo}</dd></div>
                </dl>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
