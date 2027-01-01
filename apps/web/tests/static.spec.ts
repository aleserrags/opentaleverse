import { expect, test } from '@playwright/test'
import type { APIRequestContext, Locator, Page } from '@playwright/test'
import type { Catalog, Clip, Story } from '../src/content.generated'
import { bookPath, pageTitle, site, storyTitle } from '../src/config'

async function firstStory(request: APIRequestContext) {
  const response = await request.get('/catalog.json')
  expect(response.ok()).toBe(true)
  const catalog: Catalog = await response.json()
  const book = catalog.books[0]
  if (!book) throw new Error('Estante sem livros')
  const data = await request.get(book.story)
  expect(data.ok()).toBe(true)
  const story: Story = await data.json()
  return { catalog, story, pagePath: bookPath(book.id) }
}

test('catálogo sob demanda, URLs diretas, cabeçalhos e 404', async ({ page, request }) => {
  const { catalog, story, pagePath } = await firstStory(request)
  const traffic: string[] = []
  page.on('request', req => traffic.push(new URL(req.url()).pathname))
  const response = await page.goto('/')
  expect(response?.headers()['content-security-policy']).toContain("media-src 'self' blob:")
  expect(response?.headers()['permissions-policy']).toContain('microphone=()')
  expect(response?.headers()['x-content-type-options']).toBe('nosniff')
  await expect(page.getByRole('heading', { name: story.title, exact: true })).toBeVisible()
  expect(traffic.some(path => path.startsWith('/data/') || /\.(mp3|bin)$/.test(path))).toBe(false)
  await expect(page.getByText('Ilustração em preparação')).toHaveCount(0)
  await expect(page).toHaveTitle(pageTitle(site.pages.library.title))
  await page.locator(`a[href="${pagePath}"]`).click()
  await expect(page.getByRole('heading', { name: story.title, exact: true })).toBeVisible()
  await expect(page).toHaveTitle(pageTitle(storyTitle(story)))
  expect(traffic.filter(path => path.startsWith('/data/'))).toEqual([catalog.books[0]?.story])
  expect(traffic.some(path => /\.(mp3|bin)$/.test(path))).toBe(false)
  for (const book of catalog.books) expect((await request.get(bookPath(book.id))).status()).toBe(200)
  expect((await request.get('/media/ausente.mp3')).status()).toBe(404)
  expect((await request.get('/historia/ausente/')).status()).toBe(404)
  expect((await request.get('/catalog.json')).headers()['cache-control']).toContain('no-cache')
  expect((await request.get(catalog.books[0]!.story)).headers()['cache-control']).toContain('immutable')
})

test.describe('sem JavaScript, como chega a um robô', () => {
  test.use({ javaScriptEnabled: false })

  test('cada página tem título, descrição, URL canônica e prévia próprios', async ({ page, request }) => {
    const { catalog } = await firstStory(request)
    const pages = [
      { path: '/', title: site.pages.library.title },
      { path: site.directory, title: site.pages.directory.title },
      ...catalog.books.map(book => ({ path: bookPath(book.id), title: storyTitle(book) })),
      { path: site.privacy, title: site.pages.privacy.title },
    ]
    const descriptions = new Set<string>()
    const previews = new Map<string, string>()
    for (const { path, title } of pages) {
      await page.goto(path)
      await expect(page).toHaveTitle(pageTitle(title))
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', site.origin + path)
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title)
      descriptions.add((await page.locator('meta[name="description"]').getAttribute('content'))!)
      const image = page.locator('meta[property="og:image"]')
      await expect(image).toHaveCount(1)
      const url = new URL((await image.getAttribute('content'))!)
      expect(url.origin).toBe(site.origin)
      const file = await request.get(url.pathname)
      expect(file.status()).toBe(200)
      expect(file.headers()['content-type']).toMatch(/^image\//)
      expect(file.headers()['cache-control']).toContain('immutable')
      await expect(page.locator('meta[property="og:image:alt"]')).not.toHaveAttribute('content', '')
      // O X recorta o cartão grande em 2:1: só imagens largas o usam, e os apps leem a mesma imagem.
      const width = Number(await page.locator('meta[property="og:image:width"]').getAttribute('content'))
      const height = Number(await page.locator('meta[property="og:image:height"]').getAttribute('content'))
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', url.href)
      await expect(page.locator('meta[name="twitter:card"]'))
        .toHaveAttribute('content', width >= 1.5 * height ? 'summary_large_image' : 'summary')
      previews.set(path, url.pathname)
    }
    expect(descriptions.size).toBe(pages.length)
    expect(previews.get(site.directory)).toBe(previews.get('/'))
    expect(previews.get(site.privacy)).toBe(previews.get('/'))
  })

  test('o índice liga a home a todas as histórias em ordem alfabética', async ({ page, request }) => {
    const { catalog } = await firstStory(request)
    await page.goto('/')
    await page.getByRole('link', { name: site.pages.directory.heading, exact: true }).click()
    await expect(page).toHaveURL(site.directory)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(site.pages.directory.heading)
    await expect(page.locator('#story-index > p')).toHaveText(site.pages.directory.intro)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', site.pages.directory.description)
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', site.pages.directory.description)
    const links = page.locator('main li a')
    const sorted = [...catalog.books].sort((a, b) => a.title.localeCompare(b.title, 'en-US'))
    await expect(links.locator('[lang="en-US"]')).toHaveText(sorted.map(book => book.title))
    await expect(links.locator('.book-title-pt')).toHaveText(sorted.map(book => book.titlePt))
    await expect(links.locator('.level-badge')).toHaveText(sorted.map(book => `Nível ${book.level}`))
    expect(await links.evaluateAll(nodes => nodes.map(node => node.getAttribute('href'))))
      .toEqual(sorted.map(book => bookPath(book.id)))
    await expect(links.last()).toBeVisible()
    await expect(page.locator('main details p')).toHaveText(sorted.map(book => book.description))
    await expect(page.locator('main details[open]')).toHaveCount(0)
    const toggle = page.locator('main summary').first()
    const synopsis = page.locator('main details p').first()
    await links.first().focus()
    await page.keyboard.press('Tab')
    await expect(toggle).toBeFocused()
    await expect(toggle).toHaveAccessibleName(`Sinopse de ${sorted[0]!.titlePt}`)
    await page.keyboard.press('Enter')
    await expect(synopsis).toBeVisible()
    await expect(page.locator('main details[open]')).toHaveCount(1)
    await page.keyboard.press('Space')
    await expect(synopsis).toBeHidden()
    await expect(toggle).toBeFocused()
    await expect(page).toHaveURL(site.directory)
  })
})

test.describe('sinopses no celular', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } })

  test('a seta alterna a sinopse e o título continua abrindo o livro', async ({ page }) => {
    await page.goto(site.directory)
    await expect(page.getByRole('combobox', { name: 'Tema' })).toBeVisible()
    const row = page.locator('main li').first()
    const link = row.getByRole('link')
    const toggle = row.locator('summary')
    const synopsis = row.locator('details p')
    const arrow = (await toggle.boundingBox())!
    const title = (await link.boundingBox())!
    expect(arrow.width).toBeGreaterThanOrEqual(44)
    expect(arrow.height).toBeGreaterThanOrEqual(44)
    expect(arrow.x).toBeGreaterThanOrEqual(title.x + title.width)
    await toggle.tap()
    await expect(synopsis).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await toggle.tap()
    await expect(synopsis).toBeHidden()
    await toggle.tap()
    const path = await link.getAttribute('href')
    await link.tap()
    await expect(page).toHaveURL(path!)
    await expect(page.locator('#scene-prose')).toBeVisible()
  })
})

