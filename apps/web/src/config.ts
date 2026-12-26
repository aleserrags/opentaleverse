// O Studio lê o mesmo JSON para gerar o HTML de cada página no build.
import metadata from './site.json' with { type: 'json' }

export const site = {
  ...metadata,
  catalog: '/catalog.json',
  directory: '/historias/',
  icon: '/favicon.svg',
  privacy: '/privacidade/',
  owner: 'Alexandre Serra',
  contact: 'https://github.com/aleserrags/opentaleverse',
  contactLabel: 'github.com/aleserrags/opentaleverse',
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
