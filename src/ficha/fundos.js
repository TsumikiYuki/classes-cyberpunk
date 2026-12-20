// Arte de fundo de cada ficha. Fica no IndexedDB do navegador (cabe GIF animado e imagem grande,
// que estourariam o localStorage). Chave = id da ficha, valor = data URL.
const BANCO = 'cyberpunk-fichas'
const LOJA = 'fundos'

function abrir() {
  return new Promise((ok, erro) => {
    const req = indexedDB.open(BANCO, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(LOJA)
    req.onsuccess = () => ok(req.result)
    req.onerror = () => erro(req.error)
  })
}
async function op(modo, fn) {
  const db = await abrir()
  return new Promise((ok, erro) => {
    const tx = db.transaction(LOJA, modo)
    const req = fn(tx.objectStore(LOJA))
    tx.oncomplete = () => ok(req?.result)
    tx.onerror = () => erro(tx.error)
  })
}
export const lerFundo = (id) => op('readonly', (s) => s.get(id)).catch(() => null)
export const salvarFundo = (id, url) => op('readwrite', (s) => s.put(url, id))
export const apagarFundo = (id) => op('readwrite', (s) => s.delete(id))

const paraDataURL = (arq) => new Promise((ok, erro) => {
  const r = new FileReader()
  r.onload = () => ok(r.result)
  r.onerror = () => erro(r.error)
  r.readAsDataURL(arq)
})

// GIF fica do jeito que veio (pra continuar animado). Outras imagens são reduzidas a 1400 px.
export async function prepararFundo(arq) {
  if (arq.type === 'image/gif') {
    if (arq.size > 12 * 1024 * 1024) throw new Error('GIF grande demais (máx. 12 MB)')
    return paraDataURL(arq)
  }
  const url = URL.createObjectURL(arq)
  try {
    const img = await new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = url })
    const k = Math.min(1, 1400 / Math.max(img.width, img.height))
    const cv = document.createElement('canvas')
    cv.width = Math.round(img.width * k)
    cv.height = Math.round(img.height * k)
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height)
    return cv.toDataURL('image/jpeg', 0.88)
  } finally {
    URL.revokeObjectURL(url)
  }
}
