import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// Botãozinho (i): passa o mouse ou toca pra ver a explicação.
// O balão vai pra fora da ficha (portal) pra nunca ficar cortado.
export default function Info({ titulo, texto }) {
  const [aberto, setAberto] = useState(false)
  const [pos, setPos] = useState(null)
  const ref = useRef(null)

  useLayoutEffect(() => {
    if (!aberto) return
    const r = ref.current.getBoundingClientRect()
    const larg = 260
    const left = Math.max(8, Math.min(window.innerWidth - larg - 8, r.left + r.width / 2 - larg / 2))
    const embaixo = r.bottom + 140 < window.innerHeight
    setPos({ left, top: embaixo ? r.bottom + 8 : undefined, bottom: embaixo ? undefined : window.innerHeight - r.top + 8, larg })
  }, [aberto])

  const parar = (e) => { e.stopPropagation(); e.preventDefault() }

  return (
    <span
      ref={ref} className={'info' + (aberto ? ' aberto' : '')} role="button" tabIndex={0}
      aria-label={'O que é ' + titulo}
      onClick={(e) => { parar(e); setAberto((a) => !a) }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { parar(e); setAberto((a) => !a) } if (e.key === 'Escape') setAberto(false) }}
      onMouseEnter={() => setAberto(true)} onMouseLeave={() => setAberto(false)} onBlur={() => setAberto(false)}
    >
      i
      {aberto && pos && createPortal(
        <span className="info-balao" role="tooltip" style={{ left: pos.left, top: pos.top, bottom: pos.bottom, width: pos.larg }}>
          <b>{titulo}</b>
          {texto}
        </span>,
        document.body,
      )}
    </span>
  )
}
