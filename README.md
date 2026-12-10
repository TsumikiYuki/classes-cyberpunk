# Manual de Classes: Cyberpunk RED → D&D 5e

Site do documento "Os 10 Papéis como Classes" (raças, regras de apoio e as 10 classes).

## Abrir
Dê dois cliques em **ABRA-O-SITE.html** (ou abra `docs/index.html`). Não precisa de servidor.

## Buscar
`Ctrl K` ou `/` em qualquer página. A busca ignora acentos e acha raças, características, programas, invenções e linhas de tabela.

## Mudar o texto
O texto vem do .docx. Se o documento mudar:
1. `pandoc documento.docx -t html5 --extract-media=midia -o doc.html`
2. `python3 ferramentas/converter.py doc.html midia src/data/conteudo.json public/img`
3. `npm install` (só na primeira vez) e `npm run build`

Cores e ordem das classes: `src/data/classes.js`. Visual: `src/styles.css`.

## GitHub Pages
O build sai em `docs/`. No repositório: Settings → Pages → Deploy from branch → `main` / `docs`.
