// Regras usadas pelo criador de ficha. Tudo aqui vem do manual (Raças, Regras de apoio
// e a seção Proficiências de cada classe). Se o manual mudar, mude aqui também.

export const ATRIBUTOS = [
  { id: 'for', nome: 'Força', abrev: 'FOR', desc: 'Força bruta: bater, carregar, arrombar e aguentar o tranco. Usada em corpo a corpo e nas perícias físicas.' },
  { id: 'des', nome: 'Destreza', abrev: 'DES', desc: 'Reflexo e mira. Usada nas armas de fogo, na CA de armadura leve, na iniciativa e pra se esquivar.' },
  { id: 'con', nome: 'Constituição', abrev: 'CON', desc: 'Saúde e resistência do corpo. Soma nos PV de cada nível e no limite de implantes.' },
  { id: 'int', nome: 'Inteligência', abrev: 'INT', desc: 'Raciocínio e estudo. Usada em Hacking, investigação e conhecimento.' },
  { id: 'sab', nome: 'Sabedoria', abrev: 'SAB', desc: 'Percepção, instinto e cabeça fria. Define a Humanidade (Sabedoria × 5).' },
  { id: 'car', nome: 'Carisma', abrev: 'CAR', desc: 'Presença e lábia. Usada pra convencer, mentir, intimidar e se apresentar.' },
]
export const NOME_ATR = Object.fromEntries(ATRIBUTOS.map((a) => [a.id, a.nome]))

// Pra criar uma perícia nova (ex.: uma de Força), é só pôr uma linha aqui.
export const PERICIAS = [
  { id: 'atletismo', nome: 'Atletismo', atr: 'for', desc: 'Correr, escalar, nadar e pular.' },
  // Perícias novas da campanha (marcadas com novo: true aparecem com a etiqueta "novo").
  { id: 'arrombamento', nome: 'Arrombamento', atr: 'for', novo: true, desc: 'Forçar porta, grade e cadeado na marra.' },
  { id: 'cromo', nome: 'Resistência de Cromo', atr: 'for', novo: true, desc: 'Aguentar sobrecarga de implante e choque de black ice.' },
  { id: 'carga', nome: 'Carga e Arrasto', atr: 'for', novo: true, desc: 'Carregar e arrastar peso: corpo, caixa, moto caída.' },
  { id: 'briga', nome: 'Briga de Rua', atr: 'for', novo: true, desc: 'Agarrar, derrubar e se soltar.' },
  { id: 'acrobacia', nome: 'Acrobacia', atr: 'des', desc: 'Equilíbrio, rolamentos e manobras ágeis.' },
  { id: 'furtividade', nome: 'Furtividade', atr: 'des', desc: 'Passar sem ser visto nem ouvido.' },
  { id: 'prestidigitacao', nome: 'Prestidigitação', atr: 'des', desc: 'Mão leve: bater carteira, esconder objeto, trocar chip sem ninguém ver.' },
  { id: 'pilotagem', nome: 'Pilotagem', atr: 'des', novo: true, desc: 'Dirigir e pilotar carro, moto, AV e drone tripulado: perseguição, fuga, manobra arriscada e não capotar.' },
  { id: 'arcanismo', nome: 'Arcanismo', atr: 'int', desc: 'Conhecimento de ocultismo, lendas e coisas estranhas.' },
  { id: 'hacking', nome: 'Hacking', atr: 'int', novo: true, desc: 'Invadir sistemas e a Rede.' },
  { id: 'historia', nome: 'História', atr: 'int', desc: 'Saber o passado da cidade, das corporações e das gangues.' },
  { id: 'investigacao', nome: 'Investigação', atr: 'int', desc: 'Achar pistas, juntar provas e deduzir o que aconteceu.' },
  { id: 'natureza', nome: 'Natureza', atr: 'int', desc: 'Clima, animais, plantas e as zonas tóxicas fora dos muros.' },
  { id: 'religiao', nome: 'Religião', atr: 'int', desc: 'Igrejas, seitas e cultos de SP 2045.' },
  { id: 'adestrar', nome: 'Adestrar Animais', atr: 'sab', desc: 'Acalmar e controlar animais.' },
  { id: 'intuicao', nome: 'Intuição', atr: 'sab', desc: 'Sacar se alguém está mentindo ou o que está sentindo.' },
  { id: 'medicina', nome: 'Medicina', atr: 'sab', desc: 'Estabilizar ferido, diagnosticar e instalar implante.' },
  { id: 'percepcao', nome: 'Percepção', atr: 'sab', desc: 'Notar o que está em volta: barulho, emboscada, detalhe escondido.' },
  { id: 'sobrevivencia', nome: 'Sobrevivência', atr: 'sab', desc: 'Rastrear, se orientar e se virar na rua ou fora da cidade.' },
  { id: 'atuacao', nome: 'Atuação', atr: 'car', desc: 'Show, discurso, música e performance.' },
  { id: 'enganacao', nome: 'Enganação', atr: 'car', desc: 'Mentir, blefar e disfarçar.' },
  { id: 'intimidacao', nome: 'Intimidação', atr: 'car', desc: 'Ameaçar e botar medo.' },
  { id: 'persuasao', nome: 'Persuasão', atr: 'car', desc: 'Convencer, negociar e fazer amizade.' },
]
export const PERICIA = Object.fromEntries(PERICIAS.map((p) => [p.id, p]))
const TODAS = PERICIAS.map((p) => p.id)

