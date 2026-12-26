import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig(({ command }) => {
  const { OTV_PUBLIC_DIR, OTV_OUT_DIR } = process.env
  if (command === 'build' && (!OTV_PUBLIC_DIR || !OTV_OUT_DIR)) {
    throw new Error('Execute ./run build ou ./run check para compilar uma saída separada do desenvolvimento.')
  }
  return {
    plugins: [
      vue(),
      {
        // No build, o Studio faz a mesma escolha ao gerar o HTML de cada rota.
        name: 'loading-screen',
        apply: 'serve',
        transformIndexHtml(html, { originalUrl }) {
          const path = originalUrl?.split('?')[0]
          if (path === '/historias/' || path === '/historias') {
            const directory = readFileSync(new URL('../../.content/story-index.html', import.meta.url), 'utf8')
            return html.replace('<!-- loading -->', () => directory)
          }
          const screen = path === '/' ? 'shelf' : path?.startsWith('/historia/') ? 'story' : undefined
          if (!screen) return html
          const fragment = readFileSync(new URL(`./src/loading/${screen}.html`, import.meta.url), 'utf8')
          return html.replace('<!-- loading -->', () => fragment)
        },
      },
    ],
    publicDir: OTV_PUBLIC_DIR ?? fileURLToPath(new URL('../../.content', import.meta.url)),
    build: {
      outDir: OTV_OUT_DIR,
      emptyOutDir: false,
      rollupOptions: {
        output: {
          hashCharacters: 'hex',
          entryFileNames: 'assets/[name]-[hash:16].js',
          assetFileNames: 'assets/[name]-[hash:16][extname]',
        },
      },
    },
  }
})
