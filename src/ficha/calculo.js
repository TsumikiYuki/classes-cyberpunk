import { porId, norm } from '../data/index.js'
import {
  ATRIBUTOS, PERICIAS, RACA, CLASSES_FICHA, ARMADURA, ARMA,
  CUSTO_PONTOS, mod, proficiencia,
} from '../data/ficha.js'

const ZERO = () => Object.fromEntries(ATRIBUTOS.map((a) => [a.id, 0]))

export function fichaNova(dados = {}) {
  return {
    id: Math.random().toString(36).slice(2, 10),
    nome: '', jogador: '', antecedente: '',
    modo: 'transferir', foto: '',
    classe: 'solo', raca: 'humano', nivel: 1,
    metodo: 'compra',
    base: { for: 8, des: 8, con: 8, int: 8, sab: 8, car: 8 },
    padrao: { for: null, des: null, con: null, int: null, sab: null, car: null },
    vagasRaca: [], escolhaRaca: '',
    incrementos: ZERO(),
    periciasClasse: [], periciasRaca: [], periciasAntecedente: [], especialistas: [], periciasLivres: [],
    armadura: 'jaqueta', escudo: false, bonusCA: 0,
    armas: ['pistola-p'],
    bonusIniciativa: 0, ajustePV: 0, pvMaxManual: null, pvAtual: null, humanidadePerdida: 0,
    notas: '', editados: {}, subclasse: '',
    deck: { ram: null, pv: null, calor: 0, programas: [], meus: [], notas: '' },
    cromo: [], eb: 0, inventario: [], municao: {}, contatos: [],
    condicoes: [], exaustao: 0, morte: { ok: 0, falha: 0 },
    ...dados,
  }
}

// ---------- tabela da classe (lida direto do manual) ----------
const cacheTabela = {}
export function tabelaClasse(classe) {
  if (cacheTabela[classe]) return cacheTabela[classe]
  const s = porId[classe]
  const d = document.createElement('div')
  d.innerHTML = s.html
  const t = d.querySelector('table')
  const cab = [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim())
  const linhas = [...t.querySelectorAll('tbody tr')].map((tr) => {
    const c = [...tr.querySelectorAll('td')].map((td) => td.textContent.trim())
    const extras = cab.slice(3).map((nome, i) => ({ nome, valor: c[3 + i] }))
    const caracs = c[2] && c[2] !== '—' && c[2] !== '-' ? c[2].split(/,\s*/) : []
    return { nivel: parseInt(c[0]), caracs, extras }
  })
  const toc = s.toc.map((x) => ({ ...x, n: norm(x.titulo) }))
  return (cacheTabela[classe] = { linhas, toc })
}

// ---------- subclasse (Especialização, Cena, Estilo de Run...) ----------
// No manual cada classe tem a característica "X" que escolhe a subclasse, e as seções "X: Nome" no fim,
// com as características dela (Protetor, Cliente...) na ordem em que chegam.
export function subclasses(classe) {
  const { toc } = tabelaClasse(classe)
  let campo = null
  const opcoes = []
  for (const t of toc) {
    const tit = t.titulo.replace(/\s+/g, ' ').trim()
    const m = t.nivel === 3 && tit.match(/^(.+?):\s*(.+)$/)
    if (m) { campo = m[1]; opcoes.push({ id: t.id, nome: m[2], feitos: [] }); continue }
    if (t.nivel === 3) { if (opcoes.length) break; continue }
    if (opcoes.length) opcoes[opcoes.length - 1].feitos.push({ id: t.id, nome: t.titulo.replace(/\s+/g, ' ').trim() })
  }
  if (!campo) return null
  const nivelEscolha = tabelaClasse(classe).linhas.find((l) => l.caracs.includes(campo))?.nivel ?? 3
  return { campo, opcoes, nivelEscolha }
}

// "Característica da Especialização", e também nomes curtos: "do Estilo" (Estilo de Run), "da Especialidade"
const ehDaSub = (x, campo) => {
  if (x === campo) return true
  const m = x.match(/^Característica d[aoe]s? (.+)$/i)
  return !!m && norm(campo).startsWith(norm(m[1]))
}

