import { useEffect, useRef, useState } from 'react'

// Qualquer número da ficha: clique pra digitar outro valor (item mágico, cromo, bônus da mestra…).
// O valor digitado fica por cima do automático; apague e dê Enter pra voltar ao automático.
export default function Editavel({ valor, editado, salvar, exportar, rotulo, className = '' }) {
  const [editando, setEditando] = useState(false)
  const [texto, setTexto] = useState('')
  const campo = useRef(null)

  useEffect(() => { if (editando) campo.current?.select() }, [editando])

  if (exportar) return <span className={className}>{valor}</span>

  const confirmar = () => {
    setEditando(false)
    const t = texto.trim()
    salvar(t === '' ? null : t)
  }

  if (editando) {
    return (
      <input
        ref={campo} className={'edt-campo ' + className} value={texto} aria-label={'Editar ' + (rotulo || 'valor')}
        size={Math.max(2, texto.length + 1)}
        onChange={(e) => setTexto(e.target.value)} onBlur={confirmar}
        onKeyDown={(e) => {
          if (e.key === 'Enter') confirmar()
          if (e.key === 'Escape') setEditando(false)
        }}
      />
    )
  }
  return (
    <span
      role="button" tabIndex={0} className={'edt ' + (editado ? 'editado ' : '') + className}
      title={editado ? 'Editado à mão. Clique, apague e dê Enter pra voltar ao automático.' : 'Clique pra editar'}
      onClick={() => { setTexto(String(valor)); setEditando(true) }}
      onKeyDown={(e) => { if (e.key === 'Enter') { setTexto(String(valor)); setEditando(true) } }}
    >
      {valor}
    </span>
  )
}