// asi.fixo: bônus fixos. asi.vagas: bônus que o jogador escolhe (de = lista, null = qualquer).
// Vagas nunca repetem atributo entre si nem com um bônus fixo.
export const RACAS = [
  {
    id: 'humano', nome: 'Humano de Rua',
    asi: { fixo: {}, vagas: [{ valor: 1, de: null }, { valor: 1, de: null }] },
    pericias: { qtd: 1, de: TODAS, rotulo: 'Versátil' },
    tracos: [
      ['Versátil', 'Uma perícia à escolha e um talento do 5e à escolha.'],
      ['Rato de Beco', 'Vantagem pra achar abrigo, comida, rota de fuga ou quem venda o que você precisa.'],
    ],
  },
  {
    id: 'corpo', nome: 'Corpo-Nato',
    asi: { fixo: { int: 2, car: 1 }, vagas: [] },
    pericias: { qtd: 2, de: ['historia', 'investigacao', 'persuasao', 'hacking'], rotulo: 'Educação de Elite' },
    tracos: [
      ['Nome de Família', '1×/sessão o sobrenome abre uma porta corporativa.'],
      ['Saúde Premium', 'Vantagem em resistências contra doença e veneno.'],
    ],
  },
  {
    id: 'nomade', nome: 'Nômade-Nato',
    asi: { fixo: { con: 2, sab: 1 }, vagas: [] },
    pericias: null,
    tracos: [
      ['Criado na Estrada', 'Proficiência com veículos terrestres e ferramentas de técnico.'],
      ['Couro Grosso', 'Resistência a fogo e frio do clima; nunca se perde fora da cidade.'],
      ['Laço de Clã', 'Nômades te dão abrigo, comida e notícias sem custo.'],
    ],
  },
  {
    id: 'exotico', nome: 'Exótico',
    asi: { fixo: { car: 2, des: 1 }, vagas: [] },
    pericias: { qtd: 1, de: ['atuacao', 'persuasao'], rotulo: 'Chama Atenção' },
    tracos: [['Chama Atenção', 'Desvantagem em Furtividade pra passar despercebido no meio de gente (sem disfarce).']],
    escolha: {
      rotulo: 'Traço Exótico',
      opcoes: [
        { id: 'felino', nome: 'Felino', txt: 'Visão no escuro 18 m, garras 1d4 cortante (acuidade), sem dano de queda até 6 m.' },
        { id: 'lupino', nome: 'Lupino', txt: 'Vantagem em Percepção por cheiro e rastrear. Mordida 1d6 perfurante.' },
        { id: 'reptil', nome: 'Réptil', txt: 'CA 13 + Des sem armadura. Prende a respiração 15 min.', caNua: 'des' },
        { id: 'aviario', nome: 'Aviário', txt: 'Queda lenta (sem dano de queda) e salto dobrado.' },
        { id: 'aquatico', nome: 'Aquático', txt: 'Respira na água e nada a 9 m.' },
      ],
    },
  },
  {
    id: 'genetico', nome: 'Genético',
    asi: { fixo: {}, vagas: [{ valor: 1, de: null }, { valor: 1, de: null }, { valor: 1, de: null }] },
    pericias: null,
    tracos: [
      ['Genes Perfeitos', '1 natural no d20: role de novo e fique com o novo.'],
      ['Sem Defeitos', 'Imune a doenças.'],
      ['Alergia a Cromo', 'Implantes custam o dobro de Humanidade e a instalação tem CD +5.'],
    ],
  },
  {
    id: 'clone', nome: 'Clone',
    asi: { fixo: { con: 2 }, vagas: [{ valor: 1, de: null }] },
    pericias: { qtd: 2, de: TODAS, rotulo: 'Memória Implantada' },
    tracos: [
      ['Sem Registro', 'Rastrear você pela Rede tem desvantagem.'],
      ['Mente Condicionada', 'Vantagem contra encantado/amedrontado; desvantagem em Intuição.'],
    ],
  },
  {
    id: 'sintetico', nome: 'Sintético',
    asi: { fixo: { int: 1 }, vagas: [{ valor: 2, de: ['for', 'des'] }] },
    pericias: null,
    semHumanidade: true,
    tracos: [
      ['Corpo de Máquina', 'Não come, bebe, respira nem dorme (4 h desligado). Imune a veneno e doença.'],
      ['Sem Humanidade', 'Nunca sofre ciberpsicose; recebe Upgrades de Chassi em vez de implantes.'],
      ['Conserto, Não Cura', 'Kit de Trauma e drogas curam só metade; a Gambiarra do Tech cura normal.'],
      ['Vulnerável a EMP', 'Res. de Con CD 13 ou atordoado até o fim do próximo turno.'],
    ],
  },
  {
    id: 'mutante', nome: 'Mutante Tóxico',
    asi: { fixo: { con: 2, for: 1 }, vagas: [] },
    pericias: null,
    tracos: [
      ['Sangue Ruim', 'Imune a envenenado; resistência a veneno e ácido.'],
      ['Cara Feia', 'Desvantagem em Persuasão com quem vive dentro dos muros, vantagem em Intimidação.'],
    ],
    escolha: {
      rotulo: 'Mutação',
      opcoes: [
        { id: 'breu', nome: 'Olhos de Breu', txt: 'Visão no escuro 36 m; desvantagem em Percepção sob sol forte.' },
        { id: 'couro', nome: 'Pele de Couro', txt: 'CA 13 + Con sem armadura.', caNua: 'con' },
        { id: 'brilho', nome: 'Brilho Radioativo', txt: '1×/descanso longo: pulso de 3 m, 2d6 radiante + envenenado (Con evita). 3d6 no 6º, 4d6 no 11º.', cd: 'con' },
      ],
    },
  },
  {
    id: 'orbital', nome: 'Orbital',
    asi: { fixo: { des: 2, int: 1 }, vagas: [] },
    pericias: { qtd: 1, de: ['hacking'], rotulo: 'Tecnologia de Ponta (ou uma ferramenta)', opcional: true },
    iniciativa: 2,
    desvResist: ['for'],
    tracos: [
      ['Gravidade Zero', 'Em gravidade baixa ou zero, move normal e tem vantagem em Acrobacia.'],
      ['Reflexos de Vazio', '+2 na iniciativa (já somado).'],
      ['Ossos de Vidro', 'Desvantagem em resistências de Força e +1d6 de dano de quedas.'],
    ],
  },
]
export const RACA = Object.fromEntries(RACAS.map((r) => [r.id, r]))