// O que muda ao passar pro nível n (características, proficiência, colunas da tabela)
export function ganhosDoNivel(f, n) {
  const tab = tabelaClasse(f.classe)
  const linha = tab.linhas.find((l) => l.nivel === n)
  const antes = tab.linhas.find((l) => l.nivel === n - 1)
  if (!linha) return null
  const sub = subclasses(f.classe)
  const asi = linha.caracs.some((x) => /Incremento no Valor/i.test(x))
  const escolheSub = !!sub && linha.caracs.includes(sub.campo)
  const caracs = linha.caracs.filter((x) => !/Incremento no Valor/i.test(x)).map((x) => {
    if (sub && ehDaSub(x, sub.campo)) return { nome: x, daSub: true }
    return { nome: x, link: linkCarac(x, tab.toc, f.classe) }
  })
  const extras = linha.extras.filter((e, i) => !antes || antes.extras[i]?.valor !== e.valor)
    .map((e, i) => ({ ...e, antes: antes?.extras.find((a) => a.nome === e.nome)?.valor }))
  return { linha, asi, escolheSub, sub, caracs, extras, prof: proficiencia(n), profAntes: proficiencia(n - 1) }
}

function linkCarac(nome, toc, classe) {
  const n = norm(nome.replace(/\s*\(.*\)\s*$/, ''))
  const t = toc.find((x) => x.n === n) || toc.find((x) => x.n.startsWith(n))
  return t ? `/${classe}?ir=${t.id}` : null
}

// ---------- atributos ----------
export function custoCompra(base) {
  return Object.values(base).reduce((s, v) => s + (CUSTO_PONTOS[v] ?? 99), 0)
}

export function valoresBase(f) {
  if (f.modo === 'transferir') return f.base
  if (f.metodo === 'padrao') return Object.fromEntries(ATRIBUTOS.map((a) => [a.id, f.padrao[a.id] ?? 8]))
  return f.base
}

export function bonusRaca(f) {
  const r = RACA[f.raca]
  const b = ZERO()
  if (f.modo === 'transferir') return b // a ficha já vem com os valores finais
  for (const [k, v] of Object.entries(r.asi.fixo)) b[k] += v
  r.asi.vagas.forEach((vaga, i) => { const a = f.vagasRaca[i]; if (a) b[a] += vaga.valor })
  return b
}