test('o índice no rodapé funciona com tema e atalhos por letra sem baixar o catálogo nem as capas', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('contentinfo').getByRole('link', { name: site.pages.directory.heading, exact: true }).click()
  await expect(page).toHaveURL(site.directory)
  const traffic: string[] = []
  page.on('request', req => traffic.push(new URL(req.url()).pathname))
  await page.reload()
  const theme = page.getByRole('combobox', { name: 'Tema' })
  await theme.selectOption('dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page).toHaveTitle(pageTitle(site.pages.directory.title))
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(site.pages.directory.heading)
  const letters = page.getByRole('navigation', { name: 'Ir para a letra' }).getByRole('link')
  await letters.last().click()
  await expect(page.locator('main h2').last()).toBeFocused()
  await expect(page.locator('main li a').last()).toBeVisible()
  await page.locator('main summary').last().click()
  await expect(page.locator('main details p').last()).toBeVisible()
  expect(traffic.some(path => path === site.catalog || path.startsWith('/media/') || path.startsWith('/data/'))).toBe(false)
  for (const width of [320, 768, 1366]) {
    await page.setViewportSize({ width, height: 768 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await page.locator('main li a').first().click()
  await expect(page.locator('#scene-prose')).toBeVisible()
})

test('sitemap, robots.txt e favicon acompanham o catálogo', async ({ page, request }) => {
  const { catalog } = await firstStory(request)
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.headers()['content-type']).toContain('xml')
  const locations = Array.from((await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g), match => match[1])
  const paths = ['/', site.directory, ...catalog.books.map(book => bookPath(book.id)), site.privacy]
  expect(locations).toEqual(paths.map(path => site.origin + path))
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain(`Sitemap: ${site.origin}/sitemap.xml`)
  expect(robots).not.toContain('Disallow')
  await page.goto('/')
  const icon = await page.locator('link[rel="icon"]').getAttribute('href')
  expect((await request.get(icon!)).headers()['content-type']).toContain('image/svg+xml')
})

test('página de privacidade abre por URL direta e pelo rodapé', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('contentinfo').getByRole('link', { name: 'Privacidade' }).click()
  await expect(page).toHaveURL(/\/privacidade\/$/)
  const traffic: string[] = []
  page.on('request', req => traffic.push(new URL(req.url()).pathname))
  const response = await page.reload()
  expect(response?.status()).toBe(200)
  await expect(page.getByRole('heading', { name: 'Privacidade', level: 1 })).toBeVisible()
  await expect(page).toHaveTitle(/^Privacidade/)
  await expect(page.getByRole('link', { name: site.contact })).toHaveAttribute('href', /^mailto:/)
  expect(traffic).not.toContain('/catalog.json')
})

// O leitor de e-mail não abre no teste; confere-se o que o link entregaria a ele.
async function readMailLink(link: Locator) {
  const url = new URL((await link.getAttribute('href'))!)
  return { to: url.pathname, subject: url.searchParams.get('subject'), body: url.searchParams.get('body') }
}

test.describe('contato por e-mail', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

  test('o relato de um livro leva história, página e versão, sem virar a página por baixo', async ({ page, request }) => {
    const { story, pagePath } = await firstStory(request)
    test.skip(story.scenes.length < 2, 'Exige pelo menos duas páginas')
    const number = 2
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(`${pagePath}?pagina=${number}`)
    const trigger = page.getByRole('button', { name: 'Informar um problema' })
    const dialog = page.getByRole('dialog', { name: 'Informar um problema' })
    await trigger.click()
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('listitem')).toHaveCount(7)
    const mail = await readMailLink(dialog.getByRole('link', { name: 'Erro na tradução' }))
    expect(mail.to).toBe(site.contact)
    expect(mail.subject).toBe(`[OTV Tradução] ${story.title} - Página ${number}`)
    expect(mail.body).toContain(`História: ${story.title}\r\nPágina: ${number}\r\nVersão: ${story.version}\r\nAssunto: Erro na tradução`)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

    const clipboard = () => page.evaluate(() => navigator.clipboard.readText())
    await dialog.getByRole('button', { name: 'Copiar endereço de e-mail' }).click()
    await expect.poll(clipboard).toBe(site.contact)
    await dialog.getByRole('button', { name: 'Copiar dados da página' }).click()
    await expect.poll(clipboard).toContain(`[OTV Contato] ${story.title} - Página ${number}\n`)

    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowLeft')
    await expect(page.locator('#scene-title')).toHaveAccessibleDescription(`Página ${number} de ${story.scenes.length}`)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('o rodapé abre o contato geral, que fecha pelo botão e pelo fundo', async ({ page }) => {
    await page.goto('/')
    const repository = page.getByRole('contentinfo').getByRole('link', { name: 'Código do projeto no GitHub' })
    await expect(repository).toHaveAttribute('href', site.repository)
    await expect(repository).toHaveAttribute('target', '_blank')
    const trigger = page.getByRole('contentinfo').getByRole('button', { name: 'Fale conosco' })
    const dialog = page.getByRole('dialog', { name: 'Fale conosco' })
    await trigger.click()
    await expect(dialog.getByRole('listitem')).toHaveCount(5)
    await expect(dialog.getByRole('button', { name: 'Copiar dados da página' })).toHaveCount(0)
    const mail = await readMailLink(dialog.getByRole('link', { name: 'Privacidade e dados pessoais' }))
    expect(mail.subject).toBe('[OTV Privacidade] Privacidade e dados pessoais')
    expect(mail.body).toBeNull()
    await dialog.getByRole('button', { name: 'Fechar' }).click()
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()

    await trigger.click()
    await page.mouse.click(5, 5)
    await expect(dialog).toHaveCount(0)
  })
})

async function holdRequest(page: Page, url: string) {
  let release!: () => void
  const waiting = new Promise<void>(resolve => { release = resolve })
  await page.route(url, async route => {
    await waiting
    await route.continue()
  })
  return release
}

test('a estante reserva as capas desde o HTML e libera os títulos antes das imagens', async ({ page, request }) => {
  const { catalog, story } = await firstStory(request)
  const start = await holdRequest(page, '**/assets/*.js')
  const sendCatalog = await holdRequest(page, '**/catalog.json')
  const sendCover = await holdRequest(page, catalog.books[0]!.cover!.url)
  const loading = page.getByRole('status').filter({ hasText: 'Abrindo a biblioteca…' })
  const first = page.locator('.book-cover').first()
  try {
    await page.goto('/', { waitUntil: 'commit' })
    await expect(page.locator('.boot-header')).toBeVisible()
    await expect(loading).toBeVisible()
    await expect(first).toBeInViewport()
    const initial = await first.boundingBox()
    start()
    await expect(page.getByRole('heading', { name: 'Once upon a time…' })).toBeVisible()
    await expect(loading).toBeVisible()
    await expect(page.locator('.book-card')).toHaveCount(0)
    sendCatalog()
    await expect(page.getByRole('heading', { name: story.title, exact: true })).toBeVisible()
    await expect(loading).toHaveCount(0)
    await expect(first.locator('.artwork.skeleton')).toBeVisible()
    const pending = await first.boundingBox()
    expect(pending!.width).toBe(initial!.width)
    expect(pending!.height).toBe(initial!.height)
    expect(Math.abs(pending!.y - initial!.y)).toBeLessThan(5)
    sendCover()
    await expect(first.locator('.skeleton')).toHaveCount(0)
    await expect(first.getByRole('img')).toHaveCSS('opacity', '1')
    expect(await first.boundingBox()).toEqual(pending)
  } finally {
    start()
    sendCatalog()
    sendCover()
  }
})

test('história lenta respeita movimento reduzido e libera a leitura antes da ilustração', async ({ page, request }) => {
  const { catalog, story, pagePath } = await firstStory(request)
  const sendStory = await holdRequest(page, catalog.books[0]!.story)
  const sendImage = await holdRequest(page, story.scenes[0]!.image!.url)
  const loading = page.getByRole('status').filter({ hasText: 'Abrindo história…' })
  const frame = page.locator('.scene-visual .artwork')
  const animation = () => frame.evaluate(el => getComputedStyle(el, '::before').animationName)
  try {
    await page.goto(pagePath, { waitUntil: 'domcontentloaded' })
    await expect(loading).toBeVisible()
    await expect(loading.locator('.prose')).toBeVisible()
    await expect.poll(animation).toBe('page-light')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(animation).toBe('none')
    sendStory()
    await expect(page.getByRole('heading', { name: story.title, exact: true })).toBeVisible()
    await expect(loading).toHaveCount(0)
    await expect(page.locator('#scene-prose')).toBeVisible()
    await expect(frame).toHaveClass(/skeleton/)
    const pending = await frame.boundingBox()
    sendImage()
    await expect(frame).not.toHaveClass(/skeleton/)
    await expect(frame.getByRole('img')).toHaveCSS('opacity', '1')
    expect(await frame.boundingBox()).toEqual(pending)
  } finally {
    sendStory()
    sendImage()
  }
})

for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1366, 768]] as const) {
  test(`a página permanece estável ao abrir uma história em ${width}×${height}`, async ({ page, request }) => {
    const { catalog, pagePath } = await firstStory(request)
    await page.setViewportSize({ width, height })
    const sendStory = await holdRequest(page, catalog.books[0]!.story)
    try {
      await page.goto(pagePath, { waitUntil: 'domcontentloaded' })
      await expect(page.locator('main .story-loading')).toBeVisible()
      const main = page.getByRole('main')
      const before = await main.boundingBox()
      await expect(page.getByRole('contentinfo')).not.toBeInViewport()
      sendStory()
      await expect(page.locator('#scene-prose')).toBeVisible()
      await expect(page.locator('.scene-visual img')).toHaveCSS('opacity', '1')
      expect(await main.boundingBox()).toMatchObject({ x: before!.x, width: before!.width })

      // Sem interação, a soma de todos os deslocamentos na abertura é um limite superior para o CLS.
      const shifts = await page.evaluate(() => {
        const observer = new PerformanceObserver(() => {})
        observer.observe({ type: 'layout-shift', buffered: true })
        const entries = observer.takeRecords() as (PerformanceEntry & { value: number })[]
        observer.disconnect()
        return entries.reduce((sum, entry) => sum + entry.value, 0)
      })
      expect(shifts).toBeLessThanOrEqual(0.1)
    } finally {
      sendStory()
    }
  })
}

