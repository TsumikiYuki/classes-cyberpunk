import { useState } from 'react'

const novoId = () => Math.random().toString(36).slice(2, 9)

export const CONDICOES = [
  ['agarrado', 'Agarrado', 'Deslocamento 0.'],
  ['amedrontado', 'Amedrontado', 'Desvantagem em testes e ataques enquanto vê a fonte do medo; não pode se aproximar dela.'],
  ['atordoado', 'Atordoado', 'Incapacitado, não se move, fala mal. Falha em resist. de For e Des; ataques contra têm vantagem.'],
  ['caido', 'Caído', 'Só rasteja. Desvantagem nos ataques. Ataque corpo a corpo contra tem vantagem, à distância tem desvantagem.'],
  ['cego', 'Cego', 'Falha em tudo que depende de visão. Seus ataques têm desvantagem; ataques contra têm vantagem.'],
  ['contido', 'Contido', 'Deslocamento 0. Desvantagem em ataques e resist. de Des; ataques contra têm vantagem.'],
  ['encantado', 'Encantado', 'Não ataca quem te encantou; ele tem vantagem em testes sociais com você.'],
  ['envenenado', 'Envenenado', 'Desvantagem em jogadas de ataque e testes de atributo.'],
  ['incapacitado', 'Incapacitado', 'Não faz ações nem reações.'],
  ['inconsciente', 'Inconsciente', 'Incapacitado, caído, larga o que segura. Falha em For e Des; ataque a 1,5 m é crítico.'],
  ['invisivel', 'Invisível', 'Seus ataques têm vantagem; ataques contra têm desvantagem.'],
  ['paralisado', 'Paralisado', 'Incapacitado, não se move. Ataque a 1,5 m é crítico.'],
  ['surdo', 'Surdo', 'Falha em tudo que depende de audição.'],
]
const EXAUSTAO = ['', 'Desvantagem em testes de atributo', 'Deslocamento pela metade', 'Desvantagem em ataques e resistências', 'PV máximo pela metade', 'Deslocamento 0', 'Morte']

function Pontos({ total, valor, onChange, classe, rotulo, so }) {
  return (
    <span className={'ex-pontos ' + classe} aria-label={rotulo}>
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i} type="button" disabled={so} className={i < valor ? 'on' : ''}
          aria-label={`${rotulo} ${i + 1}`}
          onClick={() => onChange(valor === i + 1 ? i : i + 1)}
        />
      ))}
    </span>
  )
}

// ---------- condições, exaustão e testes contra a morte ----------
export function Condicoes({ f, set, exportar, pvAtual }) {
  const lista = f.condicoes || []
  const ativas = CONDICOES.filter(([id]) => lista.includes(id))
  const [aberto, setAberto] = useState(false)
  const alternar = (id) => set({ condicoes: lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id] })
  const morte = f.morte || { ok: 0, falha: 0 }
  const caido = pvAtual <= 0

  if (exportar && !ativas.length && !f.exaustao && !caido) return null
  return (
    <div className={'ex-cond' + (caido ? ' morrendo' : '')}>
      <div className="ex-cond-linha">
        <div className="ex-tags">
          {ativas.map(([id, nome, txt]) => (
            <button key={id} type="button" className="ex-tag on" title={txt} disabled={exportar} onClick={() => alternar(id)}>
              {nome}{!exportar && <i>×</i>}
            </button>
          ))}
          {!ativas.length && <span className="ex-vazio">Sem condições</span>}
          {!exportar && (
            <button type="button" className="ex-tag mais" onClick={() => setAberto((a) => !a)}>
              {aberto ? 'fechar' : '+ condição'}
            </button>
          )}
        </div>
        <div className="ex-exaustao" title={EXAUSTAO[f.exaustao || 0] || 'Sem exaustão'}>
          <span className="fh-rot">Exaustão</span>
          <Pontos total={6} valor={f.exaustao || 0} so={exportar} classe="exaust" rotulo="Exaustão" onChange={(v) => set({ exaustao: v })} />
        </div>
      </div>
      {aberto && !exportar && (
        <div className="ex-tags ex-todas">
          {CONDICOES.filter(([id]) => !lista.includes(id)).map(([id, nome, txt]) => (
            <button key={id} type="button" className="ex-tag" title={txt} onClick={() => alternar(id)}>{nome}</button>
          ))}
        </div>
      )}
      {f.exaustao > 0 && <p className="ex-nota">Exaustão {f.exaustao}: {EXAUSTAO.slice(1, f.exaustao + 1).join(' · ')}.</p>}
      {(caido || morte.ok > 0 || morte.falha > 0) && (
        <div className="ex-morte">
          <span className="fh-rot">{caido ? 'Caído! Testes contra a morte' : 'Testes contra a morte'}</span>
          <span className="ex-morte-grupo">Sucessos <Pontos total={3} valor={morte.ok} so={exportar} classe="ok" rotulo="Sucesso" onChange={(v) => set({ morte: { ...morte, ok: v } })} /></span>
          <span className="ex-morte-grupo">Falhas <Pontos total={3} valor={morte.falha} so={exportar} classe="falha" rotulo="Falha" onChange={(v) => set({ morte: { ...morte, falha: v } })} /></span>
          {!exportar && (morte.ok > 0 || morte.falha > 0) && (
            <button type="button" className="fh-link" onClick={() => set({ morte: { ok: 0, falha: 0 } })}>zerar</button>
          )}
        </div>
      )}
    </div>
  )
}

