import { useEffect, useState } from 'react'

// "Nesta página": lista os h3/h4 e marca o que está na tela.
export default function Sumario({ itens }) {
  const [ativo, setAtivo] = useState(null)
  useEffect(() => {
    const els = itens.map((i) => document.getElementById(i.id)).filter(Boolean)
    const obs = new IntersectionObserver(
      (ents) => {
        const vis = ents.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setAtivo(vis[0].target.id)
      },
      { rootMargin: '-80px 0px -70% 0px' },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [itens])

  if (!itens.length) return null
  const pular = (e, id) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setAtivo(id)
  }
  return (
    <aside className="sumario">
      <div className="lateral-rotulo">// Nesta página</div>
      <ul>
        {itens.map((i) => (
          <li key={i.id} className={(i.nivel === 4 ? 'sub ' : '') + (ativo === i.id ? 'ativo' : '')}>
            <a href={'#' + i.id} onClick={(e) => pular(e, i.id)}>{i.titulo}</a>
          </li>
        ))}
      </ul>
    </aside>
  )
}
