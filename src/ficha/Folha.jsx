import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { porId } from '../data/index.js'
import { ATRIBUTOS, sinal } from '../data/ficha.js'
import { Foto } from './Montar.jsx'
import Info from './Info.jsx'
import Editavel from './Editavel.jsx'
import Deck from './Deck.jsx'
import { Condicoes, Municao, Cromo, Grana, Contatos } from './Extras.jsx'

function Caixa({ rotulo, valor, sub, grande, className = '' }) {
  return (
    <div className={'fh-caixa ' + (grande ? 'grande ' : '') + className}>
      <span className="fh-rot">{rotulo}</span>
      <strong>{valor}</strong>
      {sub && <small>{sub}</small>}
    </div>
  )
}

export default function Folha({ f, calc, set, exportar, total = 2, fundo, fundo2, semArte }) {
  // arte por parte: a parte 2 (perícias pra baixo) pode ter outra arte. Mede onde a parte 2 começa.
  const folha = useRef(null)
  const [corte, setCorte] = useState(null)
  const separado = !exportar && fundo2 && fundo2 !== fundo
  useLayoutEffect(() => {
    if (!separado || !folha.current) return setCorte(null)
    const medir = () => {
      const sec = folha.current?.querySelector('.fh-parte2')
      if (sec) setCorte(sec.offsetTop - 14)
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(folha.current)
    return () => ro.disconnect()
  }, [separado])
  const classe = porId[f.classe]
  const pvAtual = f.pvAtual == null ? calc.pvMax : Math.min(f.pvAtual, calc.pvMax)
  const mudarPV = (n) => set({ pvAtual: Math.max(0, Math.min(calc.pvMax, n)) })
  const pct = Math.max(0, Math.min(100, (pvAtual / calc.pvMax) * 100))

  // E(chave, automático): número editável. Sem salvar próprio, guarda em f.editados[chave].
  const ed = f.editados || {}
  const E = (chave, auto, salvar, rotulo) => {
    const proprio = !!salvar
    return (
      <Editavel
        valor={proprio ? auto : ed[chave] ?? auto}
        editado={proprio ? salvar.editado : chave in ed}
        exportar={exportar} rotulo={rotulo || chave}
        salvar={proprio ? salvar.fn : (v) => {
          const novo = { ...ed }
          if (v == null) delete novo[chave]; else novo[chave] = v
          set({ editados: novo })
        }}
      />
    )
  }
  const salvarValor = (id) => ({
    editado: 'valor.' + id in ed,
    fn: (v) => {
      const novo = { ...ed }
      delete novo['valor.' + id]
      if (v != null && f.modo === 'transferir' && !Number.isNaN(Number(v))) set({ base: { ...f.base, [id]: Number(v) }, editados: novo })
      else { if (v != null) novo['valor.' + id] = v; set({ editados: novo }) }
    },
  })
  // Exportar em 2 imagens de consulta rápida: 1 = PV, CA e atributos; 2 = perícias e ataques.
  const v1 = !exportar || exportar === 1
  const v2 = !exportar || exportar === 2
  const v3 = !exportar || exportar === 3 // 3ª imagem: cyberdeck do Netrunner
  const compacto = exportar >= 2
  const vTudo = !exportar
  const humanidade = calc.humanidadeAtual == null ? '—' : calc.humanidadeAtual

  return (
    <article ref={folha} className={'fh' + (exportar ? ' fh-exportar' : '') + (fundo ? ' com-fundo' : '') + (semArte ? ' transparente' : '')} style={{ '--cor': classe.cor }}>
      {fundo && (
        <div className="fh-fundo" aria-hidden="true">
          {!semArte && (separado && corte != null ? <>
            <div className="fh-fundo-arte" style={{ backgroundImage: `url("${fundo}")`, height: corte }} />
            <div className="fh-fundo-arte" style={{ backgroundImage: `url("${fundo2}")`, top: corte }} />
          </> : <div className="fh-fundo-arte" style={{ backgroundImage: `url("${fundo}")` }} />)}
          <i style={{ opacity: (f.fundoEscuro ?? 55) / 100 }} />
        </div>
      )}
      <header className={'fh-cab' + (compacto ? ' compacto' : '')}>
        {compacto ? null : exportar ? (f.foto && <div className="fc-foto grande tem"><img src={f.foto} alt="" /></div>) : <Foto f={f} set={set} grande />}
        <div className="fh-id">
          <span className="fh-rot">// net-id · SP-2045-{f.id.slice(0, 6).toUpperCase()}</span>
          <h2>{f.nome || 'Sem nome'}</h2>
          <p>
            {calc.raca.nome}{calc.traco ? ` (${calc.traco.nome})` : ''} ·{' '}
            <Link to={'/' + f.classe}>{classe.titulo}</Link> {f.nivel}
            {f.jogador && <> · <span className="fh-mudo">{f.jogador}</span></>}
          </p>
          {f.antecedente && !compacto && <p className="fh-antec">{f.antecedente}</p>}
          {!compacto && <div className="fh-tags">
            <span>Humanidade <b>{E('humanidade', humanidade)}</b></span>
            <span>Percepção passiva <b>{E('passiva', 10 + calc.percepcao)}</b></span>
          </div>}
        </div>
        <div className="fh-nivel"><small>NV</small>{String(f.nivel).padStart(2, '0')}</div>
      </header>

      {!exportar && (
        <p className="fh-dica">
          Clique em qualquer número pra editar.
          {f.classe === 'netrunner' && (
            <> <button type="button" className="fh-link forte" onClick={() => folha.current?.querySelector('.dk')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>↓ ir pro Cyberdeck</button></>
          )}
          {Object.keys(ed).length > 0 && (
            <> {Object.keys(ed).length} editado(s) à mão (sublinhados).{' '}
              <button type="button" className="fh-link" onClick={() => set({ editados: {} })}>voltar tudo ao automático</button>
            </>
          )}
        </p>
      )}

      {!exportar && calc.avisos.length > 0 && (
        <ul className="fh-avisos">
          {calc.avisos.map((a, i) => <li key={i}>{a}</li>)}
        </ul>
      )}

      {v1 && <>
      <div className="fh-topo">
        <Caixa rotulo="Iniciativa" valor={E('iniciativa', sinal(calc.iniciativa))} />
        <div className="fh-pv">
          <span className="fh-rot">PV</span>
          <div className="fh-pv-num">
            <button type="button" onClick={() => mudarPV(pvAtual - 1)} aria-label="Perder 1 PV">−</button>
            <strong>{E('pvAtual', pvAtual, { editado: false, fn: (v) => v != null && !Number.isNaN(Number(v)) && set({ pvAtual: Math.max(0, Number(v)) }) }, 'PV atual')}</strong>
            <button type="button" onClick={() => mudarPV(pvAtual + 1)} aria-label="Recuperar 1 PV">+</button>
          </div>
          <small>de {E('pvMax', calc.pvMax, { editado: f.pvMaxManual > 0, fn: (v) => set({ pvMaxManual: v == null || Number.isNaN(Number(v)) ? null : Math.max(1, Number(v)) }) }, 'PV máximo')}{pvAtual < calc.pvMax && <button type="button" className="fh-link" onClick={() => set({ pvAtual: null })}>curar tudo</button>}</small>
          <div className="fh-barra"><i style={{ width: pct + '%' }} className={pct <= 25 ? 'baixo' : ''} /></div>
        </div>
        <Caixa rotulo="Deslocamento" valor={E('desloc', calc.desloc + ' m')} />
      </div>

      <Condicoes f={f} set={set} exportar={exportar} pvAtual={pvAtual} />

      <div className="fh-meio">
        <Caixa rotulo="Dados de vida" valor={E('dadosVida', calc.dadosVida)} />
        <Caixa rotulo="Classe de armadura" valor={E('ca', calc.ca)} sub={calc.caOrigem + (f.escudo ? ' + escudo' : '')} grande />
        <Caixa rotulo="Proficiência" valor={E('prof', sinal(calc.prof))} />
      </div>

      <div className="fh-atributos">
        {ATRIBUTOS.map((a) => {
          const s = calc.salv[a.id]
          return (
            <div key={a.id} className="fh-atr">
              <div className="fh-atr-nome">{a.nome}{!exportar && <Info titulo={a.nome} texto={a.desc} />}</div>
              <div className="fh-atr-cols">
                <div><small>Valor</small><b>{E('valor.' + a.id, calc.valores[a.id], salvarValor(a.id), a.nome)}</b></div>
                <div className="mod"><small>Mod</small><b>{E('mod.' + a.id, sinal(calc.mods[a.id]))}</b></div>
                <div className={s.prof ? 'prof' : ''}>
                  <small>Resist{s.desv ? ' · desv.' : ''}</small><b>{E('salv.' + a.id, sinal(s.valor))}</b>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      </>}

      {v2 && <>
      <div className="fh-sec fh-parte2">Perícias</div>
      <div className="fh-pericias">
        {ATRIBUTOS.map((a) => {
          const lista = calc.pericias.filter((p) => p.atr === a.id)
          if (!lista.length) return null
          return (
            <div key={a.id} className="fh-grupo">
              <div className="fh-grupo-cab"><span>{a.nome}</span><b>{sinal(calc.mods[a.id])}</b></div>
              {lista.map((p) => (
                <div key={p.id} className={'fh-per' + (p.prof ? ' prof' : '') + (p.esp ? ' esp' : '') + (p.novo ? ' novo' : '')} title={[p.desc, p.fontes.join(', ')].filter(Boolean).join(' · ')}>
                  <span>{p.nome}{p.esp && <i>★</i>}{!exportar && p.desc && <Info titulo={p.nome} texto={p.desc} />}</span>
                  <b>{E('per.' + p.id, sinal(p.valor), null, p.nome)}</b>
                </div>
              ))}
            </div>
          )
        })}
      </div>

      </>}

      {v1 && (
      <div className="fh-info">
        <Caixa rotulo="Percepção passiva" valor={E('passiva', 10 + calc.percepcao)} />
        <Caixa
          rotulo="Humanidade"
          valor={E('humanidade', humanidade)}
          sub={calc.humanidadeMax == null ? 'Sintético' : `máx. ${calc.humanidadeMax}`}
        />
        <Caixa rotulo={calc.raca.semHumanidade ? 'Upgrades de chassi' : 'Limite de implantes'} valor={E('implantes', calc.implantes)} />
        {calc.extras.map((x) => <Caixa key={x.nome} rotulo={x.nome} valor={E('extra.' + x.nome, x.valor || '—')} />)}
      </div>

      )}

      {v2 && calc.armas.length > 0 && (
        <>
          <div className="fh-sec">Ataques</div>
          <div className="fh-ataques">
            {calc.armas.map((a) => (
              <div key={a.id} className="fh-ataque">
                <div className="fh-ataque-nome">
                  <strong>{a.nome}</strong>
                  <small>{a.alc}{a.pente ? ` · pente ${a.pente}` : ''} · {a.props}</small>
                </div>
                <div className="fh-ataque-num"><small>Ataque</small><b>{E('ataque.' + a.id, sinal(a.ataque))}</b></div>
                <div className="fh-ataque-num dano">
                  <small>Dano</small>
                  <b>{E('dano.' + a.id, a.dano === 'granada' ? 'granada' : `${a.dano}${a.danoMod ? sinal(a.danoMod) : ''}`)}</b>
                </div>
                {(!a.prof || a.cdAuto) && (
                  <div className="fh-ataque-extra">
                    {a.cdAuto && <span>Autofogo CD {a.cdAuto}</span>}
                    {!a.prof && <span className="ruim">sem proficiência</span>}
                  </div>
                )}
                <Municao arma={a} f={f} set={set} exportar={exportar} />
              </div>
            ))}
          </div>
        </>
      )}

      {v3 && f.classe === 'netrunner' && <Deck f={f} set={set} calc={calc} exportar={exportar} />}

      {vTudo && <>
      <Cromo f={f} set={set} calc={calc} exportar={exportar} />
      <Grana f={f} set={set} exportar={exportar} />
      <Contatos f={f} set={set} exportar={exportar} />

      <div className="fh-sec">Características da classe</div>
      <ul className="fh-caracs">
        {calc.caracs.map((x) => (
          <li key={x.chave}>
            <span className="fh-caracs-nv">{x.nivel}º</span>
            {x.link ? <Link to={x.link}>{x.nome}</Link> : x.nome}
          </li>
        ))}
      </ul>

      <div className="fh-sec">Traços de {calc.raca.nome}</div>
      <ul className="fh-tracos">
        {calc.traco && (
          <li>
            <b>{calc.traco.nome}.</b> {calc.traco.txt}
            {calc.traco.cd && ` CD ${calc.cdBrilho}.`}
          </li>
        )}
        {calc.raca.tracos.map(([n, t]) => <li key={n}><b>{n}.</b> {t}</li>)}
      </ul>
      </>}

      {exportar && (
        <footer className="fh-rodape">
          <span>CYBERPUNK RED → D&amp;D 5e</span>
          <span>São Paulo · 2045 · {exportar}/{total}</span>
        </footer>
      )}

      {vTudo && f.notas && (
        <>
          <div className="fh-sec">Anotações</div>
          <p className="fh-notas">{f.notas}</p>
        </>
      )}
    </article>
  )
}