// ---------- cálculo da ficha inteira ----------
export function calcular(f) {
  const r = RACA[f.raca]
  const c = CLASSES_FICHA[f.classe]
  const nivel = f.nivel
  const prof = proficiencia(nivel)
  const tab = tabelaClasse(f.classe)
  const avisos = []

  const base = valoresBase(f)
  const br = bonusRaca(f)
  const valores = {}
  const transferir = f.modo === 'transferir'
  for (const a of ATRIBUTOS) {
    valores[a.id] = transferir ? base[a.id] : Math.min(20, base[a.id] + br[a.id] + (f.incrementos[a.id] || 0))
  }
  // valores de atributo editados direto na ficha valem pra todo o resto (mod, perícias, ataques)
  const ed = f.editados || {}
  for (const a of ATRIBUTOS) {
    const v = Number(ed['valor.' + a.id])
    if (ed['valor.' + a.id] != null && !Number.isNaN(v)) valores[a.id] = v
  }
  const m = Object.fromEntries(ATRIBUTOS.map((a) => [a.id, mod(valores[a.id])]))

  // incrementos de nível disponíveis (2 pontos por "Incremento no Valor de Habilidade")
  const linhasAte = tab.linhas.filter((l) => l.nivel <= nivel)
  const asiTotal = 2 * linhasAte.filter((l) => l.caracs.some((x) => /Incremento no Valor/i.test(x))).length
  const asiUsado = Object.values(f.incrementos).reduce((s, v) => s + v, 0)
  if (!transferir && asiUsado > asiTotal) avisos.push(`Você usou ${asiUsado} pontos de incremento, mas no nível ${nivel} só tem ${asiTotal}.`)

  if (!transferir && f.metodo === 'compra') {
    const gasto = custoCompra(f.base)
    if (gasto > 27) avisos.push(`Compra de pontos passou do limite: ${gasto} de 27.`)
  }
  if (!transferir) r.asi.vagas.forEach((v, i) => { if (!f.vagasRaca[i]) avisos.push(`Escolha o atributo do bônus +${v.valor} da raça.`) })
  if (r.escolha && !f.escolhaRaca) avisos.push(`Escolha o ${r.escolha.rotulo.toLowerCase()} da raça.`)

  // salvaguardas
  const salv = {}
  for (const a of ATRIBUTOS) {
    const p = c.salv.includes(a.id)
    salv[a.id] = { valor: m[a.id] + (p ? prof : 0), prof: p, desv: (r.desvResist || []).includes(a.id) }
  }

  // perícias
  const fontes = {}
  const marca = (id, fonte) => { (fontes[id] ||= []).push(fonte) }
  if (transferir) {
    f.periciasLivres.forEach((p) => marca(p, 'Ficha'))
  } else {
    ;(c.pericias.fixas || []).forEach((p) => marca(p, 'Classe'))
    f.periciasClasse.forEach((p) => marca(p, 'Classe'))
    f.periciasRaca.forEach((p) => marca(p, 'Raça'))
    f.periciasAntecedente.forEach((p) => marca(p, 'Antecedente'))
  }
  const pericias = PERICIAS.map((p) => {
    const tem = !!fontes[p.id]
    const esp = tem && f.especialistas.includes(p.id)
    // Interface do Netrunner: Hacking ganha metade do nível (pra cima) além da proficiência
    const iface = p.id === 'hacking' && f.classe === 'netrunner' ? Math.ceil(nivel / 2) : 0
    return { ...p, prof: tem, esp, fontes: fontes[p.id] || [], valor: m[p.atr] + (esp ? 2 * prof : tem ? prof : 0) + iface, iface }
  })
  if (!transferir && f.periciasClasse.length < c.pericias.qtd) avisos.push(`Faltam ${c.pericias.qtd - f.periciasClasse.length} perícia(s) da classe.`)
  if (!transferir && r.pericias && !r.pericias.opcional && f.periciasRaca.length < r.pericias.qtd)
    avisos.push(`Faltam ${r.pericias.qtd - f.periciasRaca.length} perícia(s) da raça.`)
  if (!transferir && f.periciasAntecedente.length < 2) avisos.push(`Faltam ${2 - f.periciasAntecedente.length} perícia(s) do antecedente.`)
  const repetidas = Object.entries(fontes).filter(([, v]) => v.length > 1).map(([k]) => PERICIAS.find((p) => p.id === k).nome)
  if (repetidas.length) avisos.push(`Perícia repetida (troque uma das fontes): ${repetidas.join(', ')}.`)
  const percepcao = pericias.find((p) => p.id === 'percepcao').valor

  // PV
  const medio = c.dado / 2 + 1
  const pvCalc = Math.max(1, c.dado + m.con + (nivel - 1) * Math.max(1, medio + m.con) + (Number(f.ajustePV) || 0))

  const pvMax = f.pvMaxManual > 0 ? Number(f.pvMaxManual) : pvCalc

  // CA
  const arm = ARMADURA[f.armadura]
  const traco = r.escolha?.opcoes.find((o) => o.id === f.escolhaRaca)
  let ca, caOrigem
  if (arm.id === 'nenhuma' && traco?.caNua) {
    ca = Math.max(10 + m.des, 13 + m[traco.caNua]); caOrigem = traco.nome
  } else {
    ca = arm.base + (arm.des ? (arm.max != null ? Math.min(arm.max, m.des) : m.des) : 0); caOrigem = arm.nome
  }
  if (f.escudo) ca += 2
  ca += Number(f.bonusCA) || 0
  if (arm.tipo && !c.arm.includes(arm.tipo)) avisos.push(`Sua classe não tem proficiência com armaduras ${arm.tipo === 'media' ? 'médias' : arm.tipo + 's'}.`)
  if (f.escudo && !c.arm.includes('escudo')) avisos.push('Sua classe não tem proficiência com escudos.')
  let desloc = 9
  if (arm.forca && valores.for < arm.forca) {
    desloc -= 3
    avisos.push(`${arm.nome} pede Força ${arm.forca}: deslocamento cai 3 m.`)
  }

  // armas
  const armas = f.armas.map((id) => ARMA[id]).filter(Boolean).map((a) => {
    const am = a.atr === 'acu' ? Math.max(m.for, m.des) : m[a.atr]
    const p = c.armas.includes(a.cat)
    const cdAuto = a.autofogo ? 8 + (p ? prof : 0) + m.des : null
    return { ...a, ataque: am + (p ? prof : 0), danoMod: am, prof: p, cdAuto }
  })

  // características da classe até o nível
  const vistas = new Set()
  const caracs = []
  const sub = subclasses(f.classe)
  const minhaSub = sub && sub.opcoes.find((o) => o.nome === f.subclasse)
  let iSub = 0
  for (const l of linhasAte) for (const x of l.caracs) {
    if (/Incremento no Valor/i.test(x)) continue
    if (sub && ehDaSub(x, sub.campo)) {
      // característica da subclasse: mostra o nome de verdade (Protetor, Cliente...) se já escolheu
      const feito = minhaSub?.feitos[iSub++]
      const nome = minhaSub ? (x === sub.campo ? `${sub.campo}: ${minhaSub.nome}` + (feito ? ` (${feito.nome})` : '') : feito ? feito.nome : x) : x
      caracs.push({ chave: x + l.nivel, nome, nivel: l.nivel, link: minhaSub ? `/${f.classe}?ir=${(feito || minhaSub).id}` : linkCarac(sub.campo, tab.toc, f.classe) })
      continue
    }
    const chave = x.replace(/\s*\(.*\)\s*$/, '')
    if (vistas.has(chave)) { const i = caracs.findIndex((k) => k.chave === chave); caracs[i] = { ...caracs[i], nome: x }; continue }
    vistas.add(chave)
    caracs.push({ chave, nome: x, nivel: l.nivel, link: linkCarac(x, tab.toc, f.classe) })
  }
  const extras = (tab.linhas.find((l) => l.nivel === nivel) || tab.linhas[0]).extras
  if (sub && nivel >= sub.nivelEscolha && !minhaSub) avisos.push(`Escolha a sua ${sub.campo.toLowerCase()} (nível ${sub.nivelEscolha}).`)

  const humanidadeMax = r.semHumanidade ? null : valores.sab * 5
  const implantes = Math.max(2, prof + m.con)
  // Cromo instalado: cada implante tira Humanidade (Genético perde o dobro).
  const multCromo = f.raca === 'genetico' ? 2 : 1
  const perdaCromo = (f.cromo || []).reduce((s, c) => s + (Number(c.hum) || 0) * multCromo, 0)
  const humanidadeAtual = humanidadeMax == null ? null : humanidadeMax - perdaCromo - (Number(f.humanidadePerdida) || 0)
  if ((f.cromo || []).length > implantes) avisos.push(`Cromo demais: ${f.cromo.length} implantes, mas o limite é ${implantes}.`)
  if (humanidadeAtual != null && humanidadeAtual <= 0) avisos.push('Humanidade zerada: ciberpsicose!')

  return {
    raca: r, classe: c, nivel, prof, valores, mods: m, bonusRaca: br, base,
    asiTotal, asiUsado, salv, pericias, percepcao,
    pvMax, pvCalc, transferir, dadosVida: `${nivel}d${c.dado}`, ca, caOrigem, armadura: arm, desloc,
    iniciativa: m.des + (r.iniciativa || 0) + (Number(f.bonusIniciativa) || 0),
    armas, caracs, extras, sub, minhaSub, traco, humanidadeMax, humanidadeAtual, perdaCromo, multCromo, implantes, avisos,
    cdBrilho: 8 + prof + m.con,
  }
}

// Foto do personagem: reduz pra no máximo 640 px e guarda como JPEG dentro da ficha.
export function lerFoto(arquivo) {
  return new Promise((ok, erro) => {
    const img = new Image()
    const url = URL.createObjectURL(arquivo)
    img.onload = () => {
      const max = 640
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const cv = document.createElement('canvas')
      cv.width = Math.round(img.width * k)
      cv.height = Math.round(img.height * k)
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height)
      URL.revokeObjectURL(url)
      ok(cv.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => { URL.revokeObjectURL(url); erro(new Error('imagem inválida')) }
    img.src = url
  })
}