// arm: armaduras (leve, media, pesada, escudo). armas: categorias da tabela de armas.
const SIMPLES = ['pistola', 'faca']
export const CLASSES_FICHA = {
  rockerboy: { dado: 8, salv: ['des', 'car'], pericias: { qtd: 4, de: ['atuacao', 'acrobacia', 'enganacao', 'intimidacao', 'intuicao', 'percepcao', 'persuasao', 'prestidigitacao'] }, arm: ['leve'], armas: [...SIMPLES, 'smg'] },
  solo: { dado: 10, salv: ['des', 'con'], pericias: { qtd: 2, de: ['acrobacia', 'atletismo', 'furtividade', 'intimidacao', 'intuicao', 'percepcao', 'sobrevivencia'] }, arm: ['leve', 'media', 'pesada', 'escudo'], armas: [...SIMPLES, 'smg', 'espingarda', 'fuzil', 'rifle', 'lanca', 'katana'] },
  netrunner: { dado: 6, salv: ['int', 'sab'], pericias: { fixas: ['hacking'], qtd: 2, de: ['enganacao', 'furtividade', 'investigacao', 'percepcao', 'prestidigitacao'] }, arm: ['leve'], armas: [...SIMPLES, 'smg'] },
  tech: { dado: 8, salv: ['con', 'int'], pericias: { qtd: 3, de: ['atletismo', 'hacking', 'historia', 'investigacao', 'medicina', 'percepcao', 'prestidigitacao', 'sobrevivencia'] }, arm: ['leve', 'media'], armas: [...SIMPLES, 'smg', 'espingarda'] },
  medtech: { dado: 8, salv: ['con', 'sab'], pericias: { fixas: ['medicina'], qtd: 2, de: ['hacking', 'intuicao', 'investigacao', 'natureza', 'percepcao', 'persuasao'] }, arm: ['leve', 'media'], armas: [...SIMPLES, 'smg'] },
  media: { dado: 8, salv: ['sab', 'car'], pericias: { qtd: 4, de: ['enganacao', 'furtividade', 'hacking', 'historia', 'intuicao', 'investigacao', 'percepcao', 'persuasao'] }, arm: ['leve'], armas: [...SIMPLES] },
  exec: { dado: 8, salv: ['int', 'car'], pericias: { qtd: 3, de: ['enganacao', 'historia', 'intimidacao', 'intuicao', 'investigacao', 'persuasao', 'hacking'] }, arm: ['leve'], armas: [...SIMPLES, 'smg'] },
  lawman: { dado: 10, salv: ['for', 'sab'], pericias: { qtd: 3, de: ['atletismo', 'intimidacao', 'intuicao', 'investigacao', 'percepcao', 'persuasao', 'sobrevivencia'] }, arm: ['leve', 'media', 'escudo'], armas: [...SIMPLES, 'smg', 'espingarda', 'fuzil'] },
  fixer: { dado: 8, salv: ['des', 'car'], pericias: { qtd: 4, de: ['enganacao', 'furtividade', 'historia', 'intimidacao', 'intuicao', 'investigacao', 'persuasao', 'prestidigitacao'] }, arm: ['leve'], armas: [...SIMPLES, 'smg'] },
  nomad: { dado: 10, salv: ['des', 'con'], pericias: { qtd: 3, de: ['adestrar', 'atletismo', 'furtividade', 'natureza', 'percepcao', 'sobrevivencia', 'intimidacao'] }, arm: ['leve', 'media'], armas: [...SIMPLES, 'espingarda', 'fuzil', 'rifle'] },
}

