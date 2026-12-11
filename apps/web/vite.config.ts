import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig(({ command }) => {
  const { OTV_PUBLIC_DIR, OTV_OUT_DIR } = process.env
  if (command === 'build' && (!OTV_PUBLIC_DIR || !OTV_OUT_DIR)) {
    throw new Error('Execute ./run build ou ./run check para compilar uma saída separada do desenvolvimento.')
  }
  return {
    plugins: [vue()],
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