test('estante com 300 histórias carrega capas e cartões em etapas', async ({ page, request }) => {
  const { catalog } = await firstStory(request)
  const book = catalog.books[0]!
  const cover = book.cover!
  const image = await request.get(cover.url)
  const body = await image.body()
  const books = Array.from({ length: 300 }, (_, index) => ({
    ...book,
    id: `teste-${index + 1}`,
    title: `Story ${index + 1}`,
    cover: { ...cover, url: `/media/cover-test-${index + 1}.webp` },
  }))
  const loadedCovers: string[] = []
  await page.route('**/catalog.json', route => route.fulfill({ json: { ...catalog, books } }))
  await page.route('**/media/cover-test-*.webp', route => {
    loadedCovers.push(route.request().url())
    return route.fulfill({ body, contentType: 'image/webp' })
  })
  await page.setViewportSize({ width: 390, height: 640 })
  await page.goto('/')
  const cards = page.locator('.book-card')
  await expect(page.getByText('10 de 300 histórias', { exact: true })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Nível de inglês' })).toHaveCount(0)
  await expect(cards).toHaveCount(10)
  await expect(cards.first().getByRole('img')).toHaveAttribute('loading', 'lazy')
  await expect.poll(() => loadedCovers.length).toBeGreaterThan(0)
  expect(loadedCovers.length).toBeLessThan(10)
  const progress = page.getByRole('progressbar', { name: 'Livros exibidos' })
  await expect(progress).toHaveAttribute('max', '300')
  const more = page.getByRole('button', { name: 'Mostrar mais livros' })
  await more.press('Enter')
  await expect(cards).toHaveCount(20)
  await expect(progress).toHaveAttribute('value', '20')
  await expect(cards.nth(10)).toBeFocused()
  await expect(cards.nth(10).getByRole('heading', { name: 'Story 11', exact: true })).toBeVisible()
  // A rotação mantém o lote já pedido e completa a fileira de três.
  await page.setViewportSize({ width: 768, height: 1024 })
  await expect(cards).toHaveCount(21)
  await more.click()
  await expect(cards).toHaveCount(36)
  await expect(cards.nth(21)).toBeFocused()
})

test('a estante interrompe após cinco fileiras e dispensa o botão no fim real', async ({ page, request }) => {
  const { catalog } = await firstStory(request)
  const books = Array.from({ length: 31 }, (_, i) => ({
    ...catalog.books[0]!, id: `teste-${i}`, title: `Book ${i}`,
  }))
  let total = 31
  await page.route('**/catalog.json', route => route.fulfill({ json: { ...catalog, books: books.slice(0, total) } }))
  const cards = page.locator('.book-card')
  const more = page.getByRole('button', { name: 'Mostrar mais livros' })
  await page.goto('/')
  for (const [width, columns] of [[320, 2], [768, 3], [1024, 4], [1366, 5]] as const) {
    await page.setViewportSize({ width, height: 768 })
    await expect(cards).toHaveCount(5 * columns)
    const rows = await cards.evaluateAll(nodes => new Set(nodes.map(node => node.getBoundingClientRect().top)).size)
    expect(rows).toBe(5)
  }
  for (total of [31, 30, 26, 25, 24]) {
    await page.reload()
    await expect(cards).toHaveCount(Math.min(total, 25))
    if (total > 25) {
      await expect(page.getByText(`25 de ${total} histórias`, { exact: true })).toBeVisible()
      await more.click()
      await expect(cards.nth(25)).toBeFocused()
    }
    await expect(cards).toHaveCount(total)
    await expect(more).toHaveCount(0)
    await expect(page.getByRole('progressbar')).toHaveCount(0)
  }
})

test('Voltar restaura o livro escolhido no segundo lote e a busca', async ({ page, request }) => {
  const { catalog, pagePath } = await firstStory(request)
  const story = catalog.books[0]!
  const books = Array.from({ length: 31 }, (_, i) => ({
    ...story, id: i === 14 ? story.id : `teste-${i}`, title: `Story ${i + 1}`,
  }))
  await page.route('**/catalog.json', route => route.fulfill({ json: { ...catalog, books } }))
  await page.goto('/?q=Story')
  await page.getByRole('button', { name: 'Mostrar mais livros' }).click()
  const chosen = page.locator(`a[href="${pagePath}"]`)
  await chosen.scrollIntoViewIfNeeded()
  const top = (await chosen.boundingBox())!.y
  await chosen.click()
  await expect(page.locator('#scene-prose')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('searchbox')).toHaveValue('Story')
  await expect(page.locator('.book-card')).toHaveCount(20)
  await expect(chosen).toBeFocused()
  await expect(chosen).toBeInViewport()
  expect(Math.abs((await chosen.boundingBox())!.y - top)).toBeLessThan(8)
})

test('busca filtra a estante sem diferenciar acentos e preserva o termo na URL', async ({ page, request }) => {
  const { catalog } = await firstStory(request)
  const book = catalog.books[0]!
  const books = Array.from({ length: 60 }, (_, index) => ({
    ...book,
    id: `teste-${index + 1}`,
    title: index === 41 ? 'The Brave Little Hen' : `Story ${index + 1}`,
    titlePt: index === 41 ? 'A Galinha Corajosa' : `História ${index + 1}`,
    description: index === 41 ? 'Uma galinha esperta.' : 'Um conto de teste.',
  }))
  await page.route('**/catalog.json', route => route.fulfill({ json: { ...catalog, books } }))
  await page.goto('/')
  const search = page.getByRole('searchbox', { name: 'Buscar história' })
  const cards = page.locator('.book-card')
  await expect(cards).toHaveCount(10)

  await search.fill('galinha CORAJOSA')
  await expect(cards).toHaveCount(1)
  await expect(page.getByText('1 resultado', { exact: true })).toBeVisible()
  await expect(cards.first().getByRole('heading', { name: 'The Brave Little Hen', exact: true })).toBeVisible()
  expect(new URL(page.url()).searchParams.get('q')).toBe('galinha CORAJOSA')

  await search.fill('historia 5')
  await expect(page.getByText('10 de 15 resultados', { exact: true })).toBeVisible()

  await page.reload()
  await expect(search).toHaveValue('historia 5')
  await expect(cards).toHaveCount(10)
  await page.getByRole('button', { name: 'Mostrar mais livros' }).click()
  await expect(cards).toHaveCount(15)

  await search.fill('dragão')
  await expect(cards).toHaveCount(0)
  await expect(page.getByText('Nenhuma história encontrada para “dragão”.')).toBeVisible()
  await page.getByRole('button', { name: 'Limpar busca' }).click()
  await expect(search).toBeFocused()
  await expect(cards).toHaveCount(10)
  expect(new URL(page.url()).search).toBe('')
})

test('filtro considera a estante inteira e combina o nível com a busca', async ({ page, request }) => {
  const { catalog } = await firstStory(request)
  const books = Array.from({ length: 30 }, (_, i) => ({
    ...catalog.books[0]!,
    id: `teste-${i}`,
    level: i < 25 ? 'A1' : 'B2',
    title: `Story ${i}`,
    titlePt: `História ${i}`,
    description: i === 0 || i === 29 ? 'Um pássaro azul.' : 'Um conto.',
  }))
  await page.route('**/catalog.json', route => route.fulfill({ json: { ...catalog, books } }))
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  const level = page.getByRole('combobox', { name: 'Nível de inglês' })
  await expect(level.getByRole('option')).toHaveText(['Todos os níveis', 'A1', 'B2'])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.getByRole('searchbox').fill('historia passaro')
  await expect(page.getByText('2 resultados')).toBeVisible()
  await level.selectOption('B2')
  await expect(page.getByText('1 resultado', { exact: true })).toBeVisible()
  await page.reload()
  await expect(level).toHaveValue('B2')
  await expect(page.getByRole('searchbox')).toHaveValue('historia passaro')
  const card = page.locator('.book-card')
  await expect(card).toHaveCount(1)
  await expect(card).toContainText('B2')
  await expect(card.getByRole('heading')).toHaveText('Story 29')
  await page.getByRole('searchbox').fill('Story 0')
  await page.getByRole('button', { name: 'Limpar busca' }).click()
  await expect(card).toHaveCount(5)
  await level.selectOption('')
  await expect(card).toHaveCount(10)
  expect(new URL(page.url()).search).toBe('')
})

test('a primeira capa aparece sem rolar em celular e notebook', async ({ page }) => {
  const cover = page.locator('.book-card').first().getByRole('img')
  for (const [width, height, ratio] of [[320, 640, .3], [390, 844, 1], [1366, 768, .65]] as const) {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Once upon a time…' })).toBeVisible()
    await expect(cover).toBeInViewport({ ratio })
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})

test('a tela inicial usa o tema escolhido antes de carregar o Vue, mesmo com o sistema no tema oposto', async ({ page, request }) => {
  const { pagePath } = await firstStory(request)
  const theme = page.getByRole('combobox', { name: 'Tema' })
  const root = page.locator('html')
  await page.goto('/')
  for (const [saved, system, path] of [['light', 'dark', pagePath], ['dark', 'light', '/']] as const) {
    await page.emulateMedia({ colorScheme: system })
    await theme.selectOption(saved)
    await expect(root).toHaveCSS('color-scheme', saved)
    const background = await root.evaluate(el => getComputedStyle(el).backgroundColor)
    const start = await holdRequest(page, '**/assets/*.js')
    try {
      const response = await page.goto(path, { waitUntil: 'commit' })
      expect(response?.headers()['content-security-policy']).not.toContain('unsafe-inline')
      await expect(page.locator('.boot-header')).toBeVisible()
      await expect(root).toHaveCSS('color-scheme', saved)
      await expect(root).toHaveCSS('background-color', background)
    } finally {
      start()
    }
    await expect(theme).toHaveValue(saved)
    await expect(root).toHaveCSS('background-color', background)
  }
})

test('sem acesso ao armazenamento, a tela inicial e o leitor seguem o sistema', async ({ page, request }) => {
  const { pagePath } = await firstStory(request)
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Bloqueado', 'SecurityError') } })
  })
  await page.emulateMedia({ colorScheme: 'dark' })
  const start = await holdRequest(page, '**/assets/*.js')
  const root = page.locator('html')
  let background: string
  try {
    await page.goto(pagePath, { waitUntil: 'commit' })
    await expect(page.locator('.boot-header')).toBeVisible()
    background = await root.evaluate(el => getComputedStyle(el).backgroundColor)
  } finally {
    start()
  }
  await expect(page.getByRole('combobox', { name: 'Tema' })).toHaveValue('system')
  await expect(root).toHaveCSS('color-scheme', 'dark')
  await expect(root).toHaveCSS('background-color', background)
})

