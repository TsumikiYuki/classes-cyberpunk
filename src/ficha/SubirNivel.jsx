import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ATRIBUTOS, sinal } from '../data/ficha.js'
import { ganhosDoNivel } from './calculo.js'

// Subir de nível: o site faz as contas sozinho e só pergunta o que é escolha do jogador
// (subclasse, +2 em um ou +1 em dois, rolar ou pegar a média de PV).
export default function SubirNivel({ f, calc, set, fechar }) {
  const novo = f.nivel + 1
  const g = useMemo(() => ganhosDoNivel(f, novo), [f, novo])
  const dado = calc.classe.dado
  const media = dado / 2 + 1
  const con = calc.mods.con

  const [sub, setSub] = useState(f.subclasse || '')
  const [modoAsi, setModoAsi] = useState('2')
  const [asi, setAsi] = useState([]) // atributos escolhidos
  const [pv, setPv] = useState({ modo: 'media', rolado: null })

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && fechar()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [fechar])

  if (!g) return null
  const precisaSub = g.escolheSub && !f.subclasse
  const qtdAsi = modoAsi === '2' ? 1 : 2
  const valorDe = (a) => calc.valores[a]
  const podeAsi = (a) => valorDe(a) + (modoAsi === '2' ? 2 : 1) <= 20
  const marcarAsi = (a) => {
    if (asi.includes(a)) return setAsi(asi.filter((x) => x !== a))
    if (!podeAsi(a)) return
    setAsi(qtdAsi === 1 ? [a] : [...asi, a].slice(-2))
  }
  const dadoPv = pv.modo === 'media' ? media : pv.rolado
  const ganhoPv = dadoPv == null ? null : Math.max(1, dadoPv + con)
  const rolar = () => setPv({ modo: 'rolar', rolado: 1 + Math.floor(Math.random() * dado) })

  const pronto = (!precisaSub || sub) && (!g.asi || asi.length === qtdAsi) && ganhoPv != null

  const aplicar = () => {
    const mud = { nivel: novo }
    if (g.escolheSub && sub) mud.subclasse = sub
    if (g.asi) {
      const n = modoAsi === '2' ? 2 : 1
      const ed = { ...(f.editados || {}) }
      const base = { ...f.base }
      const inc = { ...f.incrementos }
      for (const a of asi) {
        if (ed['valor.' + a] != null) ed['valor.' + a] = Number(ed['valor.' + a]) + n
        else if (f.modo === 'transferir') base[a] += n
        else inc[a] = (inc[a] || 0) + n
      }
      Object.assign(mud, { editados: ed, base, incrementos: inc })
    }
    // PV: o cálculo automático já soma a média; rolando, a diferença vai pro ajuste.
    // Quem passou o PV máximo na mão recebe o ganho direto nele.
    if (f.pvMaxManual > 0) mud.pvMaxManual = Number(f.pvMaxManual) + ganhoPv
    else if (pv.modo === 'rolar') mud.ajustePV = (Number(f.ajustePV) || 0) + (Math.max(1, dadoPv + con) - Math.max(1, media + con))
    if (f.pvAtual != null) mud.pvAtual = f.pvAtual + ganhoPv
    set(mud)
    fechar()
  }

  return (
    <div className="sn-fundo" onClick={(e) => e.target === e.currentTarget && fechar()}>
      <div className="sn" role="dialog" aria-modal="true" aria-labelledby="sn-tit">
        <header className="sn-cab">
          <span className="fh-rot">// subir de nível</span>
          <h2 id="sn-tit">Nível {f.nivel} <b>→</b> {novo}</h2>
          <button type="button" className="sn-x" onClick={fechar} aria-label="Fechar">×</button>
        </header>

        <section className="sn-bloco">
          <div className="sn-sub">O que você ganha</div>
          <ul className="sn-ganhos">
            {g.caracs.map((c) => (
              <li key={c.nome}>
                {c.daSub ? (
                  <span>{c.nome}{f.subclasse && <i> · {f.subclasse}</i>}</span>
                ) : c.link ? <Link to={c.link} target="_blank">{c.nome}</Link> : <span>{c.nome}</span>}
              </li>
            ))}
            {g.prof !== g.profAntes && <li><span>Bônus de proficiência {sinal(g.profAntes)} → <b>{sinal(g.prof)}</b></span></li>}
            {g.extras.map((e) => <li key={e.nome}><span>{e.nome}: {e.antes ? <>{e.antes} → </> : null}<b>{e.valor}</b></span></li>)}
            {g.asi && <li><span>Incremento no Valor de Habilidade</span></li>}
          </ul>
        </section>

        {precisaSub && (
          <section className="sn-bloco escolha">
            <div className="sn-sub">Escolha sua {g.sub.campo.toLowerCase()}</div>
            <div className="sn-opcoes">
              {g.sub.opcoes.map((o) => (
                <button key={o.id} type="button" className={sub === o.nome ? 'on' : ''} onClick={() => setSub(o.nome)}>
                  <b>{o.nome}</b>
                  <small>{o.feitos.map((x) => x.nome).join(' · ')}</small>
                </button>
              ))}
            </div>
            <Link className="sn-link" to={`/${f.classe}?ir=${(g.sub.opcoes.find((o) => o.nome === sub) || g.sub.opcoes[0]).id}`} target="_blank">ler no manual ↗</Link>
          </section>
        )}

        {g.asi && (
          <section className="sn-bloco escolha">
            <div className="sn-sub">Incremento no valor de habilidade</div>
            <div className="sn-abas">
              <button type="button" className={modoAsi === '2' ? 'on' : ''} onClick={() => { setModoAsi('2'); setAsi([]) }}>+2 em um</button>
              <button type="button" className={modoAsi === '1' ? 'on' : ''} onClick={() => { setModoAsi('1'); setAsi([]) }}>+1 em dois</button>
            </div>
            <div className="sn-atrs">
              {ATRIBUTOS.map((a) => {
                const on = asi.includes(a.id)
                const v = valorDe(a.id)
                return (
                  <button key={a.id} type="button" disabled={!on && !podeAsi(a.id)} className={on ? 'on' : ''} onClick={() => marcarAsi(a.id)}>
                    <span>{a.nome}</span>
                    <b>{v}{on && <i> → {v + (modoAsi === '2' ? 2 : 1)}</i>}</b>
                  </button>
                )
              })}
            </div>
            <p className="sn-nota">Nenhum valor passa de 20.</p>
          </section>
        )}

        <section className="sn-bloco escolha">
          <div className="sn-sub">Pontos de vida</div>
          <div className="sn-abas">
            <button type="button" className={pv.modo === 'media' ? 'on' : ''} onClick={() => setPv({ modo: 'media', rolado: null })}>Média · {media}</button>
            <button type="button" className={pv.modo === 'rolar' ? 'on' : ''} onClick={rolar}>Rolar 1d{dado}</button>
            {pv.modo === 'rolar' && (
              <label className="sn-rolado">
                <span>rolei</span>
                <input
                  type="number" min="1" max={dado} value={pv.rolado ?? ''}
                  onChange={(e) => setPv({ modo: 'rolar', rolado: e.target.value === '' ? null : Math.max(1, Math.min(dado, Number(e.target.value))) })}
                />
              </label>
            )}
          </div>
          {ganhoPv != null && (
            <p className="sn-pv">
              {dadoPv} {con >= 0 ? '+' : '−'} {Math.abs(con)} (Con) = <b>+{ganhoPv} PV</b>
              <span> · PV máximo {calc.pvMax} → {calc.pvMax + ganhoPv}</span>
            </p>
          )}
          <p className="sn-nota">Rolou no dado de verdade? Digite o número. O botão rola aqui mesmo.</p>
        </section>

        <footer className="sn-rodape">
          <button type="button" onClick={fechar}>Cancelar</button>
          <button type="button" className="destaque" disabled={!pronto} onClick={aplicar}>Subir pro nível {novo}</button>
        </footer>
      </div>
    </div>
  )
}
