import { useEffect, useState } from 'react'
import { fichaNova } from './calculo.js'

// As fichas ficam salvas no navegador (localStorage). Exportar/importar gera um .json.
const CHAVE = 'cyberpunk-fichas-v1'

function ler() {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE))
    if (d && Array.isArray(d.lista) && d.lista.length) {
      return { lista: d.lista.map((f) => fichaNova(f)), atual: d.atual }
    }
  } catch { /* nada salvo ainda */ }
  const f = fichaNova()
  return { lista: [f], atual: f.id }
}

export function useFichas() {
  const [estado, setEstado] = useState(ler)
  const [cheio, setCheio] = useState(false)
  useEffect(() => {
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); setCheio(false) } catch { setCheio(true) }
  }, [estado])

  const atual = estado.lista.find((f) => f.id === estado.atual) || estado.lista[0]

  const alterar = (patch) => setEstado((e) => ({
    ...e,
    lista: e.lista.map((f) => (f.id === atual.id ? { ...f, ...(typeof patch === 'function' ? patch(f) : patch) } : f)),
  }))
  const escolher = (id) => setEstado((e) => ({ ...e, atual: id }))
  const adicionar = (dados) => {
    const f = fichaNova({ ...dados, id: undefined })
    f.id = Math.random().toString(36).slice(2, 10)
    setEstado((e) => ({ lista: [...e.lista, f], atual: f.id }))
    return f.id
  }
  const apagar = () => setEstado((e) => {
    const lista = e.lista.filter((f) => f.id !== atual.id)
    if (!lista.length) { const f = fichaNova(); return { lista: [f], atual: f.id } }
    return { lista, atual: lista[0].id }
  })

  return { lista: estado.lista, atual, alterar, escolher, adicionar, apagar, cheio }
}
