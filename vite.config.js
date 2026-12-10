import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// base './' + singlefile: o build vira um index.html que abre com dois cliques,
// sem servidor. As imagens ficam ao lado, em docs/img.
export default defineConfig({
  base: './',
  build: { outDir: 'docs' }, // pasta docs = dá pra publicar no GitHub Pages direto dela
  plugins: [react(), viteSingleFile()],
})
