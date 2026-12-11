import { defineConfig } from '@playwright/test'

const { OTV_SITE, OTV_CHECK_DIR } = process.env
if (!OTV_SITE || !OTV_CHECK_DIR) throw new Error('Execute ./run check ou ./run build.')

const baseURL = 'http://127.0.0.1:4173'
export default defineConfig({
  testDir: 'tests',
  outputDir: `${OTV_CHECK_DIR}/test-results`,
  workers: 2,
  use: { baseURL, viewport: { width: 390, height: 844 } },
  webServer: {
    command: `pnpm wrangler dev --config /project/wrangler.jsonc --assets "${OTV_SITE}" --local --ip 127.0.0.1 --port 4173 --inspector-port 0 --persist-to "${OTV_CHECK_DIR}/wrangler"`,
    url: `${baseURL}/catalog.json`,
    timeout: 45_000,
  },
})
