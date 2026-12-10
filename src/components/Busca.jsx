import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { indice, norm } from '../data/index.js'

function buscar(q) {
  const termos = norm(q).split(/\s+/).filter(Boolean)
  if (!termos.length) return []
  const res = []
  for (const b of indice) {
    let pontos = 0
    let ok = true
    for (const t of termos) {
      const noTitulo = b.nt.includes(t)
      const noTexto = b.nx.includes(t) || norm(b.st).includes(t)
      if (!noTitulo && !noTexto) { ok = false; break }
      pontos += noTitulo ? (b.nt.startsWith(t) ? 12 : 8) : 1
    }
    if (!ok) continue
    if (b.nt === norm(q)) pontos += 20
    if (b.n === 3) pontos += 0.5
    res.push({ ...b, pontos })
  }
  return res.sort((a, b) => b.pontos - a.pontos).slice(0, 40)
}

function trecho(b, q) {
  const termos = norm(q).split(/\s+/).filter(Boolean)
  const txt = b.x
  if (!txt) return null
  const nx = b.nx
  let pos = -1
  for (const t of termos) { pos = nx.indexOf(t); if (pos >= 0) break }
  const ini = Math.max(0, pos < 0 ? 0 : pos - 60)
  const fim = Math.min(txt.length, ini + 180)
  const pedaco = txt.slice(ini, fim)
  const npedaco = nx.slice(ini, fim)
  // marca as ocorrências (o texto normalizado tem o mesmo tamanho do original)
  const marcas = []
  for (const t of termos) {
    let i = npedaco.indexOf(t)
    while (i >= 0) { marcas.push([i, i + t.length]); i = npedaco.indexOf(t, i + t.length) }
  }
  marcas.sort((a, b) => a[0] - b[0])
  const partes = []
  let c = 0
  marcas.forEach(([a, z], k) => {
    if (a < c) return
    partes.push(pedaco.slice(c, a), <mark key={k}>{pedaco.slice(a, z)}</mark>)
    c = z
  })
  partes.push(pedaco.slice(c))
  return <>{ini > 0 && '…'}{partes}{fim < txt.length && '…'}</>
}

export default function Busca({ fechar }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const ir = useNavigate()
  const input = useRef(null)
  const lista = useRef(null)
  const res = useMemo(() => buscar(q), [q])

  useEffect(() => { input.current?.focus() }, [])
  useEffect(() => setSel(0), [q])
  useEffect(() => {
    lista.current?.querySelector('[data-sel="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [sel])

  const abrir = (b) => {
    ir('/' + (b.s === 'introducao' ? '' : b.s) + (b.a ? '?ir=' + b.a : ''))
    fechar()
  }
  const tecla = (e) => {
    if (e.key === 'Escape') fechar()
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, res.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)) }
    else if (e.key === 'Enter' && res[sel]) abrir(res[sel])
  }

  return (
    <div className="busca-fundo" onMouseDown={fechar}>
      <div className="busca" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-label="Buscar">
        <div className="busca-campo">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="2" />
          </svg>
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={tecla}
            placeholder="Ex.: surto de ação, black ice, humanidade, d10…" spellCheck="false" />
          <kbd onClick={fechar}>Esc</kbd>
        </div>
        <div className="busca-lista" ref={lista}>
          {!q && (
            <div className="busca-vazio">
              Busca em tudo: raças, regras, características, programas, invenções e tabelas.
              <div className="busca-dicas">
                {['Humanidade', 'Surto de Ação', 'Black ICE', 'Pane', 'Kit de Trauma', 'Sintético'].map((d) => (
                  <button key={d} onClick={() => setQ(d)}>{d}</button>
                ))}
              </div>
            </div>
          )}
          {q && !res.length && <div className="busca-vazio">Nada encontrado para “{q}”.</div>}
          {res.map((b, i) => (
            <button key={b.s + (b.a || '') + i} className="busca-item" data-sel={i === sel}
              onMouseEnter={() => setSel(i)} onClick={() => abrir(b)} style={{ '--cor': b.cor }}>
              <span className="busca-onde"><i className="pino" />{b.st}{b.a && b.t !== b.st ? ' / ' + b.t : ''}</span>
              <span className="busca-trecho">{trecho(b, q)}</span>
            </button>
          ))}
        </div>
        <div className="busca-pe">
          <span><kbd>↑</kbd><kbd>↓</kbd> navegar</span>
          <span><kbd>Enter</kbd> abrir</span>
          <span>{q ? res.length + (res.length === 40 ? '+' : '') + ' resultados' : ''}</span>
        </div>
      </div>
    </div>
  )
}
