import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { porId, norm } from '../data/index.js'
import { sinal } from '../data/ficha.js'

// Cyberdeck do Netrunner: RAM, PV do deck, Calor Neural e os Programas que ele conhece.
// A lista de Programas é lida direto do manual (seção Lista de Programas do Netrunner).

const novoId = () => Math.random().toString(36).slice(2, 9)

let cache = null
export function listaProgramas() {
  if (cache) return cache
  const d = document.createElement('div')
  d.innerHTML = porId.netrunner.html
  const out = []
  let grupo = ''
  for (const el of d.querySelectorAll('h1, h2, h3, h4, h5, table')) {
    if (el.tagName !== 'TABLE') { grupo = el.textContent.replace(/\s+/g, ' ').trim(); continue }
    const cab = [...el.querySelectorAll('thead th')].map((th) => norm(th.textContent.trim()))
    if (cab[0] !== 'programa') continue
    const iRam = cab.indexOf('ram'), iEf = cab.indexOf('efeito'), iNv = cab.indexOf('nivel'), iTipo = cab.indexOf('tipo')
    for (const tr of el.querySelectorAll('tbody tr')) {
      const c = [...tr.querySelectorAll('td')].map((td) => td.textContent.replace(/\s+/g, ' ').trim())
      const bruto = c[0]
      const marca = bruto.match(/\((\d+)\+\)/)
      const nome = bruto.replace(/\s*\(\d+\+\)\s*/, '').trim()
      const tipoTxt = iTipo >= 0 ? c[iTipo] : grupo.replace(/^Programas (de |Sem )?/i, (m) => (/sem/i.test(m) ? 'Sem ' : ''))
      out.push({
        id: norm(nome).replace(/[^a-z0-9]+/g, '-'),
        nome,
        ram: Number(c[iRam]) || 0,
        efeito: c[iEf],
        min: iNv >= 0 ? parseInt(c[iNv]) || 1 : marca ? Number(marca[1]) : 1,
        grupo,
        tipos: tipoTxt.split(/,\s*/).filter(Boolean),
      })
    }
  }
  return (cache = out)
}

const CALOR = [
  [1, 'Nada', 'Só um zumbido no ouvido.'],
  [4, 'Enxaqueca', 'Desvantagem em testes de Int e Sab (menos Hacking).'],
  [7, 'Nariz Sangrando', 'Cada Programa te causa 2d6 psíquico.'],
  [10, 'Tela Azul', 'Começo do turno: resist. Con CD 13 ou perde o turno.'],
  [13, 'Fritura', 'Resist. Con CD 15 ou desmaia 1d4 h, deck queima e perde 1d6 Humanidade. Passou: Calor volta pra 10.'],
]
const faixaCalor = (c) => [...CALOR].reverse().find(([min]) => c >= min)

