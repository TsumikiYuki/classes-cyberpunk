import { useEffect, useMemo, useRef, useState } from 'react'
import { toJpeg, toPng } from 'html-to-image'
import { porId } from '../data/index.js'
import { useFichas } from '../ficha/guardar.js'
import { calcular } from '../ficha/calculo.js'
import Montar from '../ficha/Montar.jsx'
import Folha from '../ficha/Folha.jsx'
import '../ficha/ficha.css'

export default function Ficha() {
  const { lista, atual, alterar, escolher, adicionar, apagar, cheio } = useFichas()
  const [vista, setVista] = useState('montar')
  const [confirmar, setConfirmar] = useState(false)
  const arquivo = useRef(null)
  const imagem1 = useRef(null)
  const imagem2 = useRef(null)
  const [exportando, setExportando] = useState(null) // 'png' | 'jpg' | null
  const calc = useMemo(() => calcular(atual), [atual])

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
        // duas imagens no formato de celular, igual às telas do app: 1 = status, 2 = perícias
        for (const [n, no] of [[1, imagem1.current], [2, imagem2.current]]) {
          const url = exportando === 'png' ? await toPng(no, op) : await toJpeg(no, { ...op, quality: 0.92 })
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
    const blob = new Blob([JSON.stringify(atual, null, 2)], { type: 'application/json' })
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
      try { adicionar(JSON.parse(t)) } catch { /* arquivo inválido: ignora */ }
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
            <button type="button" onClick={() => adicionar({})}>+ Nova</button>
            <button type="button" onClick={() => adicionar({ ...atual, nome: (atual.nome || 'Ficha') + ' (cópia)' })}>Duplicar</button>
            <button type="button" className="destaque" disabled={!!exportando} onClick={() => setExportando('png')}>
              {exportando === 'png' ? 'Gerando…' : '↓ PNG'}
            </button>
            <button type="button" className="destaque" disabled={!!exportando} onClick={() => setExportando('jpg')}>
              {exportando === 'jpg' ? 'Gerando…' : '↓ JPG'}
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
        <Montar f={atual} calc={calc} set={alterar} />
        <div className="fc-folha-col">
          <Folha f={atual} calc={calc} set={alterar} />
        </div>
      </div>

      {exportando && (
        <div className="fc-export" aria-hidden="true">
          <div ref={imagem1} className="fc-export-quadro">
            <Folha f={atual} calc={calc} set={() => {}} exportar={1} />
          </div>
          <div ref={imagem2} className="fc-export-quadro">
            <Folha f={atual} calc={calc} set={() => {}} exportar={2} />
          </div>
        </div>
      )}
    </div>
  )
}
