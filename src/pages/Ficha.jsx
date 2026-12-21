import { useEffect, useMemo, useRef, useState } from 'react'
import { toCanvas, toJpeg, toPng } from 'html-to-image'
import { montarGif } from '../ficha/gif.js'
import { porId } from '../data/index.js'
import { useFichas } from '../ficha/guardar.js'
import { calcular } from '../ficha/calculo.js'
import { lerFundo, salvarFundo, apagarFundo } from '../ficha/fundos.js'
import Montar from '../ficha/Montar.jsx'
import Folha from '../ficha/Folha.jsx'
import SubirNivel from '../ficha/SubirNivel.jsx'
import '../ficha/ficha.css'

export default function Ficha() {
  const { lista, atual, alterar, escolher, adicionar, apagar, cheio } = useFichas()
  const [vista, setVista] = useState('montar')
  const [subindo, setSubindo] = useState(false)
  const [confirmar, setConfirmar] = useState(false)
  const arquivo = useRef(null)
  const imagens = useRef([])
  // imagens pra baixar: 1 = status, 2 = perícias e ataques, 3 = cyberdeck (só Netrunner)
  const partes = atual.classe === 'netrunner' ? [1, 2, 3] : [1, 2]
  const fundoDa = (n) => (n === 1 ? fundo : fundo2 || fundo)
  const [exportando, setExportando] = useState(null) // 'png' | 'jpg' | null
  const calc = useMemo(() => calcular(atual), [atual])

  // arte de fundo da ficha aberta (fica no IndexedDB)
  // parte 1 = status/atributos, parte 2 = perícias pra baixo (null = mesma arte da parte 1)
  const [fundo, setFundoEstado] = useState(null)
  const [fundo2, setFundo2Estado] = useState(null)
  useEffect(() => {
    let vivo = true
    setFundoEstado(null); setFundo2Estado(null)
    lerFundo(atual.id).then((u) => vivo && setFundoEstado(u || null))
    lerFundo(atual.id + ':2').then((u) => vivo && setFundo2Estado(u || null))
    return () => { vivo = false }
  }, [atual.id])
  const guardar = (chave, url) => (url ? salvarFundo(chave, url) : apagarFundo(chave)).catch(() => {})
  const setFundo = (url, parte = 1) => {
    if (parte === 2) { setFundo2Estado(url); guardar(atual.id + ':2', url); return }
    setFundoEstado(url); guardar(atual.id, url)
    if (!url) { setFundo2Estado(null); guardar(atual.id + ':2', null) }
  }
  const copiarFundos = (id) => {
    if (fundo) salvarFundo(id, fundo).catch(() => {})
    if (fundo2) salvarFundo(id + ':2', fundo2).catch(() => {})
  }

  useEffect(() => {
    document.title = 'Criador de ficha · Cyberpunk RED → D&D 5e'
    window.scrollTo(0, 0)
  }, [])
  useEffect(() => setConfirmar(false), [atual.id])

  // Salvar como imagem: monta uma cópia da ficha fora da tela, com largura fixa, e fotografa.
  useEffect(() => {
    if (!exportando) return
    let vivo = true
    const quadro = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    ;(async () => {
      try {
        await document.fonts.ready
        await quadro()
        const op = { pixelRatio: 2, backgroundColor: '#0a0b0e', cacheBust: true }
        // imagens no formato de celular, igual às telas do app (2, ou 3 com o cyberdeck do Netrunner)
        for (const n of partes) {
          const no = imagens.current[n]
          let url
          if (exportando === 'gif') {
            // ficha capturada sem a arte (transparente) e a arte animada embaixo, quadro a quadro
            const frente = await toCanvas(no, { pixelRatio: 1, cacheBust: true })
            const r0 = no.getBoundingClientRect()
            const r1 = no.querySelector('.fh').getBoundingClientRect()
            const blob = await montarGif(frente, { x: r1.left - r0.left, y: r1.top - r0.top, w: r1.width, h: r1.height }, fundoDa(n))
            url = URL.createObjectURL(blob)
            setTimeout(() => URL.revokeObjectURL(url), 10000)
          } else {
            url = exportando === 'png' ? await toPng(no, op) : await toJpeg(no, { ...op, quality: 0.92 })
          }
          const a = document.createElement('a')
          a.href = url
          a.download = `${nomeArquivo()}-${n}.${exportando}`
          a.click()
          await new Promise((r) => setTimeout(r, 400))
        }
      } catch (e) {
        console.error('Não deu pra gerar a imagem', e)
      } finally {
        if (vivo) setExportando(null)
      }
    })()
    return () => { vivo = false }
  }, [exportando])

  const nomeArquivo = () => (atual.nome || 'ficha').replace(/[^\w\-À-ÿ ]/g, '').trim().replace(/\s+/g, '-') || 'ficha'

  const exportar = () => {
    const blob = new Blob([JSON.stringify(fundo ? { ...atual, fundo, ...(fundo2 ? { fundo2 } : {}) } : atual, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = nomeArquivo() + '.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const importar = (e) => {
    const arq = e.target.files[0]
    if (!arq) return
    arq.text().then((t) => {
      try {
        const { fundo: arte, fundo2: arte2, ...dados } = JSON.parse(t)
        const nova = adicionar(dados)
        if (arte && nova) salvarFundo(nova, arte).then(() => setFundoEstado(arte)).catch(() => {})
        if (arte2 && nova) salvarFundo(nova + ':2', arte2).then(() => setFundo2Estado(arte2)).catch(() => {})
      } catch { /* arquivo inválido: ignora */ }
    })
    e.target.value = ''
  }

  return (
    <div className="fc-pagina" style={{ '--cor': porId[atual.classe].cor }}>
      <header className="fc-topo">
        <div>
          <div className="sobretitulo">// Ferramenta</div>
          <h1>Criador de ficha</h1>
          <p className="fc-lede">Já tem personagem? Passe os números da sua ficha e o site completa o que é novo da campanha. Personagem novo? Monte do zero. Tudo fica salvo neste navegador.</p>
        </div>
        <div className="fc-arquivos">
          <select className="fc-sel" value={atual.id} onChange={(e) => escolher(e.target.value)} aria-label="Ficha aberta">
            {lista.map((x) => (
              <option key={x.id} value={x.id}>{x.nome || 'Sem nome'} · {porId[x.classe].titulo} {x.nivel}</option>
            ))}
          </select>
          <div className="fc-botoes">
            <button type="button" className="sobe" disabled={atual.nivel >= 20} onClick={() => setSubindo(true)}>▲ Subir de nível</button>
            <button type="button" onClick={() => adicionar({})}>+ Nova</button>
            <button type="button" onClick={() => { const id = adicionar({ ...atual, nome: (atual.nome || 'Ficha') + ' (cópia)' }); copiarFundos(id) }}>Duplicar</button>
            <button type="button" className="destaque" disabled={!!exportando} onClick={() => setExportando('png')}>
              {exportando === 'png' ? 'Gerando…' : '↓ PNG'}
            </button>
            <button type="button" className="destaque" disabled={!!exportando} onClick={() => setExportando('jpg')}>
              {exportando === 'jpg' ? 'Gerando…' : '↓ JPG'}
            </button>
            <button type="button" className="destaque" disabled={!!exportando} onClick={() => setExportando('gif')} title="Com a arte de fundo animada, se for GIF">
              {exportando === 'gif' ? 'Gerando…' : '↓ GIF'}
            </button>
            <button type="button" onClick={exportar}>Exportar</button>
            <button type="button" onClick={() => arquivo.current.click()}>Importar</button>
            <button type="button" onClick={() => window.print()}>Imprimir</button>
            <button
              type="button" className={'perigo' + (confirmar ? ' armado' : '')}
              onClick={() => (confirmar ? (apagar(), setConfirmar(false)) : setConfirmar(true))}
              onBlur={() => setConfirmar(false)}
            >
              {confirmar ? 'Apagar mesmo?' : 'Apagar'}
            </button>
            <input ref={arquivo} type="file" accept=".json,application/json" hidden onChange={importar} />
          </div>
        </div>
      </header>

      {cheio && <p className="fc-cheio">O navegador ficou sem espaço pra salvar (fotos demais?). Exporte as fichas ou tire algumas fotos.</p>}

      <div className="fc-trocar" role="tablist">
        <button type="button" role="tab" aria-selected={vista === 'montar'} className={vista === 'montar' ? 'on' : ''} onClick={() => setVista('montar')}>Montar</button>
        <button type="button" role="tab" aria-selected={vista === 'ficha'} className={vista === 'ficha' ? 'on' : ''} onClick={() => setVista('ficha')}>
          Ficha {calc.avisos.length > 0 && <i>{calc.avisos.length}</i>}
        </button>
      </div>

      <div className={'fc-corpo vista-' + vista}>
        <Montar f={atual} calc={calc} set={alterar} fundo={fundo} fundo2={fundo2} setFundo={setFundo} />
        <div className="fc-folha-col">
          <Folha f={atual} calc={calc} set={alterar} fundo={fundo} fundo2={fundo2} />
        </div>
      </div>

      {subindo && <SubirNivel f={atual} calc={calc} set={alterar} fechar={() => setSubindo(false)} />}

      {exportando && (
        <div className="fc-export" aria-hidden="true">
          {partes.map((n) => (
            <div key={n} ref={(el) => { imagens.current[n] = el }} className={'fc-export-quadro' + (exportando === 'gif' ? ' gif' : '')}>
              <Folha f={atual} calc={calc} set={() => {}} exportar={n} total={partes.length} fundo={fundoDa(n)} semArte={exportando === 'gif'} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