// ---------- munição (dentro da linha da arma) ----------
export function Municao({ arma, f, set, exportar }) {
  if (!arma.pente) return null
  const m = (f.municao || {})[arma.id] || {}
  const balas = m.balas ?? arma.pente
  const reserva = m.reserva ?? 2
  const salvar = (novo) => set({ municao: { ...(f.municao || {}), [arma.id]: { balas, reserva, ...novo } } })
  const gastar = (n) => salvar({ balas: Math.max(0, balas - n) })
  const pct = (balas / arma.pente) * 100
  return (
    <div className="ex-mun">
      <span className="ex-mun-num"><b className={balas === 0 ? 'vazio' : ''}>{balas}</b>/{arma.pente}</span>
      <span className="ex-mun-barra"><i style={{ width: pct + '%' }} /></span>
      <span className="ex-mun-res" title="Pentes de reserva">
        {!exportar && <button type="button" onClick={() => salvar({ reserva: Math.max(0, reserva - 1) })} aria-label="Tirar pente">−</button>}
        {reserva} pente{reserva === 1 ? '' : 's'}
        {!exportar && <button type="button" onClick={() => salvar({ reserva: reserva + 1 })} aria-label="Pôr pente">+</button>}
      </span>
      {!exportar && (
        <span className="ex-mun-acoes">
          <button type="button" onClick={() => gastar(1)} disabled={!balas}>Tiro</button>
          {/Rajada/.test(arma.props) && <button type="button" onClick={() => gastar(3)} disabled={balas < 3}>Rajada −3</button>}
          {arma.autofogo && <button type="button" onClick={() => gastar(10)} disabled={balas < 10}>Autofogo −10</button>}
          <button type="button" className="rec" onClick={() => reserva > 0 && salvar({ balas: arma.pente, reserva: reserva - 1 })} disabled={!reserva || balas === arma.pente}>
            ↻ Recarregar
          </button>
        </span>
      )}
    </div>
  )
}

