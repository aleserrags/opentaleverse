// O Studio lê o mesmo JSON para gerar o HTML de cada página no build.
import metadata from './site.json' with { type: 'json' }

export const site = {
  ...metadata,
  catalog: '/catalog.json',
  directory: '/historias/',
  icon: '/favicon.svg',
  privacy: '/privacidade/',
  owner: 'Alexandre Serra',
  contact: 'opentaleverse@gmail.com',
  repository: 'https://github.com/aleserrags/opentaleverse',
}

/** Os filtros da caixa de entrada separam as mensagens por “OTV <marcador>” no assunto. */
export function mailLink(tag: string, subject: string, body: string[] = []) {
  const query = [`subject=${encodeURIComponent(`[OTV ${tag}] ${subject}`)}`]
  if (body.length) query.push(`body=${encodeURIComponent(body.join('\r\n'))}`)
  return `mailto:${site.contact}?${query.join('&')}`
}

export function bookPath(id: string) {
  return `/historia/${id}/`
}

export function pageTitle(title: string) {
  return `${title} · ${site.name}`
}

export function storyTitle(book: { titlePt: string }) {
  return site.pages.story.title.replace('{titlePt}', () => book.titlePt)
}