test('tema acompanha o sistema e guarda a escolha entre biblioteca e leitor', async ({ page, request }) => {
  const { story, pagePath } = await firstStory(request)
  const theme = page.getByRole('combobox', { name: 'Tema' })
  const root = page.locator('html')
  await page.setViewportSize({ width: 320, height: 800 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(theme).toHaveValue('system')
  await expect(root).toHaveCSS('color-scheme', 'dark')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await theme.selectOption('light')
  await expect(root).toHaveCSS('color-scheme', 'light')
  await page.locator(`a[href="${pagePath}"]`).click()
  await expect(theme).toHaveValue('light')
  await expect(root).toHaveCSS('color-scheme', 'light')
  const paper = page.locator('.book-page')
  await expect(paper).toBeVisible()
  const lightPaper = await paper.evaluate(element => getComputedStyle(element).backgroundColor)

  await theme.selectOption('dark')
  await expect(root).toHaveCSS('color-scheme', 'dark')
  await expect(paper).not.toHaveCSS('background-color', lightPaper)
  const sentence = story.scenes[0]!.sentences[0]!
  await page.locator(`[data-sentence="${sentence.id}"] .word`).first().click()
  const help = page.getByRole('dialog')
  if (await help.getByRole('button', { name: 'Frase inteira' }).count()) {
    await help.getByRole('button', { name: 'Frase inteira' }).click()
  }
  await expect(help.getByText(sentence.pt, { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await page.emulateMedia({ colorScheme: 'light' })
  await page.reload()
  await expect(theme).toHaveValue('dark')
  await expect(root).toHaveCSS('color-scheme', 'dark')
  await theme.selectOption('system')
  await expect(root).toHaveCSS('color-scheme', 'light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(root).toHaveCSS('color-scheme', 'dark')
})

test('o selo acompanha o ícone na última linha do nome do livro', async ({ page, request }) => {
  const { catalog, story, pagePath } = await firstStory(request)
  const title = 'The Little Fox and the Friendly Rabbit'
  await page.route(catalog.books[0]!.story, route => route.fulfill({ json: { ...story, title } }))
  await page.goto(pagePath)
  const heading = page.getByRole('heading', { level: 1, name: title, exact: true })
  await expect(heading.getByRole('button')).toHaveAccessibleDescription(`Nível de inglês ${story.level}`)

  for (const width of [320, 360, 768]) {
    await page.setViewportSize({ width, height: 780 })
    const layout = await heading.evaluate(async element => {
      await document.fonts.ready
      const lines = element.querySelector('[lang="en-US"]')!.getClientRects()
      const last = lines[lines.length - 1]!
      const icon = element.querySelector('svg')!.getBoundingClientRect()
      const badge = element.querySelector('.level-badge')!.getBoundingClientRect()
      return {
        lines: lines.length,
        together: icon.top < last.bottom && badge.top < icon.bottom && badge.bottom > icon.top,
        gap: badge.left - icon.right,
        centered: Math.abs(last.left + badge.right - document.documentElement.clientWidth) < 2,
      }
    })
    expect(layout.lines).toBe(width < 768 ? 2 : 1)
    expect(layout.together).toBe(true)
    expect(layout.gap).toBeGreaterThan(0)
    expect(layout.gap).toBeLessThan(16)
    expect(layout.centered).toBe(true)
  }
})

test('título e controles centralizados, texto logo abaixo e numeração junto à navegação', async ({ page, request }) => {
  const { story, pagePath } = await firstStory(request)
  await page.goto(pagePath)
  await page.getByRole('button', { name: 'Fechar dica' }).click()
  const number = `Página 1 de ${story.scenes.length}`
  await expect(page.locator('#scene-title')).toHaveAccessibleDescription(number)
  await expect(page.locator('#scene-title')).toHaveCSS('text-align', 'center')
  await expect(page.locator('.page-nav .page-number')).toHaveText(number)
  await expect(page.locator('.narrator-play')).toHaveAccessibleName('Ouvir página')
  await expect(page.locator('.narrator-play')).toHaveText('')
  await expect(page.locator('.word').first()).toHaveAccessibleDescription(/setas.*Enter/)
  await expect(page.getByText(/numa palavra.*para ver a ajuda/)).toHaveCount(0)

  for (const width of [320, 360, 540, 768, 1280]) {
    await page.setViewportSize({ width, height: 780 })
    const layout = await page.locator('.scene-text').evaluate(async scene => {
      await document.fonts.ready
      const box = (selector: string) => scene.querySelector(selector)!.getBoundingClientRect()
      const title = box('#scene-title')
      const audio = box('.narrator')
      const play = box('.narrator-play')
      const slider = box('input[type="range"]')
      const translation = box('.translation-toggle')
      const prose = box('.prose')
      const number = box('.page-number')
      return {
        controlsCentered: Math.abs(audio.left + translation.right - prose.left - prose.right) < 2,
        together: title.bottom <= audio.top && audio.top === translation.top && audio.right < translation.left,
        gap: prose.top - Math.max(audio.bottom, translation.bottom),
        footer: prose.bottom <= number.top && number.bottom <= box('.page-turn').top,
        singleRow: play.right <= slider.left && slider.right <= box('.narrator-timeline span').left,
        height: Math.max(audio.height, translation.height),
        playWidth: play.width,
        slider: slider.width,
        label: scene.querySelector<HTMLElement>('.translation-toggle')!.innerText.trim(),
      }
    })
    expect(layout.controlsCentered).toBe(true)
    expect(layout.together).toBe(true)
    expect(layout.gap).toBeGreaterThanOrEqual(0)
    expect(layout.gap).toBeLessThan(24)
    expect(layout.footer).toBe(true)
    expect(layout.singleRow).toBe(true)
    expect(layout.height).toBeLessThanOrEqual(53)
    expect(layout.playWidth).toBeGreaterThanOrEqual(44)
    expect(layout.slider).toBeGreaterThan(width >= 768 ? 180 : 60)
    expect(layout.label).toBe(width <= 540 ? 'Traduzir' : 'Traduzir página')
  }
})

test('tradução da página intercala os idiomas e acompanha a leitura só enquanto o livro está aberto', async ({ page, request }) => {
  const { story, pagePath } = await firstStory(request)
  const scene = story.scenes[0]!
  const original = scene.sentences.map(sentence => sentence.en).join(' ')
  const prose = page.locator('#scene-prose')
  const toggle = page.locator('.translation-toggle')
  const translations = prose.locator('[lang="pt-BR"]')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(pagePath)
  await expect(toggle).toHaveAccessibleName('Traduzir página')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(translations).toHaveCount(0)
  expect(await prose.textContent()).toBe(original)

  await toggle.press('Enter')
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveAccessibleName('Ocultar tradução da página')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('note')).toBeHidden()
  if (scene.titlePt) await expect(page.locator('.title-translation')).toHaveText(scene.titlePt)
  await expect(prose.locator('[lang="en-US"]')).toHaveText(scene.sentences.map(sentence => sentence.en))
  await expect(translations).toHaveText(scene.sentences.map(sentence => sentence.pt))
  await expect(translations.first()).toHaveCSS('animation-name', 'none')
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 850 })
    await page.emulateMedia({ colorScheme: width === 768 ? 'dark' : 'light' })
    const paired = await prose.locator('.reading-sentence').evaluateAll(sentences => sentences.every(sentence => {
      const en = sentence.querySelector('[lang="en-US"]')!.getBoundingClientRect()
      const pt = sentence.querySelector('[lang="pt-BR"]')!.getBoundingClientRect()
      const next = sentence.nextElementSibling?.getBoundingClientRect()
      return en.bottom <= pt.top && pt.height > 0 && (!next || pt.bottom < next.top)
    }))
    expect(paired).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }

  const next = story.scenes[1]
  if (next) {
    await page.getByRole('button', { name: 'Próxima página' }).click()
    await expect(translations).toHaveText(next.sentences.map(sentence => sentence.pt))
    await expect(page.locator('.title-translation')).toHaveText(next.titlePt ? [next.titlePt] : [])
    await page.getByRole('button', { name: 'Página anterior' }).click()
    await expect(translations).toHaveText(scene.sentences.map(sentence => sentence.pt))
  }
  await toggle.press('Space')
  await expect(translations).toHaveCount(0)
  expect(await prose.textContent()).toBe(original)
  await toggle.click()
  await expect(translations.first()).toBeVisible()
  await page.reload()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(translations).toHaveCount(0)
})

test('leitura, tradução, áudio sob demanda e busca sem HTTP Range', async ({ page, request }) => {
  const { story, pagePath } = await firstStory(request)
  const scene = story.scenes[0]!
  const sentenceIndex = Math.max(0, scene.sentences.findIndex(sentence => sentence.words.length))
  const sentence = scene.sentences[sentenceIndex]!
  const word = sentence.words[0]
  const wordUrl = typeof word?.audio === 'string' ? word.audio : word?.audio?.url
  const audioRequests: string[] = []
  await page.route(/\/media\/.*\.(mp3|bin)$/, async route => {
    expect(route.request().headers()['range']).toBeUndefined()
    audioRequests.push(new URL(route.request().url()).pathname)
    const full = await route.fetch()
    await route.fulfill({
      status: 200,
      body: await full.body(),
      contentType: full.headers()['content-type'],
      headers: { 'accept-ranges': 'none' },
    })
  })
  await page.goto(pagePath)
  const english = page.locator(`[data-sentence="${sentence.id}"]`)
  await expect(english).toBeVisible()
  expect(await english.textContent()).toBe(sentence.en)
  await expect(page.getByRole('button', { name: 'Ouvir frase' })).toHaveCount(0)
  const text = word ? Array.from(sentence.en).slice(word.start, word.end).join('') : undefined
  const annotation = text ? english.getByRole('button', { name: text, exact: true }).first() : english.locator('.word').first()
  const help = page.getByRole('dialog')
  expect(await page.locator('.word[tabindex="0"]').count()).toBe(1)
  await annotation.focus()
  if (await page.locator('.word').count() > 1) {
    await page.keyboard.press('ArrowRight')
    await expect(annotation).not.toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(annotation).toBeFocused()
  }
  const initialScroll = await page.evaluate(() => window.scrollY)
  await page.keyboard.press('Enter')
  await expect(help).toBeFocused()
  expect(audioRequests).toEqual([])
  if (word) {
    await expect(help.getByText(word.meaning, { exact: true })).toBeVisible()
    await expect(help.getByText('Frase em inglês', { exact: true })).toHaveCount(0)
    await help.getByRole('button', { name: 'Frase inteira' }).click()
  }
  await expect(help.getByText(sentence.en, { exact: true })).toHaveAttribute('lang', 'en-US')
  await expect(help.getByText(sentence.en, { exact: true })).toBeVisible()
  await expect(help.getByText(sentence.pt, { exact: true })).toBeVisible()
  expect(await english.textContent()).toBe(sentence.en)
  if (wordUrl) {
    await help.getByRole('button', { name: 'Ouvir trecho', exact: true }).click()
    await expect.poll(() => audioRequests).toEqual([wordUrl])
  }
  await page.keyboard.press('Escape')
  await expect(help).toHaveCount(0)
  await expect(annotation).toBeFocused()
  expect(await page.evaluate(() => window.scrollY)).toBe(initialScroll)

  await page.getByRole('button', { name: 'Traduzir página' }).click()
  await page.getByRole('button', { name: 'Ouvir página' }).click()
  await expect(page.getByRole('button', { name: 'Pausar narração' })).toBeVisible()
  await expect(page.locator('.is-spoken')).not.toHaveCount(0)
  const target = scene.sentences.at(-1)!
  await page.getByRole('slider').evaluate((control, time) => {
    const slider = control as HTMLInputElement
    slider.value = String(time)
    slider.dispatchEvent(new Event('input', { bubbles: true }))
  }, target.cue!.startMs / 1000 + 0.15)
  await expect(page.locator('.is-spoken')).toHaveAttribute('data-sentence', target.id)
  await expect(page.locator('.is-spoken [lang="pt-BR"]')).toHaveText(target.pt)
  await annotation.click()
  await expect(help).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pausar narração' })).toBeVisible()
  if (word) await help.getByRole('button', { name: 'Frase inteira' }).click()
  await help.getByRole('button', { name: 'Ouvir frase', exact: true }).click()
  await expect(page.locator('.is-spoken')).toHaveAttribute('data-sentence', sentence.id)
  await expect(page.locator('.is-spoken [lang="pt-BR"]')).toHaveText(sentence.pt)
  await expect(page.getByRole('button', { name: 'Ouvir página' })).toBeVisible()
  const expectedAudio = wordUrl ? [wordUrl, scene.narration!.url] : [scene.narration!.url]
  expect(audioRequests).toEqual(expectedAudio)
  const nextScene = story.scenes[1]
  if (nextScene) {
    await page.getByRole('button', { name: 'Próxima página' }).click()
    await expect(help).toHaveCount(0)
    const heading = page.getByRole('heading', { name: nextScene.title, exact: true })
    await expect(heading).toBeFocused()
    await expect(heading.getByRole('button')).toHaveCount(nextScene.titlePt || nextScene.titleAudio ? 1 : 0)
    expect(audioRequests).toEqual(expectedAudio)
  }
})

test.describe('balões com cópia', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

  test('nome e título têm tradução, áudio sob demanda e cópia; a palavra e a frase também se copiam', async ({ page, request }) => {
    const { story, pagePath } = await firstStory(request)
    const scene = story.scenes[0]!
    const audioRequests: string[] = []
    page.on('request', req => {
      const path = new URL(req.url()).pathname
      if (/\.(mp3|bin)$/.test(path)) audioRequests.push(path)
    })
    const clipboard = () => page.evaluate(() => navigator.clipboard.readText())
    const url = (clip: Clip) => typeof clip === 'string' ? clip : clip.url
    const help = page.getByRole('dialog')
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(pagePath)
    // No topo ficam só o nome em inglês e o selo; a tradução aparece no balão.
    await expect(page.locator('.story-heading')).toHaveText(`${story.title} Nível de inglês ${story.level}`)

    for (const [level, text, translation, clip] of [
      [1, story.title, story.titlePt, story.titleAudio!],
      [2, scene.title, scene.titlePt!, scene.titleAudio!],
    ] as const) {
      const title = page.getByRole('heading', { level, name: text, exact: true }).getByRole('button')
      expect((await title.boundingBox())!.height).toBeGreaterThanOrEqual(43.5)
      const before = audioRequests.length
      await title.click()
      await expect(help).toHaveAccessibleName(text)
      await expect(help.getByText(translation, { exact: true })).toBeVisible()
      expect(audioRequests).toHaveLength(before)
      await help.getByRole('button', { name: 'Copiar título em inglês' }).click()
      await expect.poll(clipboard).toBe(text)
      await expect(help.getByRole('button', { name: 'Ouvir título devagar' })).toBeVisible()
      await help.getByRole('button', { name: 'Ouvir título', exact: true }).click()
      await expect(help.getByRole('button', { name: 'Parar título' })).toBeVisible()
      expect(audioRequests.at(-1)).toBe(url(clip))
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
      await page.keyboard.press('Escape')
      await expect(title).toBeFocused()
    }

    const sentence = scene.sentences[0]!
    const word = sentence.words[0]!
    const text = Array.from(sentence.en).slice(word.start, word.end).join('')
    await page.locator(`[data-sentence="${sentence.id}"]`).getByRole('button', { name: text, exact: true }).first().click()
    const copyText = help.getByRole('button', { name: 'Copiar trecho em inglês' })
    await copyText.click()
    await expect.poll(clipboard).toBe(text)
    await expect(help.getByRole('status').filter({ hasText: 'Texto copiado' })).toHaveCount(1)
    await help.getByRole('button', { name: 'Frase inteira' }).click()
    await help.getByRole('button', { name: 'Copiar frase em inglês' }).click()
    await expect.poll(clipboard).toBe(sentence.en)
  })

  test('sem a API de área de transferência, a cópia usa a alternativa e avisa quando falha', async ({ page, request }) => {
    const { story, pagePath } = await firstStory(request)
    // É o que acontece em HTTP pela rede local, como no ./run dev --lan.
    await page.addInitScript(() => {
      const clipboard = navigator.clipboard
      Object.defineProperty(navigator, 'clipboard', { value: undefined })
      Object.assign(window, { readCopied: () => clipboard.readText() })
    })
    await page.goto(pagePath)
    await page.getByRole('heading', { level: 1 }).getByRole('button').click()
    const copy = page.getByRole('dialog').getByRole('button', { name: 'Copiar título em inglês' })
    const error = page.getByText('Não foi possível copiar. Selecione o texto e copie.')
    await copy.press('Enter')
    await expect.poll(() => page.evaluate(() => (window as unknown as { readCopied(): Promise<string> }).readCopied()))
      .toBe(story.title)
    await expect(copy).toBeFocused()
    await expect(error).toHaveCount(0)

    await page.evaluate(() => { document.execCommand = () => false })
    await copy.press('Enter')
    await expect(error).toBeVisible()
  })
})

test('a narração só indica espera após 200 ms, sem deslocar o texto nem perder o foco', async ({ page, request }) => {
  const { story, pagePath } = await firstStory(request)
  const release = await holdRequest(page, story.scenes[0]!.narration!.url)
  const play = page.locator('.narrator-play')
  const spinner = play.locator('.audio-spinner')
  const announcement = page.getByRole('status').filter({ hasText: 'Carregando áudio…' })
  const textTop = () => page.locator('#scene-prose').evaluate(el => el.getBoundingClientRect().top + scrollY)
  try {
    await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
    await page.goto(pagePath)
    await play.focus()
    await page.evaluate(() => document.fonts.ready)
    await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    const top = await textTop()
    await play.press('Enter')
    await expect(play).toBeDisabled()
    await page.clock.runFor(199)
    await expect(spinner).toHaveCount(0)
    await expect(announcement).toHaveCount(0)
    expect(await textTop()).toBe(top)

    await page.clock.runFor(1)
    await expect(spinner).toBeVisible()
    await expect(spinner).toHaveCSS('animation-name', 'audio-spin')
    await expect(announcement).toHaveClass('visually-hidden')
    await expect(play).toBeFocused()
    expect(await textTop()).toBe(top)
    release()
    await expect(play).toHaveAccessibleName('Pausar narração')
    await expect(play).toHaveText('')
    await expect(spinner).toHaveCount(0)
    await expect(announcement).toHaveCount(0)
    expect(await textTop()).toBe(top)

    // A retomada usa o áudio em memória e cancela o temporizador antes dos 200 ms.
    await play.press('Enter')
    await expect(play).toHaveAccessibleName('Ouvir página')
    await play.press('Enter')
    await expect(play).toHaveAccessibleName('Pausar narração')
    await page.clock.runFor(300)
    await expect(spinner).toHaveCount(0)
    await expect(announcement).toHaveCount(0)
  } finally {
    release()
  }
})

test('carregar, ouvir e parar mantêm o foco, o tamanho dos botões e a posição do balão', async ({ page }) => {
  test.skip(process.env.OTV_FIXTURE !== 'yes', 'Usa os áudios da fixture editorial')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(bookPath('yellow-door'))
  await page.locator('[data-sentence="ability"]').getByRole('button', { name: 'can', exact: true }).click()
  const help = page.getByRole('dialog')
  await help.getByRole('button', { name: 'Frase inteira' }).click()
  for (const [label, url] of [['trecho', '**/media/*.bin'], ['frase', '**/media/*.mp3']] as const) {
    const release = await holdRequest(page, url)
    const button = help.getByRole('button', { name: `Ouvir ${label}`, exact: true })
    const stop = help.getByRole('button', { name: `Parar ${label}` })
    try {
      await button.focus()
      const before = await help.boundingBox()
      const size = await button.boundingBox()
      await button.press('Enter')
      await expect(button.locator('.audio-spinner')).toHaveCSS('animation-name', 'none')
      await expect(page.locator('.audio-spinner')).toHaveCount(1)
      await expect(button).toBeFocused()
      expect(await button.boundingBox()).toEqual(size)
      expect(await help.boundingBox()).toEqual(before)
      release()
      await expect(stop).toBeFocused()
      await expect(stop).toBeEnabled()
      await expect(stop).toHaveClass(/button-primary/)
      await expect(help.locator('.button-primary')).toHaveCount(1)
      await expect(page.locator('.audio-spinner')).toHaveCount(0)
      expect(await stop.boundingBox()).toEqual(size)
      expect(await help.boundingBox()).toEqual(before)

      await stop.press('Space')
      await expect(button).toBeFocused()
      await expect(help.locator('.button-primary')).toHaveCount(0)
      await expect(page.locator('.is-spoken')).toHaveCount(0)
      expect(await help.boundingBox()).toEqual(before)
    } finally {
      release()
    }
  }
})

test('o destaque acompanha o áudio do balão e some ao terminar, sem alterar a posição da página', async ({ page }) => {
  test.skip(process.env.OTV_FIXTURE !== 'yes', 'Usa as durações da fixture editorial')
  await page.setViewportSize({ width: 1280, height: 850 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto(bookPath('yellow-door'))
  const slider = page.getByRole('slider')
  await slider.press('End')
  const position = await slider.inputValue()
  const sentence = page.locator('[data-sentence="ability"]')
  await sentence.getByRole('button', { name: 'can', exact: true }).click()
  const help = page.getByRole('dialog')
  await help.getByRole('button', { name: 'Frase inteira' }).click()
  const wordButton = help.getByRole('button', { name: /^(Ouvir|Parar) trecho$/ })
  const sentenceButton = help.getByRole('button', { name: /^(Ouvir|Parar) frase$/ })
  await sentenceButton.click()
  await expect(sentenceButton).toHaveAccessibleName('Parar frase')
  await expect(sentence).toHaveClass(/is-spoken/)
  await wordButton.click()
  await expect(wordButton).toHaveAccessibleName('Parar trecho')
  await expect(sentenceButton).toHaveAccessibleName('Ouvir frase')
  await expect(sentence).not.toHaveClass(/is-spoken/)
  await expect(wordButton).toHaveAccessibleName('Ouvir trecho')

  await sentenceButton.click()
  await expect(sentenceButton).toHaveAccessibleName('Parar frase')
  await expect(sentenceButton).toHaveAccessibleName('Ouvir frase')
  await expect(page.locator('.is-spoken')).toHaveCount(0)
  await expect(slider).toHaveValue(position)
})

// O leitor usa new Audio() fora do DOM. Observe o elemento real sem simular a reprodução.
async function observeAudio(page: Page) {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      Object.assign(window, { readerAudio: this, readerStart: this.currentTime })
      return play.call(this)
    }
  })
  return () => page.evaluate(() => {
    const { readerAudio: audio, readerStart: start } = window as unknown as { readerAudio: HTMLAudioElement; readerStart: number }
    return { start, rate: audio.playbackRate, pitch: audio.preservesPitch, time: audio.currentTime, paused: audio.paused }
  })
}