// ---------- lista genérica (cromo, inventário, contatos) ----------
function Lista({ itens, campos, exportar, onChange, vazio, novo }) {
  const mudar = (id, k, v) => onChange(itens.map((x) => (x.id === id ? { ...x, [k]: v } : x)))
  const tirar = (id) => onChange(itens.filter((x) => x.id !== id))
  return (
    <div className="ex-lista">
      {!itens.length && <p className="ex-vazio">{vazio}</p>}
      {itens.map((it) => (
        <div key={it.id} className={'ex-item' + (it.tipo ? ' ' + it.tipo : '')}>
          {campos.map((c) => (
            exportar ? (
              <span key={c.k} className={'ex-ler ' + (c.cls || '')}>{c.ler ? c.ler(it) : it[c.k]}</span>
            ) : c.opcoes ? (
              <select key={c.k} className={'ex-in ' + (c.cls || '')} value={it[c.k]} onChange={(e) => mudar(it.id, c.k, e.target.value)}>
                {c.opcoes.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
              </select>
            ) : (
              <input
                key={c.k} className={'ex-in ' + (c.cls || '')} type={c.num ? 'number' : 'text'} placeholder={c.ph} value={it[c.k] ?? ''}
                onChange={(e) => mudar(it.id, c.k, c.num ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)}
              />
            )
          ))}
          {!exportar && <button type="button" className="ex-x" onClick={() => tirar(it.id)} aria-label="Remover">×</button>}
        </div>
      ))}
      {!exportar && <button type="button" className="ex-add" onClick={() => onChange([...itens, { id: novoId(), ...novo }])}>+ adicionar</button>}
    </div>
  )
}

export function Cromo({ f, set, calc, exportar }) {
  const cromo = f.cromo || []
  if (exportar && !cromo.length) return null
  const sint = calc.raca.semHumanidade
  return (
    <section>
      <div className="fh-sec">{sint ? 'Upgrades de chassi' : 'Cromo instalado'} <small className="ex-conta">{cromo.length}/{calc.implantes}</small></div>
      <Lista
        itens={cromo} exportar={exportar} onChange={(v) => set({ cromo: v })}
        vazio="Nenhum implante ainda. O cromo entra durante a campanha."
        novo={{ nome: '', hum: sint ? 0 : '', efeito: '' }}
        campos={[
          { k: 'nome', ph: 'Implante', cls: 'nome' },
          { k: 'efeito', ph: 'O que faz', cls: 'largo' },
          ...(sint ? [] : [{ k: 'hum', ph: 'Hum.', num: true, cls: 'num', ler: (it) => `−${(Number(it.hum) || 0) * calc.multCromo} Hum.` }]),
        ]}
      />
      {!sint && cromo.length > 0 && (
        <p className="ex-nota">
          O cromo já tirou {calc.perdaCromo} de Humanidade{calc.multCromo > 1 ? ' (Genético perde o dobro)' : ''}. Humanidade atual: <b>{calc.humanidadeAtual}</b> de {calc.humanidadeMax}.
        </p>
      )}
    </section>
  )
}

export function Grana({ f, set, exportar }) {
  const inv = f.inventario || []
  const [delta, setDelta] = useState('')
  const aplicar = (sinal) => {
    const n = Math.abs(Number(delta) || 0)
    if (n) set({ eb: Math.max(0, (Number(f.eb) || 0) + sinal * n) })
    setDelta('')
  }
  return (
    <section>
      <div className="fh-sec">Grana e inventário</div>
      <div className="ex-grana">
        <div className="ex-eb">
          <span className="fh-rot">Eurodólares</span>
          <strong>{(Number(f.eb) || 0).toLocaleString('pt-BR')}<small> eb</small></strong>
        </div>
        {!exportar && (
          <div className="ex-eb-mov">
            <input className="ex-in num" type="number" min="0" placeholder="valor" value={delta} onChange={(e) => setDelta(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && aplicar(1)} />
            <button type="button" className="ganha" onClick={() => aplicar(1)}>+ Ganhou</button>
            <button type="button" className="gasta" onClick={() => aplicar(-1)}>− Gastou</button>
          </div>
        )}
      </div>
      {(!exportar || inv.length > 0) && (
        <Lista
          itens={inv} exportar={exportar} onChange={(v) => set({ inventario: v })}
          vazio="Mochila vazia."
          novo={{ nome: '', qtd: 1 }}
          campos={[
            { k: 'qtd', ph: 'Qtd', num: true, cls: 'num', ler: (it) => `${it.qtd || 1}×` },
            { k: 'nome', ph: 'Item (kit médico, granada, agente…)', cls: 'largo' },
          ]}
        />
      )}
    </section>
  )
}

export function Contatos({ f, set, exportar }) {
  const lista = f.contatos || []
  if (exportar && !lista.length) return null
  return (
    <section>
      <div className="fh-sec">Contatos e rivais</div>
      <Lista
        itens={lista} exportar={exportar} onChange={(v) => set({ contatos: v })}
        vazio="Ninguém na agenda ainda."
        novo={{ tipo: 'contato', nome: '', nota: '' }}
        campos={[
          { k: 'tipo', cls: 'tipo', opcoes: [['contato', 'Contato'], ['rival', 'Rival'], ['gangue', 'Gangue']], ler: (it) => ({ contato: 'Contato', rival: 'Rival', gangue: 'Gangue' })[it.tipo] },
          { k: 'nome', ph: 'Nome', cls: 'nome' },
          { k: 'nota', ph: 'Quem é, o que deve, onde acha', cls: 'largo' },
        ]}
      />
    </section>
  )
}
