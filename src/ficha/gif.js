import { parseGIF, decompressFrames } from 'gifuct-js'
import { GIFEncoder, quantize, applyPalette } from 'gifenc'

// Monta um GIF animado da ficha: cada quadro = arte de fundo (quadro do GIF dela, ou a imagem parada)
// + a ficha por cima (capturada uma vez, com fundo transparente).
const MAX_QUADROS = 36

async function carregarImagem(src) {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = src
  await img.decode()
  return img
}

// Lê os quadros de um GIF já "montados" (cada um é a tela inteira naquele instante).
async function quadrosDoGif(src) {
  const buf = await (await fetch(src)).arrayBuffer()
  const gif = parseGIF(buf)
  const partes = decompressFrames(gif, true)
  const W = gif.lsd.width, H = gif.lsd.height
  const tela = document.createElement('canvas'); tela.width = W; tela.height = H
  const ctx = tela.getContext('2d')
  const tmp = document.createElement('canvas'); const tctx = tmp.getContext('2d')
  const saida = []
  for (const p of partes) {
    const { width: w, height: h, left, top } = p.dims
    const antes = p.disposalType === 3 ? ctx.getImageData(0, 0, W, H) : null
    tmp.width = w; tmp.height = h
    tctx.putImageData(new ImageData(p.patch, w, h), 0, 0)
    ctx.drawImage(tmp, left, top)
    const q = document.createElement('canvas'); q.width = W; q.height = H
    q.getContext('2d').drawImage(tela, 0, 0)
    saida.push({ img: q, atraso: Math.max(20, p.delay || 100) })
    if (p.disposalType === 2) ctx.clearRect(left, top, w, h)
    if (antes) ctx.putImageData(antes, 0, 0)
  }
  return saida
}

// Reduz pra no máximo MAX_QUADROS, somando os atrasos dos que pulou.
function enxugar(quadros) {
  if (quadros.length <= MAX_QUADROS) return quadros
  const passo = Math.ceil(quadros.length / MAX_QUADROS)
  const out = []
  for (let i = 0; i < quadros.length; i += passo) {
    const grupo = quadros.slice(i, i + passo)
    out.push({ img: grupo[0].img, atraso: grupo.reduce((s, q) => s + q.atraso, 0) })
  }
  return out
}

// a arte ocupa a largura do cartão no tamanho original dela e se repete pra baixo (igual ao site)
function repetir(ctx, src, x, y, w, h) {
  const dh = src.height * (w / src.width)
  for (let yy = y; yy < y + h; yy += dh) ctx.drawImage(src, x, yy, w, dh)
}

// frente: canvas da ficha com fundo transparente. cartao: retângulo da ficha dentro da frente.
export async function montarGif(frente, cartao, fundo, corFundo = '#0a0b0e') {
  let quadros = [{ img: null, atraso: 1000 }]
  if (fundo) {
    const ehGif = /^data:image\/gif/.test(fundo) || /\.gif($|\?)/i.test(fundo)
    quadros = ehGif ? enxugar(await quadrosDoGif(fundo)) : [{ img: await carregarImagem(fundo), atraso: 1000 }]
  }
  const W = frente.width, H = frente.height
  const tela = document.createElement('canvas'); tela.width = W; tela.height = H
  const ctx = tela.getContext('2d', { willReadFrequently: true })
  const enc = GIFEncoder()
  const c = 22 // canto cortado da ficha
  for (const q of quadros) {
    ctx.fillStyle = corFundo
    ctx.fillRect(0, 0, W, H)
    if (q.img) {
      ctx.save()
      const { x, y, w, h } = cartao
      ctx.beginPath()
      ctx.moveTo(x, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c); ctx.lineTo(x + w, y + h)
      ctx.lineTo(x + c, y + h); ctx.lineTo(x, y + h - c); ctx.closePath(); ctx.clip()
      repetir(ctx, q.img, x, y, w, h)
      ctx.restore()
    }
    ctx.drawImage(frente, 0, 0)
    const { data } = ctx.getImageData(0, 0, W, H)
    const paleta = quantize(data, 256)
    enc.writeFrame(applyPalette(data, paleta), W, H, { palette: paleta, delay: q.atraso })
    await new Promise((r) => setTimeout(r, 0)) // deixa a página respirar
  }
  enc.finish()
  return new Blob([enc.bytes()], { type: 'image/gif' })
}