test('Devagar nos balões usa o mesmo áudio, respeita o fim da frase e preserva a narração', async ({ page }) => {
  test.skip(process.env.OTV_FIXTURE !== 'yes', 'Usa as marcas de tempo da fixture editorial')
  const audio = await observeAudio(page)
  const media: string[] = []
  page.on('request', req => {
    if (/\.(mp3|bin)$/.test(req.url())) media.push(req.url())
  })
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto(bookPath('yellow-door'))
  const help = page.getByRole('dialog')
  const slider = page.getByRole('slider')
  await slider.press('End')
  const position = await slider.inputValue()
  const sentence = page.locator('[data-sentence="ability"]')
  await sentence.getByRole('button', { name: 'can', exact: true }).click()
  await help.getByRole('button', { name: 'Frase inteira' }).click()
  for (const label of ['trecho', 'frase']) {
    const normal = help.getByRole('button', { name: `Ouvir ${label}`, exact: true })
    const slow = help.getByRole('button', { name: `Ouvir ${label} devagar` })
    const left = (await normal.boundingBox())!
    const right = (await slow.boundingBox())!
    expect(left.y).toBe(right.y)
    expect(left.x + left.width).toBeLessThan(right.x)
    expect(right.height).toBeGreaterThanOrEqual(44)
    await normal.click()
    await expect(help.getByRole('button', { name: `Parar ${label}` })).toBeVisible()
    expect(await audio()).toMatchObject({ rate: 1, start: 0 })
    await slow.press('Enter')
    await expect(help.getByRole('button', { name: `Parar áudio lento: ${label}` })).toBeFocused()
    await expect(normal).toBeVisible()
    const playback = await audio()
    expect(playback.rate).toBeCloseTo(0.6)
    expect(playback.start).toBeCloseTo(0.25)
    expect(playback.pitch).toBe(true)
  }
  await expect(sentence).toHaveClass(/is-spoken/)
  await expect(sentence).not.toHaveClass(/is-spoken/, { timeout: 8000 })
  const end = await audio()
  expect(end.paused).toBe(true)
  expect(end.time).toBeGreaterThanOrEqual(2.6)
  expect(end.time).toBeLessThan(3)
  await expect(slider).toHaveValue(position)
  // A segunda frase começa aos 3 s: o avanço é relativo à marca de cada frase.
  await page.keyboard.press('Escape')
  await page.locator('[data-sentence="object"]').getByRole('button', { name: 'can', exact: true }).click()
  await help.getByRole('button', { name: 'Frase inteira' }).click()
  await help.getByRole('button', { name: 'Ouvir frase devagar' }).click()
  await expect(page.locator('.is-spoken')).toHaveAttribute('data-sentence', 'object')
  expect((await audio()).start).toBeCloseTo(3.25)
  await help.getByRole('button', { name: 'Ouvir frase', exact: true }).click()
  await expect(help.getByRole('button', { name: 'Parar frase' })).toBeVisible()
  expect(await audio()).toMatchObject({ rate: 1, start: 3 })
  await expect(slider).toHaveValue(position)
  expect(media).toHaveLength(2)
})

