import { useState } from 'react'
import Deck from './Deck.jsx'
import { classes } from '../data/index.js'
import {
  ATRIBUTOS, NOME_ATR, PERICIAS, PERICIA, RACAS, CLASSES_FICHA, ARMADURAS, ARMAS,
  CONJUNTO_PADRAO, CUSTO_PONTOS, NOME_ARM, mod, sinal,
} from '../data/ficha.js'
import { custoCompra, lerFoto } from './calculo.js'
import Info from './Info.jsx'
import { prepararFundo } from './fundos.js'
import { FUNDOS } from '../data/fundos.js'

function Bloco({ n, titulo, extra, children }) {
  return (
    <section className="fc-bloco">
      <header className="fc-bloco-cab">
        <span className="fc-bloco-n">{String(n).padStart(2, '0')}</span>
        <h2>{titulo}</h2>
        {extra && <span className="fc-bloco-extra">{extra}</span>}
      </header>
      {children}
    </section>
  )
}

function Campo({ rotulo, children, largo }) {
  return (
    <label className={'fc-campo' + (largo ? ' largo' : '')}>
      <span>{rotulo}</span>
      {children}
    </label>
  )
}

// Lista de chips pra escolher N perícias de uma lista.
function Escolha({ titulo, qtd, de, valor, onChange, ocupadas, opcional }) {
  const cheio = valor.length >= qtd
  const alternar = (id) => onChange(valor.includes(id) ? valor.filter((x) => x !== id) : cheio ? valor : [...valor, id])
  return (
    <div className="fc-escolha">
      <div className="fc-escolha-cab">
        <strong>{titulo}</strong>
        <span className={valor.length === qtd ? 'ok' : opcional ? '' : 'falta'}>
          {valor.length}/{qtd}{opcional ? ' · opcional' : ''}
        </span>
      </div>
      <div className="fc-chips">
        {de.map((id) => {
          const marcado = valor.includes(id)
          const ocupado = !marcado && ocupadas.includes(id)
          return (
            <button
              key={id} type="button"
              className={'fc-chip' + (marcado ? ' on' : '')}
              disabled={ocupado || (!marcado && cheio)}
              title={ocupado ? 'Você já tem essa perícia por outra fonte' : ''}
              onClick={() => alternar(id)}
            >
              {PERICIA[id].nome}
              <small>{NOME_ATR[PERICIA[id].atr].slice(0, 3).toUpperCase()}</small>
              {PERICIA[id].desc && <Info titulo={PERICIA[id].nome} texto={PERICIA[id].desc} />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Passo({ valor, onMenos, onMais, podeMenos = true, podeMais = true }) {
  return (
    <div className="fc-passo">
      <button type="button" onClick={onMenos} disabled={!podeMenos} aria-label="Diminuir">−</button>
      <output>{valor}</output>
      <button type="button" onClick={onMais} disabled={!podeMais} aria-label="Aumentar">+</button>
    </div>
  )
}

const rolar4d6 = () => {
  const d = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 6)).sort((a, b) => a - b)
  return d[1] + d[2] + d[3]
}

// Clique: sem perícia → proficiente → especialista → sem perícia.
function PericiasLivres({ f, set }) {
  const clicar = (id) => {
    const tem = f.periciasLivres.includes(id)
    const esp = f.especialistas.includes(id)
    if (!tem) set({ periciasLivres: [...f.periciasLivres, id] })
    else if (!esp) set({ especialistas: [...f.especialistas, id] })
    else set({ periciasLivres: f.periciasLivres.filter((x) => x !== id), especialistas: f.especialistas.filter((x) => x !== id) })
  }
  return (
    <>
      <p className="fc-nota fc-nota-topo">
        Marque as perícias que já estão na sua ficha. <b>1 clique</b> = proficiente, <b>2 cliques</b> = especialização (★), <b>3</b> = desmarca.
        {' '}As marcadas como <strong>novo</strong> são da campanha: {PERICIAS.filter((p) => p.novo).map((p) => p.nome).join(', ')}.
      </p>
      <div className="fc-livres">
        {ATRIBUTOS.filter((a) => PERICIAS.some((p) => p.atr === a.id)).map((a) => (
          <div key={a.id} className="fc-livres-grupo">
            <div className="fc-livres-cab">{a.nome}</div>
            {PERICIAS.filter((p) => p.atr === a.id).map((p) => {
              const tem = f.periciasLivres.includes(p.id)
              const esp = tem && f.especialistas.includes(p.id)
              return (
                <button
                  key={p.id} type="button" onClick={() => clicar(p.id)} title={p.desc || ''}
                  className={'fc-livre' + (tem ? ' on' : '') + (esp ? ' esp' : '') + (p.novo ? ' novo' : '')}
                >
                  <i>{esp ? '★' : tem ? '●' : '○'}</i>
                  {p.nome}
                  {p.desc && <Info titulo={p.nome} texto={p.desc} />}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </>
  )
}

export function Foto({ f, set, grande }) {
  const mudar = (e) => {
    const arq = e.target.files[0]
    e.target.value = ''
    if (arq) lerFoto(arq).then((foto) => set({ foto })).catch(() => {})
  }
  return (
    <label className={'fc-foto' + (grande ? ' grande' : '') + (f.foto ? ' tem' : '')} title={f.foto ? 'Trocar foto' : 'Botar foto do personagem'}>
      {f.foto ? <img src={f.foto} alt={'Foto de ' + (f.nome || 'personagem')} /> : (
        <span className="fc-foto-vazia">
          <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
            <path d="M4 7h3l2-3h6l2 3h3v13H4z" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="12" cy="13" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <small>Botar foto</small>
        </span>
      )}
      <input type="file" accept="image/*" hidden onChange={mudar} />
    </label>
  )
}

function Fundo({ f, set, fundo, fundo2, setFundo }) {
  const [erro, setErro] = useState('')
  const [parte, setParte] = useState(1)
  const atual = parte === 2 ? fundo2 : fundo
  const trocar = (url) => setFundo(url, parte)
  const mudar = (e) => {
    const arq = e.target.files[0]
    e.target.value = ''
    if (!arq) return
    setErro('')
    prepararFundo(arq).then(trocar).catch((x) => setErro(x.message || 'Não deu pra abrir essa imagem.'))
  }
  const escuro = f.fundoEscuro ?? 55
  return (
    <div className="fc-fundo">
      <div className="fc-sub">Arte de fundo da ficha</div>
      {fundo && (
        <div className="fc-fundo-partes" role="tablist">
          <button type="button" className={parte === 1 ? 'on' : ''} onClick={() => setParte(1)}>Parte 1 · status</button>
          <button type="button" className={parte === 2 ? 'on' : ''} onClick={() => setParte(2)}>Parte 2 · perícias{fundo2 ? '' : ' (igual)'}</button>
        </div>
      )}
      <div className="fc-fundo-linha">
        <label className={'fc-fundo-prev' + (atual ? ' tem' : '')}>
          {atual ? <img src={atual} alt="Arte de fundo" /> : parte === 2 ? <span>Mesma da parte 1<small>ou escolha outra</small></span> : <span>+ Subir a sua<small>imagem ou GIF</small></span>}
          <input type="file" accept="image/*" hidden onChange={mudar} />
        </label>
        {fundo && (
          <div className="fc-fundo-ctrl">
            <label className="fc-campo">
              <span>Escurecer a arte · {escuro}%</span>
              <input type="range" min="30" max="90" step="5" value={escuro} onChange={(e) => set({ fundoEscuro: Number(e.target.value) })} />
            </label>
            {parte === 1
              ? <button type="button" className="fc-mini-link" onClick={() => setFundo(null)}>tirar arte de fundo</button>
              : fundo2 && <button type="button" className="fc-mini-link" onClick={() => setFundo(null, 2)}>usar a mesma da parte 1</button>}
          </div>
        )}
      </div>
      <div className="fc-fundos-prontos">
        {FUNDOS.map((x) => (
          <button
            key={x.id} type="button" title={x.nome} onClick={() => trocar(x.url)}
            className={'fc-fundo-mini' + (atual === x.url ? ' on' : '')}
          >
            <img src={x.mini} alt={x.nome} loading="lazy" />
            {x.gif && <small>GIF</small>}
          </button>
        ))}
      </div>
      {erro && <p className="fc-nota falta">{erro}</p>}
      <p className="fc-nota">A arte aparece no tamanho dela e se repete pela ficha. A parte 1 vai até os atributos; a parte 2 começa nas perícias (são as duas imagens que dá pra baixar). Os quadros continuam escuros por cima, então os números ficam legíveis.</p>
    </div>
  )
}

export default function Montar({ f, calc, set, fundo, fundo2, setFundo }) {
  const r = calc.raca
  const c = CLASSES_FICHA[f.classe]
  const transferir = f.modo === 'transferir'

  const trocarClasse = (id) => set({ classe: id, periciasClasse: [], especialistas: [], subclasse: '' })
  const trocarRaca = (id) => set({ raca: id, vagasRaca: [], escolhaRaca: '', periciasRaca: [] })

  // ---- atributos ----
  const gasto = custoCompra(f.base)
  const usadosPadrao = Object.values(f.padrao).filter((v) => v != null)

  const controleBase = (a) => {
    if (f.metodo === 'compra') {
      const v = f.base[a]
      const custoProx = (CUSTO_PONTOS[v + 1] ?? 99) - CUSTO_PONTOS[v]
      return (
        <Passo
          valor={v}
          podeMenos={v > 8} podeMais={v < 15 && gasto + custoProx <= 27}
          onMenos={() => set({ base: { ...f.base, [a]: v - 1 } })}
          onMais={() => set({ base: { ...f.base, [a]: v + 1 } })}
        />
      )
    }
    if (f.metodo === 'padrao') {
      const v = f.padrao[a]
      const livres = CONJUNTO_PADRAO.filter((x, i) => {
        const jaUsados = usadosPadrao.filter((u) => u === x).length
        const noConjunto = CONJUNTO_PADRAO.slice(0, i + 1).filter((u) => u === x).length
        return x === v || jaUsados < noConjunto
      })
      return (
        <select className="fc-sel-mini" value={v ?? ''} onChange={(e) => set({ padrao: { ...f.padrao, [a]: e.target.value ? Number(e.target.value) : null } })}>
          <option value="">—</option>
          {[...new Set(livres)].map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      )
    }
    return (
      <input
        className="fc-num" type="number" min="1" max="20" value={f.base[a]}
        onChange={(e) => set({ base: { ...f.base, [a]: Math.max(1, Math.min(20, Number(e.target.value) || 1)) } })}
      />
    )
  }

  // ---- perícias: quem já tem por outra fonte ----
  const fixas = c.pericias.fixas || []
  const de = (excluir) => [...fixas, ...f.periciasClasse, ...f.periciasRaca, ...f.periciasAntecedente].filter((x) => !excluir.includes(x))
  const proficientes = [...new Set([...fixas, ...f.periciasClasse, ...f.periciasRaca, ...f.periciasAntecedente])]

  return (
    <div className="fc-montar">
      <div className="fc-modos">
        <button type="button" className={'fc-modo' + (transferir ? ' on' : '')} onClick={() => set({ modo: 'transferir' })}>
          <small>// já tenho personagem</small>
          <strong>Passar minha ficha</strong>
          <span>Copie os números da sua ficha. O site completa o resto: Hacking, Humanidade, implantes, ataques.</span>
        </button>
        <button type="button" className={'fc-modo' + (!transferir ? ' on' : '')} onClick={() => set({ modo: 'criar' })}>
          <small>// personagem novo</small>
          <strong>Criar do zero</strong>
          <span>Compra de pontos, bônus da raça e perícias da classe, passo a passo.</span>
        </button>
      </div>

      <Bloco n={1} titulo="Identidade">
        <div className="fc-id-linha">
          <div className="fc-id-foto">
            <Foto f={f} set={set} />
            {f.foto && <button type="button" className="fc-mini-link" onClick={() => set({ foto: '' })}>tirar foto</button>}
          </div>
          <div className="fc-campos">
          <Campo rotulo="Nome do personagem" largo>
            <input value={f.nome} placeholder="Ex.: Abrobra" onChange={(e) => set({ nome: e.target.value })} />
          </Campo>
          <Campo rotulo="Jogador">
            <input value={f.jogador} onChange={(e) => set({ jogador: e.target.value })} />
          </Campo>
          <Campo rotulo="Antecedente">
            <input value={f.antecedente} placeholder="Bairro, gangue, corporação…" onChange={(e) => set({ antecedente: e.target.value })} />
          </Campo>
          </div>
        </div>

        <div className="fc-sub">Classe</div>
        <div className="fc-classes">
          {classes.map((k) => (
            <button
              key={k.id} type="button" style={{ '--cor': k.cor }}
              className={'fc-classe' + (f.classe === k.id ? ' on' : '')}
              onClick={() => trocarClasse(k.id)}
            >
              <strong>{k.titulo}</strong>
              <small>{k.meta.dado}</small>
            </button>
          ))}
        </div>

        <div className="fc-linha">
          <div className="fc-linha-item">
            <div className="fc-sub">Raça</div>
            <select className="fc-sel" value={f.raca} onChange={(e) => trocarRaca(e.target.value)}>
              {RACAS.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}
            </select>
          </div>
          <div className="fc-linha-item">
            <div className="fc-sub">Nível</div>
            <Passo
              valor={f.nivel} podeMenos={f.nivel > 1} podeMais={f.nivel < 20}
              onMenos={() => set({ nivel: f.nivel - 1 })} onMais={() => set({ nivel: f.nivel + 1 })}
            />
          </div>
        </div>

        {calc.sub && f.nivel >= calc.sub.nivelEscolha && (
          <div className="fc-raca-op">
            <Campo rotulo={calc.sub.campo}>
              <select className={'fc-sel' + (f.subclasse ? '' : ' falta')} value={f.subclasse || ''} onChange={(e) => set({ subclasse: e.target.value })}>
                <option value="">Escolha…</option>
                {calc.sub.opcoes.map((o) => <option key={o.id} value={o.nome}>{o.nome}</option>)}
              </select>
            </Campo>
          </div>
        )}

        {((!transferir && r.asi.vagas.length > 0) || r.escolha) && (
          <div className="fc-raca-op">
            {!transferir && r.asi.vagas.map((vaga, i) => {
              const outros = [...Object.keys(r.asi.fixo), ...f.vagasRaca.filter((_, j) => j !== i)]
              const opcoes = (vaga.de || ATRIBUTOS.map((a) => a.id)).filter((a) => !outros.includes(a))
              return (
                <Campo key={i} rotulo={`Bônus racial +${vaga.valor}`}>
                  <select
                    className={'fc-sel' + (f.vagasRaca[i] ? '' : ' falta')}
                    value={f.vagasRaca[i] || ''}
                    onChange={(e) => { const v = [...f.vagasRaca]; v[i] = e.target.value; set({ vagasRaca: v }) }}
                  >
                    <option value="">Escolha…</option>
                    {opcoes.map((a) => <option key={a} value={a}>{NOME_ATR[a]}</option>)}
                  </select>
                </Campo>
              )
            })}
            {r.escolha && (
              <Campo rotulo={r.escolha.rotulo} largo>
                <select className={'fc-sel' + (f.escolhaRaca ? '' : ' falta')} value={f.escolhaRaca} onChange={(e) => set({ escolhaRaca: e.target.value })}>
                  <option value="">Escolha…</option>
                  {r.escolha.opcoes.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
                </select>
              </Campo>
            )}
          </div>
        )}
        <Fundo f={f} set={set} fundo={fundo} fundo2={fundo2} setFundo={setFundo} />
      </Bloco>

      {transferir ? (
        <Bloco n={2} titulo="Atributos">
          <p className="fc-nota fc-nota-topo">Digite os valores que estão na sua ficha (já com raça e níveis). O modificador e as resistências saem sozinhos.</p>
          <div className="fc-finais">
            {ATRIBUTOS.map((a) => (
              <label key={a.id} className={'fc-final' + (c.salv.includes(a.id) ? ' salv' : '')}>
                <span>{a.nome}{c.salv.includes(a.id) && <i title="Resistência da classe">◆</i>}<Info titulo={a.nome} texto={a.desc} /></span>
                <input
                  type="number" min="1" max="30" value={f.base[a.id]}
                  onChange={(e) => set({ base: { ...f.base, [a.id]: Math.max(1, Math.min(30, Number(e.target.value) || 1)) } })}
                />
                <b>{sinal(mod(calc.valores[a.id]))}</b>
              </label>
            ))}
          </div>
        </Bloco>
      ) : (
      <Bloco
        n={2} titulo="Atributos"
        extra={f.metodo === 'compra' ? <span className={gasto === 27 ? 'ok' : gasto > 27 ? 'falta' : ''}>{27 - gasto} pontos sobrando</span> : null}
      >
        <div className="fc-abas">
          {[['compra', 'Compra de pontos'], ['padrao', 'Conjunto padrão'], ['livre', 'Rolado / livre']].map(([id, nome]) => (
            <button key={id} type="button" className={f.metodo === id ? 'on' : ''} onClick={() => set({ metodo: id })}>{nome}</button>
          ))}
          {f.metodo === 'livre' && (
            <button
              type="button" className="fc-rolar"
              onClick={() => set({ base: Object.fromEntries(ATRIBUTOS.map((a) => [a.id, rolar4d6()])) })}
            >
              ⚄ Rolar 4d6
            </button>
          )}
        </div>
        <table className="fc-atr">
          <thead>
            <tr><th>Atributo</th><th>Base</th><th>Raça</th><th title="Incremento no Valor de Habilidade">Nível</th><th>Total</th><th>Mod</th></tr>
          </thead>
          <tbody>
            {ATRIBUTOS.map((a) => {
              const inc = f.incrementos[a.id] || 0
              return (
                <tr key={a.id} className={c.salv.includes(a.id) ? 'salv' : ''}>
                  <th>
                    {a.nome}<Info titulo={a.nome} texto={a.desc} />
                    {c.salv.includes(a.id) && <i title="Resistência da classe">◆</i>}
                  </th>
                  <td>{controleBase(a.id)}</td>
                  <td className="fc-atr-raca">{calc.bonusRaca[a.id] ? '+' + calc.bonusRaca[a.id] : '—'}</td>
                  <td>
                    {calc.asiTotal > 0 ? (
                      <Passo
                        valor={inc ? '+' + inc : '0'}
                        podeMenos={inc > 0} podeMais={calc.asiUsado < calc.asiTotal && calc.valores[a.id] < 20}
                        onMenos={() => set({ incrementos: { ...f.incrementos, [a.id]: inc - 1 } })}
                        onMais={() => set({ incrementos: { ...f.incrementos, [a.id]: inc + 1 } })}
                      />
                    ) : <span className="fc-mudo">—</span>}
                  </td>
                  <td className="fc-atr-total">{calc.valores[a.id]}</td>
                  <td className="fc-atr-mod">{sinal(mod(calc.valores[a.id]))}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="fc-nota">
          ◆ = resistência da sua classe.
          {calc.asiTotal > 0
            ? ` Incrementos de nível: ${calc.asiUsado} de ${calc.asiTotal} pontos usados (troque por talento se preferir).`
            : ' Os incrementos de nível aparecem quando a classe chega no primeiro Incremento no Valor de Habilidade.'}
        </p>
      </Bloco>
      )}

      <Bloco n={3} titulo="Perícias">
        {transferir ? <PericiasLivres f={f} set={set} /> : (<>
        {fixas.length > 0 && (
          <p className="fc-nota">Já vem com a classe: <strong>{fixas.map((p) => PERICIA[p].nome).join(', ')}</strong>.</p>
        )}
        <Escolha
          titulo={`Classe (${classes.find((k) => k.id === f.classe).titulo})`} qtd={c.pericias.qtd} de={c.pericias.de}
          valor={f.periciasClasse} ocupadas={de(f.periciasClasse)} onChange={(v) => set({ periciasClasse: v })}
        />
        {r.pericias && (
          <Escolha
            titulo={`Raça: ${r.pericias.rotulo}`} qtd={r.pericias.qtd} de={r.pericias.de} opcional={r.pericias.opcional}
            valor={f.periciasRaca} ocupadas={de(f.periciasRaca)} onChange={(v) => set({ periciasRaca: v })}
          />
        )}
        <Escolha
          titulo="Antecedente (2 à escolha)" qtd={2} de={PERICIAS.map((p) => p.id)}
          valor={f.periciasAntecedente} ocupadas={de(f.periciasAntecedente)} onChange={(v) => set({ periciasAntecedente: v })}
        />
        {proficientes.length > 0 && (
          <div className="fc-escolha">
            <div className="fc-escolha-cab">
              <strong>Especialização</strong>
              <span>dobra a proficiência · só se uma característica der</span>
            </div>
            <div className="fc-chips">
              {proficientes.map((id) => {
                const on = f.especialistas.includes(id)
                return (
                  <button
                    key={id} type="button" className={'fc-chip esp' + (on ? ' on' : '')}
                    onClick={() => set({ especialistas: on ? f.especialistas.filter((x) => x !== id) : [...f.especialistas, id] })}
                  >
                    {PERICIA[id].nome}
                  </button>
                )
              })}
            </div>
          </div>
        )}
        </>)}
      </Bloco>

      <Bloco n={4} titulo="Equipamento">
        <p className="fc-nota">
          Sua classe usa armaduras {c.arm.filter((x) => x !== 'escudo').map((x) => NOME_ARM[x]).join(', ')}
          {c.arm.includes('escudo') ? ' e escudos' : ''}.
        </p>
        <div className="fc-armaduras">
          {ARMADURAS.map((a) => {
            const semProf = a.tipo && !c.arm.includes(a.tipo)
            return (
              <button
                key={a.id} type="button"
                className={'fc-armadura' + (f.armadura === a.id ? ' on' : '') + (semProf ? ' sem' : '')}
                onClick={() => set({ armadura: a.id })}
              >
                <strong>{a.nome}</strong>
                <small>
                  CA {a.base}{a.des ? ' + Des' : ''}{a.max ? ` (máx. ${a.max})` : ''}
                  {a.forca ? ` · For ${a.forca}` : ''}{a.furt ? ' · Furt. desv.' : ''}
                  {semProf ? ' · sem proficiência' : ''}
                </small>
              </button>
            )
          })}
        </div>
        <label className="fc-check">
          <input type="checkbox" checked={f.escudo} onChange={(e) => set({ escudo: e.target.checked })} />
          Escudo balístico (+2 CA){!c.arm.includes('escudo') && <em> · sua classe não tem proficiência</em>}
        </label>

        <div className="fc-sub">Armas</div>
        <div className="fc-armas">
          {ARMAS.map((a) => {
            const on = f.armas.includes(a.id)
            const p = c.armas.includes(a.cat)
            return (
              <label key={a.id} className={'fc-arma' + (on ? ' on' : '')}>
                <input
                  type="checkbox" checked={on}
                  onChange={() => set({ armas: on ? f.armas.filter((x) => x !== a.id) : [...f.armas, a.id] })}
                />
                <span>{a.nome}</span>
                <small>{a.dano}{!p && ' · sem prof.'}</small>
              </label>
            )
          })}
        </div>
      </Bloco>

      <Bloco n={5} titulo="Ajustes">
        <div className="fc-campos">
          <Campo rotulo="Bônus na CA">
            <input type="number" value={f.bonusCA} onChange={(e) => set({ bonusCA: Number(e.target.value) || 0 })} />
          </Campo>
          <Campo rotulo="Bônus na iniciativa">
            <input type="number" value={f.bonusIniciativa} onChange={(e) => set({ bonusIniciativa: Number(e.target.value) || 0 })} />
          </Campo>
          <Campo rotulo="PV máximo da sua ficha">
            <input
              type="number" min="1" value={f.pvMaxManual ?? ''} placeholder={'calculado: ' + calc.pvCalc}
              onChange={(e) => set({ pvMaxManual: e.target.value === '' ? null : Math.max(1, Number(e.target.value) || 1) })}
            />
          </Campo>
          {!r.semHumanidade && (
            <Campo rotulo="Humanidade perdida fora o cromo">
              <input type="number" min="0" value={f.humanidadePerdida} onChange={(e) => set({ humanidadePerdida: Math.max(0, Number(e.target.value) || 0) })} />
            </Campo>
          )}
          <Campo rotulo="Anotações, cromo, contatos…" largo>
            <textarea rows="4" value={f.notas} onChange={(e) => set({ notas: e.target.value })} />
          </Campo>
        </div>
        <p className="fc-nota">
          Se deixar o PV máximo em branco, o site usa a média fixa por nível (metade do dado + 1).
          {f.classe === 'solo' && ' Iniciativa Ameaçadora (Pontos de Combate) entra em “Bônus na iniciativa”.'}
        </p>
      </Bloco>

      {f.classe === 'netrunner' && (
        <Bloco n={6} titulo="Cyberdeck" extra="programas, RAM e hacks">
          <div className="fc-deck"><Deck f={f} set={set} calc={calc} /></div>
        </Bloco>
      )}
    </div>
  )
}
