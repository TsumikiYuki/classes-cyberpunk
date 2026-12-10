import { useEffect, useMemo, useRef } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { porId, classes } from '../data/index.js'
import Sumario from '../components/Sumario.jsx'

function Ficha({ s }) {
  const m = s.meta
  return (
    <dl className="ficha">
      {m.dado && <div><dt>Dado de vida</dt><dd>{m.dado}</dd></div>}
      {m.atributo && <div><dt>Atributo principal</dt><dd>{m.atributo}</dd></div>}
      {m.resistencias && <div><dt>Resistências</dt><dd>{m.resistencias}</dd></div>}
    </dl>
  )
}

export default function Secao() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const s = porId[id]
  const corpo = useRef(null)
  const alvo = params.get('ir')

  // Corpo sem os parágrafos de abertura (eles já aparecem no cabeçalho da classe).
  const html = useMemo(() => {
    if (!s) return ''
    if (!s.classe) return s.html
    const d = document.createElement('div')
    d.innerHTML = s.html
    while (d.firstElementChild && d.firstElementChild.tagName === 'P') d.firstElementChild.remove()
    return d.innerHTML
  }, [s])

  useEffect(() => {
    if (!s) return
    document.title = s.titulo + ' · Cyberpunk RED → D&D 5e'
    if (!alvo) { window.scrollTo(0, 0); return }
    const el = document.getElementById(alvo)
    if (el) {
      el.scrollIntoView({ block: 'start' })
      el.classList.remove('piscar'); void el.offsetWidth; el.classList.add('piscar')
    }
  }, [s, alvo])

  if (!s) {
    return (
      <div className="vazio">
        <h1>404 // sinal perdido</h1>
        <p>Essa página não existe. <Link to="/">Voltar ao início</Link>.</p>
      </div>
    )
  }

  const i = classes.findIndex((c) => c.id === s.id)
  const ant = i > 0 ? classes[i - 1] : null
  const prox = i >= 0 && i < classes.length - 1 ? classes[i + 1] : null

  return (
    <div className="pagina" style={{ '--cor': s.cor }}>
      <article className="conteudo">
        {s.classe ? (
          <header className="classe-topo">
            <div className="classe-cab">
              <div className="sobretitulo">// Classe {String(i + 1).padStart(2, '0')} de 10</div>
              <h1>{s.titulo}</h1>
              {s.lede.map((p, k) => <p key={k} className={k === 0 ? 'lede cena' : 'lede'}>{p}</p>)}
              <Ficha s={s} />
            </div>
            {s.card && (
              <figure className="card">
                <img src={s.card} alt={'Ficha do ' + s.titulo} loading="lazy" />
              </figure>
            )}
          </header>
        ) : (
          <header className="base-topo">
            <div className="sobretitulo">// Base</div>
            <h1>{s.titulo}</h1>
          </header>
        )}
        <div ref={corpo} className="texto" dangerouslySetInnerHTML={{ __html: html }} />
        {s.classe && (
          <nav className="vizinhos">
            {ant ? <Link to={'/' + ant.id} style={{ '--cor': ant.cor }}><small>← Anterior</small>{ant.titulo}</Link> : <span />}
            {prox ? <Link to={'/' + prox.id} className="dir" style={{ '--cor': prox.cor }}><small>Próxima →</small>{prox.titulo}</Link> : <span />}
          </nav>
        )}
      </article>
      <Sumario itens={s.toc} />
    </div>
  )
}