test('sem suporte à velocidade lenta, o áudio normal continua disponível', async ({ page, request }) => {
  const { pagePath } = await firstStory(request)
  await page.addInitScript(() => {
    Object.defineProperty(HTMLMediaElement.prototype, 'playbackRate', {
      get: () => 1,
      set: () => { throw new DOMException('Velocidade fixa', 'NotSupportedError') },
    })
  })
  await page.goto(pagePath)
  await page.getByRole('button', { name: 'Ouvir página' }).click()
  await expect(page.getByRole('button', { name: 'Pausar narração' })).toBeVisible()
  await page.locator('.english .word[id*="--entry-"]').first().click()
  await page.getByRole('button', { name: 'Frase inteira' }).click()
  await expect(page.getByRole('button', { name: /devagar/i })).toHaveCount(0)
  await page.getByRole('button', { name: 'Ouvir frase' }).click()
  await expect(page.getByRole('button', { name: 'Parar frase' })).toBeVisible()
})

test('falha de imagem ou áudio mantém a leitura disponível', async ({ page, request }) => {
  const { story, pagePath } = await firstStory(request)
  await page.route('**/media/*', route => route.fulfill({ status: 404, body: 'Ausente' }))
  await page.goto(pagePath)
  await expect(page.getByText('Imagem indisponível')).toBeVisible()
  await page.getByRole('button', { name: 'Ouvir página' }).click()
  await expect(page.getByText('O áudio está indisponível. Tente novamente.')).toBeVisible()
  await expect(page.locator('.audio-spinner')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Ouvir página' })).toBeEnabled()
  await expect(page.getByText(story.scenes[0]!.sentences[0]!.en, { exact: true })).toBeVisible()
})

test.describe('leitor com tela sensível ao toque', () => {
  test.use({ hasTouch: true, isMobile: true })

  test('Devagar funciona nos títulos e na frase sem mudar a velocidade da página', async ({ page, request }) => {
    const { pagePath } = await firstStory(request)
    const audio = await observeAudio(page)
    await page.setViewportSize({ width: 320, height: 800 })
    await page.goto(pagePath)
    for (const level of [1, 2]) {
      await page.getByRole('heading', { level }).getByRole('button').tap()
      await page.getByRole('button', { name: 'Ouvir título devagar' }).tap()
      await expect(page.getByRole('button', { name: 'Parar áudio lento: título' })).toBeVisible()
      expect((await audio()).rate).toBeCloseTo(0.6)
      expect((await audio()).start).toBeCloseTo(0.25)
      await page.getByRole('button', { name: 'Ouvir título', exact: true }).tap()
      await expect(page.getByRole('button', { name: 'Parar título' })).toBeVisible()
      expect(await audio()).toMatchObject({ rate: 1, start: 0 })
      await page.getByRole('button', { name: 'Fechar ajuda' }).tap()
    }
    await page.locator('.english .word[id*="--entry-"]').first().tap()
    await page.getByRole('button', { name: 'Frase inteira' }).tap()
    await page.getByRole('button', { name: 'Ouvir frase devagar' }).tap()
    await expect(page.getByRole('button', { name: 'Parar áudio lento: frase' })).toBeVisible()
    expect((await audio()).rate).toBeCloseTo(0.6)
    await page.getByRole('button', { name: 'Fechar ajuda' }).tap()
    await expect(page.getByRole('button', { name: /devagar/i })).toHaveCount(0)
    await page.getByRole('button', { name: 'Ouvir página' }).tap()
    await expect(page.getByRole('button', { name: 'Pausar narração' })).toBeVisible()
    expect(await audio()).toMatchObject({ rate: 1, start: 0 })
  })

  test('só a dica e a tradução aberta realçam a palavra, mesmo durante o toque que fecha o balão', async ({ page, request }) => {
    const { pagePath } = await firstStory(request)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(pagePath)
    const words = page.locator('.english .word')
    const first = words.first()
    const next = words.nth(1)
    await expect(first).toHaveClass(/is-pointed/)
    await expect(first).not.toHaveCSS('box-shadow', 'none')
    await first.tap()
    await expect(first).toHaveAttribute('aria-expanded', 'true')
    await expect(first).toHaveCSS('text-decoration-line', 'underline')

    // No click, o balão já pode ter fechado enquanto o navegador ainda aplica :active.
    // Medir só depois do tap() deixaria passar um realce de poucos milissegundos.
    const samples = await next.evaluateHandle(word => {
      const styles: string[][] = []
      function sample() {
        const { backgroundColor, boxShadow } = getComputedStyle(word)
        styles.push([backgroundColor, boxShadow])
      }
      word.addEventListener('pointerdown', sample, { once: true })
      document.addEventListener('click', sample, { once: true })
      return styles
    })
    await next.tap()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    const clear = 'rgba(0, 0, 0, 0)'
    expect(await samples.jsonValue()).toEqual([[clear, 'none'], [clear, 'none']])
    await expect(next).toHaveCSS('-webkit-tap-highlight-color', clear)
    await expect(next).toHaveCSS('box-shadow', 'none')
    await next.tap()
    await expect(next).toHaveAttribute('aria-expanded', 'true')
    await expect(next).not.toHaveCSS('box-shadow', 'none')
  })

  test('o primeiro toque em outra palavra ou título só fecha a tradução aberta', async ({ page, request }) => {
    const { pagePath } = await firstStory(request)
    const bookTitle = page.getByRole('heading', { level: 1 }).getByRole('button')
    const sceneTitle = page.getByRole('heading', { level: 2 }).getByRole('button')
    const words = page.locator('.english .word')
    const help = page.getByRole('dialog')
    for (const width of [320, 768]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto(pagePath)
      await bookTitle.tap()
      await expect(bookTitle).toHaveAttribute('aria-expanded', 'true')
      await sceneTitle.tap()
      await expect(help).toHaveCount(0)
      await sceneTitle.tap()
      await expect(sceneTitle).toHaveAttribute('aria-expanded', 'true')
      await words.first().tap()
      await expect(help).toHaveCount(0)

      await words.first().tap()
      await expect(words.first()).toHaveAttribute('aria-expanded', 'true')
      const scroll = await page.evaluate(() => window.scrollY)
      await words.nth(1).tap()
      await expect(help).toHaveCount(0)
      await expect(page.locator('.word[aria-expanded="true"]')).toHaveCount(0)
      expect(await page.evaluate(() => window.scrollY)).toBe(scroll)
      await words.nth(1).tap()
      await expect(words.nth(1)).toHaveAttribute('aria-expanded', 'true')
      await words.nth(1).tap()
      await expect(help).toHaveCount(0)
    }
  })

  test('com o balão aberto, os controles da página funcionam no primeiro toque', async ({ page, request }) => {
    const { pagePath } = await firstStory(request)
    await page.goto(pagePath)
    const title = page.getByRole('heading', { level: 1 }).getByRole('button')
    const help = page.getByRole('dialog')
    await title.tap()
    await expect(help).toBeVisible()
    await page.getByRole('button', { name: 'Traduzir página' }).tap()
    await expect(help).toHaveCount(0)
    await expect(page.locator('.sentence-translation').first()).toBeVisible()
    await title.tap()
    await expect(help).toBeVisible()
    await page.getByRole('button', { name: 'Ouvir página' }).tap()
    await expect(help).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Pausar narração' })).toBeVisible()
  })

  test('a dica mostra o ícone de tradução e diz Toque mesmo em telas estreitas', async ({ page, request }) => {
    const { pagePath } = await firstStory(request)
    await page.goto(pagePath)
    const tip = page.getByRole('note')
    await expect(tip).toHaveText('Toque numa palavra para traduzir.')
    for (const width of [320, 360, 390, 412]) {
      await page.setViewportSize({ width, height: 800 })
      await expect(tip.locator(':scope > svg')).toBeVisible()
      await expect(tip.getByRole('button', { name: 'Fechar dica' })).toHaveCSS('width', '44px')
      expect(await tip.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    }
  })

  test('os atalhos abrem e fecham por toque, sem abrir os créditos', async ({ page, request }) => {
    const { pagePath } = await firstStory(request)
    await page.goto(pagePath)
    const shortcuts = page.locator('.shortcuts')
    const toggle = shortcuts.getByText('Atalhos de teclado', { exact: true })
    for (const width of [320, 768]) {
      await page.setViewportSize({ width, height: 800 })
      await expect(toggle).toBeVisible()
      await expect(shortcuts.locator('dl')).toBeHidden()
      await toggle.tap()
      await expect(page.locator('.credits')).toHaveJSProperty('open', false)
      await expect(shortcuts.getByText('Virar página')).toBeVisible()
      await expect(shortcuts.getByText('Primeira ou última palavra')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      await toggle.tap()
      await expect(shortcuts.locator('dl')).toBeHidden()
    }
  })
})

test('atalhos e créditos começam recolhidos e abrem de forma independente', async ({ page, request }) => {
  const { pagePath } = await firstStory(request)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(pagePath)
  const shortcuts = page.locator('.shortcuts')
  const toggle = shortcuts.getByText('Atalhos de teclado', { exact: true })
  const credits = page.locator('.credits')
  await expect(page.getByRole('note')).toHaveText('Clique numa palavra para traduzir')
  await expect(shortcuts.locator('dl')).toBeHidden()
  await expect(credits).toHaveJSProperty('open', false)
  await credits.getByText('Créditos da história').click()
  await toggle.press('Enter')
  await expect(shortcuts.locator('dl')).toBeVisible()
  await expect(shortcuts.locator('kbd')).toHaveText(['←', '→', 'Tab', '←', '→', 'Enter', 'Esc', 'Home', 'End'])
  await expect(credits).toHaveJSProperty('open', true)
  await toggle.press('Space')
  await expect(shortcuts.locator('dl')).toBeHidden()
  await expect(credits).toHaveJSProperty('open', true)
})

test('setas viram uma página por vez e respeitam os limites do livro', async ({ page, request }) => {
  const { story, pagePath } = await firstStory(request)
  test.skip(story.scenes.length < 2, 'Exige pelo menos duas páginas')
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(pagePath)
  const heading = page.locator('#scene-title')
  const toggle = page.getByText('Atalhos de teclado', { exact: true })
  await expect(heading).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(heading).toHaveAccessibleDescription(`Página 1 de ${story.scenes.length}`)
  await page.keyboard.press('ArrowRight')
  await expect(heading).toBeFocused()
  await expect(heading).toHaveAccessibleDescription(`Página 2 de ${story.scenes.length}`)
  await expect(page.getByRole('note')).toBeHidden()
  await expect(toggle).toBeVisible()
  await heading.dispatchEvent('keydown', { key: 'ArrowLeft', repeat: true })
  await expect(heading).toHaveAccessibleDescription(`Página 2 de ${story.scenes.length}`)
  await page.keyboard.press('ArrowLeft')
  await expect(heading).toHaveAccessibleDescription(`Página 1 de ${story.scenes.length}`)
  await page.locator('.scene-steps button').last().click()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('link', { name: 'Voltar à estante' })).toBeVisible()
  await expect(toggle).toBeVisible()
  await expect(page.locator('.shortcuts')).toHaveJSProperty('open', false)
})

test('a página aberta fica no endereço, sobrevive à atualização e não enche o histórico', async ({ page, request }) => {
  const { story, pagePath } = await firstStory(request)
  const total = story.scenes.length
  test.skip(total < 2, 'Exige pelo menos duas páginas')
  const address = () => {
    const url = new URL(page.url())
    return url.pathname + url.search
  }
  const expectPage = async (number: number) => {
    await expect(page.locator('#scene-title')).toHaveAccessibleDescription(`Página ${number} de ${total}`)
    await expect.poll(address).toBe(number === 1 ? pagePath : `${pagePath}?pagina=${number}`)
  }

  await page.goto('/')
  await page.locator(`a[href="${pagePath}"]`).click()
  await expectPage(1)
  await page.getByRole('button', { name: 'Próxima página' }).click()
  await expectPage(2)
  await page.reload()
  await expectPage(2)
  await page.getByRole('button', { name: 'Anterior' }).click()
  await expectPage(1)
  await page.locator('.scene-steps button').last().click()
  await expectPage(total)

  // Virar páginas não empilha histórico: um só Voltar sai do livro.
  await page.goBack()
  await expect.poll(address).toBe('/')

  // Um endereço direto abre na página pedida, e um valor inválido abre na primeira.
  await page.goto(`${pagePath}?pagina=${total}`)
  await expectPage(total)
  for (const invalid of ['0', '1', `${total + 1}`, '1.5', 'abc', '']) {
    await page.goto(`${pagePath}?pagina=${invalid}`)
    await expectPage(1)
  }
})

test('as setas respeitam controles, palavras e balão; Esc volta à palavra e depois ao título', async ({ page, request }) => {
  const { story, pagePath } = await firstStory(request)
  await page.goto(pagePath)
  const heading = page.locator('#scene-title')
  const words = page.locator('.word')
  const slider = page.getByRole('slider')
  await page.getByRole('combobox', { name: 'Tema' }).press('ArrowRight')
  await slider.press('ArrowRight')
  await expect(slider).toHaveValue('0.01')
  await expect(heading).toHaveAccessibleDescription(`Página 1 de ${story.scenes.length}`)
  await page.getByRole('button', { name: 'Fechar dica' }).press('Enter')
  await expect(words.first()).toBeFocused()
  // Eventos sintéticos permitem conferir Alt+seta sem acionar o histórico do navegador.
  const preserved = await words.first().evaluate(word =>
    ['altKey', 'ctrlKey', 'metaKey', 'shiftKey'].every(modifier =>
      word.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', [modifier]: true, bubbles: true, cancelable: true }))))
  expect(preserved).toBe(true)
  await page.keyboard.press('End')
  await expect(words.last()).toBeFocused()
  await page.keyboard.press('Home')
  await expect(words.first()).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(words.nth(1)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(words.nth(1)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(heading).toBeFocused()
  await expect(heading).toHaveAccessibleDescription(`Página 1 de ${story.scenes.length}`)
  if (story.scenes.length > 1) {
    await page.keyboard.press('ArrowRight')
    await expect(heading).toHaveAccessibleDescription(`Página 2 de ${story.scenes.length}`)
  }
})

test('dica de toque aponta para a primeira palavra, some no primeiro uso e não guarda nada', async ({ page, request }) => {
  const { story, pagePath } = await firstStory(request)
  const first = story.scenes[0]!.sentences[0]!
  const sentence = page.locator(`[data-sentence="${first.id}"]`)
  const firstWord = page.locator('.english .word').first()
  const tip = page.getByRole('note')
  const textTop = () => page.locator('#scene-prose').evaluate(element => element.getBoundingClientRect().top + window.scrollY)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(pagePath)
  await expect(tip).toContainText(/(Toque|Clique) numa palavra para traduzir/)
  await expect(tip).toBeVisible()
  // O destaque marca só o que o toque traduz (palavra ou expressão), nunca a frase inteira.
  await expect(page.locator('.is-pointed')).toHaveCount(1)
  await expect(firstWord).toHaveClass(/is-pointed/)
  await expect(sentence).not.toHaveClass(/is-pointed/)
  // Mede depois da animação de entrada, que encolhe o balão e mudaria a leitura conforme o momento.
  await tip.evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished)))
  const arrow = await tip.evaluate((element) => {
    const balloon = element.getBoundingClientRect()
    const word = document.querySelector('.english .word')!.getBoundingClientRect()
    return {
      x: parseFloat(getComputedStyle(element).getPropertyValue('--tip-x')),
      word: word.left + word.width / 2 - balloon.left,
      width: balloon.width,
      gap: balloon.top - word.bottom,
    }
  })
  expect(arrow.gap).toBeGreaterThan(0)
  expect(arrow.gap).toBeLessThan(20)
  expect(arrow.x).toBeGreaterThanOrEqual(20)
  expect(arrow.x).toBeLessThanOrEqual(arrow.width - 20)
  expect(Math.abs(arrow.x - Math.min(Math.max(arrow.word, 20), arrow.width - 20))).toBeLessThan(1)

  // Fechar o balão não mexe no texto e devolve o foco à primeira palavra.
  const before = await textTop()
  await page.getByRole('button', { name: 'Fechar dica' }).click()
  await expect(tip).toBeHidden()
  await expect(page.locator('.is-pointed')).toHaveCount(0)
  expect(await textTop()).toBe(before)
  await expect(page.locator('.word[tabindex="0"]')).toBeFocused()

  // Nada é guardado: a dica volta ao reabrir o livro e some no primeiro toque numa palavra.
  await page.reload()
  await expect(tip).toBeVisible()
  const opened = await textTop()
  await sentence.locator('.word').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(tip).toBeHidden()
  await expect(page.locator('.is-pointed')).toHaveCount(0)
  expect(await textTop()).toBe(opened)
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0)
  await page.reload()
  await expect(tip).toBeVisible()

  // Virar a página também encerra a dica, que não aparece nas outras páginas.
  if (story.scenes[1]) {
    await page.getByRole('button', { name: 'Próxima página' }).click()
    await expect(tip).toHaveCount(0)
    await page.getByRole('button', { name: 'Anterior' }).click()
    await expect(tip).toBeHidden()
  }

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(tip).toHaveCSS('animation-name', 'none')
})

test('balão contextual sem reflow em celular, tablet e desktop', async ({ page }) => {
  test.skip(process.env.OTV_FIXTURE !== 'yes', 'Usa texto da fixture editorial')
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 850 })
    await page.goto(bookPath('yellow-door'))
    const english = page.locator('[data-sentence="ability"]')
    await expect(english).toBeVisible()
    const illustration = await page.getByRole('img', { name: 'Círculo de teste' }).boundingBox()
    const heading = page.getByRole('heading', { name: 'A Yellow Door', exact: true })
    const headingBox = await heading.boundingBox()
    expect(illustration!.y + illustration!.height).toBeLessThan(headingBox!.y)
    const help = page.getByRole('dialog')
    const title = heading.getByRole('button', { name: 'A Yellow Door', exact: true })
    await expect(title).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByText('Uma porta amarela', { exact: true })).toHaveCount(0)
    await title.focus()
    await page.keyboard.press('Enter')
    await expect(help).toBeFocused()
    await expect(help.getByText('Uma porta amarela', { exact: true })).toBeVisible()
    await expect(help.getByRole('button', { name: 'Frase inteira' })).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(help).toHaveCount(0)
    await expect(title).toBeFocused()
    const lineCount = await english.evaluate((element) => {
      const range = document.createRange()
      range.selectNodeContents(element)
      return new Set(Array.from(range.getClientRects(), rect => Math.round(rect.top))).size
    })
    if (width === 320) expect(lineCount).toBeGreaterThan(1)
    const before = await english.boundingBox()
    await english.getByRole('button', { name: 'can', exact: true }).click()
    await expect(help.getByText('consigo', { exact: true })).toBeVisible()
    const after = await english.boundingBox()
    expect(after?.height).toBe(before?.height)
    expect(after?.width).toBe(before?.width)
    await help.getByRole('button', { name: 'Frase inteira' }).click()
    await expect(help.getByText('“Eu sei construir uma casa”, diz Jo.', { exact: false })).toBeVisible()
    const bubble = (await help.boundingBox())!
    expect(bubble.x).toBeGreaterThanOrEqual(0)
    expect(bubble.x + bubble.width).toBeLessThanOrEqual(width)
    const noun = page.locator('[data-sentence="object"]').getByRole('button', { name: 'can', exact: true })
    await noun.hover()
    await expect(noun).toHaveCSS('box-shadow', 'none')
    await noun.click()
    await expect(help).toHaveCount(0)
    await noun.click()
    await expect(help.getByText('lata', { exact: true })).toBeVisible()
    await expect(help.getByText('Jo tem uma lata de tinta.', { exact: true })).toHaveCount(0)
    await help.getByRole('button', { name: 'Fechar ajuda' }).click()

    const phrase = english.getByRole('button', { name: 'build a house', exact: true })
    await phrase.scrollIntoViewIfNeeded()
    const lastWord = await phrase.evaluate(element => {
      const text = element.firstChild!
      const range = document.createRange()
      range.setStart(text, text.textContent!.indexOf('house'))
      range.setEnd(text, text.textContent!.length)
      const rect = range.getBoundingClientRect()
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
    })
    await page.mouse.click(lastWord.x, lastWord.y)
    await expect(help).toHaveAccessibleName('build a house')
    await expect(help.getByText('construir uma casa', { exact: true })).toBeVisible()
    await page.getByText('Página 1 de 2', { exact: true }).click()
    await expect(help).toHaveCount(0)

    await english.getByRole('button', { name: "It's", exact: true }).click()
    await expect(help).toHaveAccessibleName("It's")
    await expect(help.getByText("It's next to a very big yellow door.", { exact: false })).toBeVisible()
    await expect(help.getByText('“Eu sei construir uma casa”, diz Jo.', { exact: false })).toBeVisible()
    await expect(help.getByRole('button', { name: 'Ouvir trecho' })).toHaveCount(0)
    await expect(english).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})