export default function Deck({ f, set, calc, exportar }) {
  const dk = { ram: null, pv: null, calor: 0, programas: [], meus: [], notas: '', ...(f.deck || {}) }
  const mudar = (x) => set({ deck: { ...dk, ...x } })
  const todos = useMemo(listaProgramas, [])
  const [aberto, setAberto] = useState(false)
  const [filtro, setFiltro] = useState('')
  const [aba, setAba] = useState('')
  const [aviso, setAviso] = useState('')

  const nivel = calc.nivel
  const int = calc.mods.int
  const ramMax = Math.max(1, nivel + int)
  const ram = dk.ram == null ? ramMax : Math.min(dk.ram, ramMax)
  const pvMax = 10 + 2 * nivel
  const pv = dk.pv == null ? pvMax : Math.min(dk.pv, pvMax)
  const linha = (n) => calc.extras.find((e) => norm(e.nome).includes(n))?.valor
  const acoes = linha('acoes') || '—'
  const conhecidosMax = Number(linha('programas')) || 0
  const cd = 8 + calc.prof + int
  const ataque = calc.prof + int
  const faixa = faixaCalor(dk.calor)

  const meus = todos.filter((p) => dk.programas.includes(p.id))
  const qtd = dk.programas.length + dk.meus.length

  const rodar = (p) => {
    if (p.ram === 0) return setAviso(`${p.nome} rodou de graça.`)
    if (ram >= p.ram) { mudar({ ram: ram - p.ram }); return setAviso(`${p.nome}: −${p.ram} RAM.`) }
    mudar({ calor: dk.calor + p.ram })
    setAviso(`Sem RAM: Overclock! ${p.nome} rodou e deu +${p.ram} de Calor.`)
  }
  const overclock0 = (p) => { mudar({ calor: dk.calor + 1 }); setAviso(`Overclock em ${p.nome}: +1 de Calor.`) }
  const descanso = (longo) => {
    if (longo) mudar({ ram: null, calor: 0, pv: null })
    else mudar({ ram: Math.min(ramMax, ram + Math.floor(ramMax / 2)), calor: Math.max(0, dk.calor - (1 + Math.floor(Math.random() * 4))) })
    setAviso(longo ? 'Descanso longo: RAM cheia, Calor zerado, deck consertado.' : 'Descanso curto: metade da RAM de volta e o Calor caiu 1d4.')
  }
  const aprender = (id) => mudar({ programas: dk.programas.includes(id) ? dk.programas.filter((x) => x !== id) : [...dk.programas, id] })
  const mudarMeu = (id, k, v) => mudar({ meus: dk.meus.map((x) => (x.id === id ? { ...x, [k]: v } : x)) })

  const grupos = [...new Set(todos.map((p) => p.grupo))]
  const lista = todos.filter((p) => (!aba || p.grupo === aba) && (!filtro || norm(p.nome + ' ' + p.efeito + ' ' + p.grupo).includes(norm(filtro))))

  return (
    <section className="dk">
      <div className="fh-sec">Cyberdeck <small className="ex-conta">netrunner</small></div>

      <div className="dk-painel">
        <div className="dk-medidor">
          <small>RAM</small>
          <div className="dk-ram">
            {!exportar && <button type="button" onClick={() => mudar({ ram: Math.max(0, ram - 1) })} aria-label="Gastar 1 RAM">−</button>}
            <b>{ram}<i>/{ramMax}</i></b>
            {!exportar && <button type="button" onClick={() => mudar({ ram: Math.min(ramMax, ram + 1) })} aria-label="Recuperar 1 RAM">+</button>}
          </div>
          <span className="dk-barra"><i style={{ width: `${(ram / ramMax) * 100}%` }} /></span>
        </div>
        <div className="dk-medidor">
          <small>PV do deck</small>
          <div className="dk-ram">
            {!exportar && <button type="button" onClick={() => mudar({ pv: Math.max(0, pv - 1) })} aria-label="Deck perde 1 PV">−</button>}
            <b>{pv}<i>/{pvMax}</i></b>
            {!exportar && <button type="button" onClick={() => mudar({ pv: Math.min(pvMax, pv + 1) })} aria-label="Deck recupera 1 PV">+</button>}
          </div>
          <span className="dk-barra pv"><i style={{ width: `${(pv / pvMax) * 100}%` }} /></span>
        </div>
        <div className={'dk-medidor calor n' + (faixa ? CALOR.indexOf(faixa) : -1)}>
          <small>Calor neural</small>
          <div className="dk-ram">
            {!exportar && <button type="button" onClick={() => mudar({ calor: Math.max(0, dk.calor - 1) })} aria-label="Baixar Calor">−</button>}
            <b>{dk.calor}</b>
            {!exportar && <button type="button" onClick={() => mudar({ calor: dk.calor + 1 })} aria-label="Subir Calor">+</button>}
          </div>
          <span className="dk-faixa" title={faixa?.[2]}>{faixa ? faixa[1] : 'Frio'}</span>
        </div>
        <div className="dk-nums">
          <span>CD <b>{cd}</b></span>
          <span>Ataque <b>{sinal(ataque)}</b></span>
          <span>Ações de Rede <b>{acoes}</b></span>
        </div>
      </div>

      {faixa && faixa[0] >= 4 && <p className="dk-alerta">{faixa[1]}: {faixa[2]}</p>}

      {!exportar && (
        <div className="dk-botoes">
          <button type="button" onClick={() => descanso(false)}>Descanso curto</button>
          <button type="button" onClick={() => descanso(true)}>Descanso longo</button>
          {aviso && <span className="dk-aviso">{aviso}</span>}
        </div>
      )}

      <div className="dk-sub">
        Programas conhecidos <small className={'ex-conta' + (conhecidosMax && qtd > conhecidosMax ? ' demais' : '')}>{qtd}/{conhecidosMax || '—'}</small>
        {!exportar && <button type="button" className="ex-tag mais" onClick={() => setAberto((a) => !a)}>{aberto ? 'fechar lista' : '+ adicionar programa'}</button>}
      </div>

      {!exportar && aberto && (
        <div className="dk-loja">
          <div className="dk-abas">
            <button type="button" className={!aba ? 'on' : ''} onClick={() => setAba('')}>Todos</button>
            {grupos.map((g) => <button key={g} type="button" className={aba === g ? 'on' : ''} onClick={() => setAba(g)}>{g.replace(/^Programas (de )?/, '')}</button>)}
          </div>
          <input className="ex-in" placeholder="Buscar pelo nome ou efeito…" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
          <div className="dk-loja-lista">
            {lista.map((p) => {
              const tem = dk.programas.includes(p.id)
              const cedo = p.min > nivel
              return (
                <button key={p.id} type="button" className={'dk-opcao' + (tem ? ' on' : '')} disabled={cedo && !tem} onClick={() => aprender(p.id)} title={p.efeito}>
                  <span><b>{p.nome}</b> <i>{p.grupo.replace(/^Programas (de )?/, '')} · {p.ram} RAM</i></span>
                  <em>{tem ? '✓ na ficha' : cedo ? `nível ${p.min}` : '+ adicionar'}</em>
                  <small>{p.efeito}</small>
                </button>
              )
            })}
          </div>
          <p className="ex-nota">Programas com nível mínimo (5+, 9+, 13+, 17+) liberam quando você chega lá. Ao subir de nível, pode trocar um. <Link to="/netrunner">Ler no manual</Link></p>
        </div>
      )}

      <div className="dk-progs">
        {!meus.length && !dk.meus.length && <p className="ex-vazio">Nenhum programa ainda.</p>}
        {meus.map((p) => (
          <div key={p.id} className="dk-prog">
            <div className="dk-prog-cab">
              <b>{p.nome}</b>
              <span className="dk-tipos">{p.tipos.map((t) => <i key={t}>{t}</i>)}</span>
              <em>{p.ram} RAM</em>
            </div>
            <p>{p.efeito}</p>
            {!exportar && (
              <div className="dk-prog-acoes">
                <button type="button" onClick={() => rodar(p)}>Rodar</button>
                {p.ram === 0 && <button type="button" onClick={() => overclock0(p)}>Overclock</button>}
              </div>
            )}
          </div>
        ))}
        {dk.meus.map((p) => (
          <div key={p.id} className="dk-prog meu">
            {exportar ? (
              <>
                <div className="dk-prog-cab"><b>{p.nome || 'Hack sem nome'}</b><span className="dk-tipos"><i>meu</i></span><em>{p.ram || 0} RAM</em></div>
                {p.efeito && <p>{p.efeito}</p>}
              </>
            ) : (
              <>
                <div className="dk-prog-cab">
                  <input className="ex-in" placeholder="Nome do hack" value={p.nome} onChange={(e) => mudarMeu(p.id, 'nome', e.target.value)} />
                  <input className="ex-in dk-ram-in" type="number" min="0" placeholder="RAM" value={p.ram ?? ''} onChange={(e) => mudarMeu(p.id, 'ram', e.target.value === '' ? '' : Number(e.target.value))} />
                  <button type="button" className="ex-x" onClick={() => mudar({ meus: dk.meus.filter((x) => x.id !== p.id) })} aria-label="Remover">×</button>
                </div>
                <textarea className="ex-in" rows={2} placeholder="O que ele faz" value={p.efeito} onChange={(e) => mudarMeu(p.id, 'efeito', e.target.value)} />
                <div className="dk-prog-acoes">
                  <button type="button" onClick={() => rodar({ nome: p.nome || 'Hack', ram: Number(p.ram) || 0 })}>Rodar</button>
                </div>
              </>
            )}
          </div>
        ))}
        {!exportar && <button type="button" className="ex-add" onClick={() => mudar({ meus: [...dk.meus, { id: novoId(), nome: '', ram: 1, efeito: '' }] })}>+ hack próprio (combinado com a mestra)</button>}
      </div>

      {(!exportar || dk.notas) && (
        <>
          <div className="dk-sub">Anotações de run</div>
          {exportar ? <p className="dk-notas-ler">{dk.notas}</p> : (
            <textarea
              className="ex-in dk-notas" rows={4} value={dk.notas} onChange={(e) => mudar({ notas: e.target.value })}
              placeholder="Senhas, arquiteturas invadidas, portas dos fundos, ICE que encontrou, arquivos roubados…"
            />
          )}
        </>
      )}
    </section>
  )
}
