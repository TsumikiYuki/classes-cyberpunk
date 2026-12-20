// Artes de fundo prontas (public/fundos). mini-*.jpg = miniatura pra escolher.
export const FUNDOS = [
  ['torres-neon', 'jpg', 'Torres neon'],
  ['rua-rosa', 'jpg', 'Rua rosa'],
  ['avenida-verde', 'jpg', 'Avenida verde'],
  ['por-do-sol', 'jpg', 'Pôr do sol'],
  ['glitch', 'jpg', 'Glitch'],
  ['lua', 'jpg', 'Lua'],
  ['fumaca-vermelha', 'jpg', 'Fumaça vermelha'],
  ['moto-amarela', 'jpg', 'Moto amarela'],
  ['cromada', 'gif', 'Cromada'],
  ['motoqueiro', 'gif', 'Motoqueiro'],
  ['chuva', 'gif', 'Chuva'],
  ['pixel-lua', 'gif', 'Pixel lua'],
].map(([id, ext, nome]) => ({ id, nome, gif: ext === 'gif', url: `fundos/${id}.${ext}`, mini: `fundos/mini-${id}.jpg` }))
