<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Catalog, Story } from './content.generated'
import Icon from './Icon.vue'
import Library from './Library.vue'
import Privacy from './Privacy.vue'
import Reader from './Reader.vue'
import { pageTitle, site, storyTitle } from './config'
import { theme } from './theme'

const catalog = ref<Catalog>()
const story = ref<Story>()
const loading = ref(true)
const error = ref('')
const route = /^\/historia\/([a-z0-9-]+)\/?$/.exec(location.pathname)
const bookId = route?.[1]
const privacy = /^\/privacidade\/?$/.test(location.pathname)

async function getJson<T extends Catalog | Story>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Arquivo indisponível')
  }
  const data: T = await response.json()
  if (data.schemaVersion !== 1) throw new Error('Versão de conteúdo incompatível')
  return data
}

async function load() {
  error.value = ''
  loading.value = true
  // Numa história, o título do HTML gerado no build vale até os dados chegarem.
  if (!bookId) document.title = pageTitle(site.pages[privacy ? 'privacy' : 'library'].title)
  try {
    if (privacy) return
    if (location.pathname !== '/' && !bookId) {
      error.value = 'Página não encontrada.'
      return
    }
    catalog.value = await getJson<Catalog>(site.catalog)
    if (!bookId) return
    const entry = catalog.value.books.find((book) => book.id === bookId)
    if (!entry) {
      error.value = 'Este livro não está na estante.'
      return
    }
    const book = await getJson<Story>(entry.story)
    if (book.id !== bookId) throw new Error('Livro incompatível com o catálogo')
    story.value = book
    document.title = pageTitle(storyTitle(book))
  } catch {
    error.value = 'A biblioteca não abriu desta vez.'
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <a class="skip-link" href="#principal">Pular para o conteúdo</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="brand" href="/"><span class="brand-mark"><Icon name="imprint" /></span>{{ site.name }}</a>
      <div class="header-actions">
        <a class="library-link" href="/" aria-label="Biblioteca" :aria-current="!bookId && !privacy && !error ? 'page' : undefined"><Icon :name="bookId ? 'left' : 'book'" /><span>Biblioteca</span></a>
        <label class="theme-choice">
          <span class="visually-hidden">Tema</span>
          <Icon name="theme" />
          <select v-model="theme">
            <option value="system">Sistema</option>
            <option value="light">Claro</option>
            <option value="dark">Escuro</option>
          </select>
        </label>
      </div>
    </div>
  </header>
  <main id="principal" class="shell" :class="{ 'reading-shell': bookId }" tabindex="-1">
    <template v-if="loading">
      <div v-if="bookId" class="story-loading" role="status">
        <svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M32 10C25 5 14 4 5 7v32c10-3 20-2 27 3 7-5 17-6 27-3V7C50 4 39 5 32 10Z" fill="var(--paper)" />
          <path d="M32 10v32M12 15c4-.6 9-.3 13 1m-13 6c3-.5 6-.4 9 .2m18-6.2c4-1.3 9-1.6 13-1m-13 8c3-.9 6-1.3 9-1.2" />
          <g class="story-loading-page">
            <path d="M32 10c7-5 17-6 25-3v28c-8-3-18-2-25 3Z" fill="var(--accent-soft)" />
            <path d="M39 15c4-1.3 8-1.5 12-1m-12 8c3-.9 6-1.2 8-1.2" />
          </g>
        </svg>
        <p>Abrindo história…</p>
      </div>
      <p v-else class="notice" role="status">Abrindo a biblioteca…</p>
    </template>
    <Privacy v-else-if="privacy" />
    <section v-else-if="error" class="notice">
      <h1>{{ error }}</h1>
      <button class="button" type="button" @click="load">Tentar de novo</button>
      <a class="button" href="/">Ir à biblioteca</a>
    </section>
    <Reader v-else-if="story" :story="story" />
    <Library v-else-if="catalog" :catalog="catalog" />
  </main>
  <footer class="site-footer">
    <div class="shell footer-inner">
      <span><Icon name="book" /> Ler. Ouvir. Descobrir.</span>
      <a :href="site.privacy" :aria-current="privacy ? 'page' : undefined">Privacidade</a>
    </div>
  </footer>
</template>