export const ARMADURAS = [
  { id: 'nenhuma', nome: 'Sem armadura', base: 10, des: true, tipo: null },
  { id: 'kevlar', nome: 'Roupa reforçada (kevlar)', base: 11, des: true, tipo: 'leve' },
  { id: 'jaqueta', nome: 'Jaqueta blindada leve', base: 12, des: true, tipo: 'leve' },
  { id: 'armorjack', nome: 'Armorjack médio', base: 14, des: true, max: 2, tipo: 'media' },
  { id: 'armorjack-p', nome: 'Armorjack pesado', base: 15, des: true, max: 2, tipo: 'media', furt: true },
  { id: 'colete', nome: 'Colete tático pesado', base: 17, des: false, tipo: 'pesada', forca: 13, furt: true },
  { id: 'metalgear', nome: 'Metalgear', base: 19, des: false, tipo: 'pesada', forca: 15, furt: true },
]
export const ARMADURA = Object.fromEntries(ARMADURAS.map((a) => [a.id, a]))

// atr: 'des' (fogo), 'for' (corpo a corpo) ou 'acu' (acuidade: o maior entre For e Des).
export const ARMAS = [
  { id: 'pistola-m', nome: 'Pistola média', cat: 'pistola', dano: '1d6', tipo: 'perfurante', alc: '15/45', pente: 12, props: 'Leve, Recarga', atr: 'des' },
  { id: 'pistola-p', nome: 'Pistola pesada', cat: 'pistola', dano: '1d8', tipo: 'perfurante', alc: '15/45', pente: 8, props: 'Recarga', atr: 'des' },
  { id: 'pistola-mp', nome: 'Pistola muito pesada', cat: 'pistola', dano: '1d10', tipo: 'perfurante', alc: '15/45', pente: 8, props: 'Recarga, Pesada', atr: 'des' },
  { id: 'smg', nome: 'Submetralhadora', cat: 'smg', dano: '1d6', tipo: 'perfurante', alc: '15/45', pente: 30, props: 'Rajada, Autofogo', atr: 'des', autofogo: true },
  { id: 'espingarda', nome: 'Espingarda', cat: 'espingarda', dano: '2d6', tipo: 'perfurante', alc: '9/27', pente: 4, props: 'Duas mãos, Dispersão', atr: 'des' },
  { id: 'fuzil', nome: 'Fuzil de assalto', cat: 'fuzil', dano: '1d10', tipo: 'perfurante', alc: '45/135', pente: 25, props: 'Duas mãos, Autofogo', atr: 'des', autofogo: true },
  { id: 'rifle', nome: 'Rifle de precisão', cat: 'rifle', dano: '2d8', tipo: 'perfurante', alc: '120/360', pente: 4, props: 'Duas mãos, Pesada, Mira', atr: 'des' },
  { id: 'lanca', nome: 'Lança-granadas', cat: 'lanca', dano: 'granada', tipo: '', alc: '30/90', pente: 2, props: 'Duas mãos, Explosiva', atr: 'des' },
  { id: 'faca', nome: 'Faca / lâmina', cat: 'faca', dano: '1d4', tipo: 'cortante', alc: 'corpo a corpo', pente: null, props: 'Acuidade, Leve, Arremesso', atr: 'acu' },
  { id: 'katana', nome: 'Katana / arma pesada', cat: 'katana', dano: '1d10', tipo: 'cortante', alc: 'corpo a corpo', pente: null, props: 'Versátil (1d12)', atr: 'for' },
]
export const ARMA = Object.fromEntries(ARMAS.map((a) => [a.id, a]))

export const NOME_ARM = { leve: 'leves', media: 'médias', pesada: 'pesadas', escudo: 'escudos' }

// Compra de pontos padrão do 5e (27 pontos, valores de 8 a 15).
export const CUSTO_PONTOS = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 }
export const CONJUNTO_PADRAO = [15, 14, 13, 12, 10, 8]

export const mod = (v) => Math.floor((v - 10) / 2)
export const sinal = (n) => (n >= 0 ? '+' + n : '−' + Math.abs(n))
export const proficiencia = (nivel) => 2 + Math.floor((nivel - 1) / 4)
