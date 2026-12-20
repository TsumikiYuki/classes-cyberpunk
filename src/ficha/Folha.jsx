import { Link } from 'react-router-dom'
import { porId } from '../data/index.js'
import { ATRIBUTOS, sinal } from '../data/ficha.js'
import { Foto } from './Montar.jsx'
import Info from './Info.jsx'

function Caixa({ rotulo, valor, sub, grande, className = '' }) {
  return (
    <div className={'fh-caixa ' + (grande ? 'grande ' : '') + className}>
      <span className="fh-rot">{rotulo}</span>
      <strong>{valor}</strong>
      {sub && <small>{sub}</small>}
    </div>
  )
}

export default function Folha({ f, calc, set, exportar }) {
  const classe = porId[f.classe]
  const pvAtual = f.pvAtual == null ? calc.pvMax : Math.min(f.pvAtual, calc.pvMax)
  const mudarPV = (n) => set({ pvAtual: Math.max(0, Math.min(calc.pvMax, n)) })
  const pct = Math.max(0, Math.min(100, (pvAtual / calc.pvMax) * 100))

  return (
    <article className={'fh' + (exportar ? ' fh-exportar' : '')} style={{ '--cor': classe.cor }}>
      <header className="fh-cab">
        {exportar ? (f.foto && <div className="fc-foto grande tem"><img src={f.foto} alt="" /></div>) : <Foto f={f} set={set} grande />}
        <div className="fh-id">
          <span className="fh-rot">// net-id · SP-2045-{f.id.slice(0, 6).toUpperCase()}</span>
          <h2>{f.nome || 'Sem nome'}</h2>
          <p>
            {calc.raca.nome}{calc.traco ? ` (${calc.traco.nome})` : ''} ·{' '}
            <Link to={'/' + f.classe}>{classe.titulo}</Link> {f.nivel}
            {f.jogador && <> · <span className="fh-mudo">{f.jogador}</span></>}
          </p>
          {f.antecedente && <p className="fh-antec">{f.antecedente}</p>}
          <div className="fh-tags">
            <span>Humanidade <b>{calc.humanidadeMax == null ? '—' : calc.humanidadeMax - f.humanidadePerdida}</b></span>
            <span>Percepção passiva <b>{10 + calc.percepcao}</b></span>
          </div>
        </div>
        <div className="fh-nivel"><small>NV</small>{String(f.nivel).padStart(2, '0')}</div>
      </header>

      {!exportar && calc.avisos.length > 0 && (
        <ul className="fh-avisos">
          {calc.avisos.map((a, i) => <li key={i}>{a}</li>)}
        </ul>
      )}

      <div className="fh-topo">
        <Caixa rotulo="Iniciativa" valor={sinal(calc.iniciativa)} />
        <div className="fh-pv">
          <span className="fh-rot">PV</span>
          <div className="fh-pv-num">
            <button type="button" onClick={() => mudarPV(pvAtual - 1)} aria-label="Perder 1 PV">−</button>
            <strong>{pvAtual}</strong>
            <button type="button" onClick={() => mudarPV(pvAtual + 1)} aria-label="Recuperar 1 PV">+</button>
          </div>
          <small>de {calc.pvMax}{pvAtual < calc.pvMax && <button type="button" className="fh-link" onClick={() => set({ pvAtual: null })}>curar tudo</button>}</small>
          <div className="fh-barra"><i style={{ width: pct + '%' }} className={pct <= 25 ? 'baixo' : ''} /></div>
        </div>
        <Caixa rotulo="Deslocamento" valor={calc.desloc + ' m'} />
      </div>

      <div className="fh-meio">
        <Caixa rotulo="Dados de vida" valor={calc.dadosVida} />
        <Caixa rotulo="Classe de armadura" valor={calc.ca} sub={calc.caOrigem + (f.escudo ? ' + escudo' : '')} grande />
        <Caixa rotulo="Proficiência" valor={sinal(calc.prof)} />
      </div>

      <div className="fh-atributos">
        {ATRIBUTOS.map((a) => {
          const s = calc.salv[a.id]
          return (
            <div key={a.id} className="fh-atr">
              <div className="fh-atr-nome">{a.nome}{!exportar && <Info titulo={a.nome} texto={a.desc} />}</div>
              <div className="fh-atr-cols">
                <div><small>Valor</small><b>{calc.valores[a.id]}</b></div>
                <div className="mod"><small>Mod</small><b>{sinal(calc.mods[a.id])}</b></div>
                <div className={s.prof ? 'prof' : ''}>
                  <small>Resist{s.desv ? ' · desv.' : ''}</small><b>{sinal(s.valor)}</b>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="fh-sec">Perícias</div>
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
                  <b>{sinal(p.valor)}</b>
                </div>
              ))}
            </div>
          )
        })}
      </div>

      <div className="fh-info">
        <Caixa rotulo="Percepção passiva" valor={10 + calc.percepcao} />
        <Caixa
          rotulo="Humanidade"
          valor={calc.humanidadeMax == null ? '—' : calc.humanidadeMax - f.humanidadePerdida}
          sub={calc.humanidadeMax == null ? 'Sintético' : `máx. ${calc.humanidadeMax}`}
        />
        <Caixa rotulo={calc.raca.semHumanidade ? 'Upgrades de chassi' : 'Limite de implantes'} valor={calc.implantes} />
        {calc.extras.map((x) => <Caixa key={x.nome} rotulo={x.nome} valor={x.valor || '—'} />)}
      </div>

      {calc.armas.length > 0 && (
        <>
          <div className="fh-sec">Ataques</div>
          <div className="fh-ataques">
            {calc.armas.map((a) => (
              <div key={a.id} className="fh-ataque">
                <div className="fh-ataque-nome">
                  <strong>{a.nome}</strong>
                  <small>{a.alc}{a.pente ? ` · pente ${a.pente}` : ''} · {a.props}</small>
                </div>
                <div className="fh-ataque-num"><small>Ataque</small><b>{sinal(a.ataque)}</b></div>
                <div className="fh-ataque-num dano">
                  <small>Dano</small>
                  <b>{a.dano === 'granada' ? 'granada' : `${a.dano}${a.danoMod ? sinal(a.danoMod) : ''}`}</b>
                </div>
                {(!a.prof || a.cdAuto) && (
                  <div className="fh-ataque-extra">
                    {a.cdAuto && <span>Autofogo CD {a.cdAuto}</span>}
                    {!a.prof && <span className="ruim">sem proficiência</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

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

      {exportar && (
        <footer className="fh-rodape">
          <span>CYBERPUNK RED → D&amp;D 5e</span>
          <span>São Paulo · 2045</span>
        </footer>
      )}

      {f.notas && (
        <>
          <div className="fh-sec">Anotações</div>
          <p className="fh-notas">{f.notas}</p>
        </>
      )}
    </article>
  )
}
