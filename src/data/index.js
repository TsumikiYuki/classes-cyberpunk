import dados from './conteudo.json'
import { CORES } from './classes.js'

export const capa = dados.capa
export const secoes = dados.secoes.map((s) => ({ ...s, cor: CORES[s.id] || '#f3e600', classe: !!CORES[s.id] }))
export const porId = Object.fromEntries(secoes.map((s) => [s.id, s]))
export const intro = porId['introducao']
export const classes = secoes.filter((s) => s.classe)
export const base = secoes.filter((s) => !s.classe && s.id !== 'introducao')

// Índice de busca. "x" = texto do bloco, "t" = título do bloco.
export const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
export const indice = dados.busca
  .filter((b) => b.s !== 'introducao' || b.x)
  .map((b) => ({ ...b, nt: norm(b.t), nx: norm(b.x), cor: CORES[b.s] || '#f3e600' }))
