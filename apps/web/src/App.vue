<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Catalog, Story } from './content.generated'
import ContactDialog from './ContactDialog.vue'
import Icon from './Icon.vue'
import Library from './Library.vue'
import Privacy from './Privacy.vue'
import Reader from './Reader.vue'
import StoryValley from './StoryValley.vue'
import ShelfLoading from './loading/ShelfLoading.vue'
import StoryLoading from './loading/StoryLoading.vue'
import { pageTitle, site, storyTitle } from './config'
import { theme } from './theme'

const props = defineProps<{ directory: HTMLElement | null }>()
const main = ref<HTMLElement>()
const catalog = ref<Catalog>()
const story = ref<Story>()
const loading = ref(true)
const error = ref('')
const route = /^\/historia\/([a-z0-9-]+)\/?$/.exec(location.pathname)
const bookId = route?.[1]
const privacy = /^\/privacidade\/?$/.test(location.pathname)
const library = location.pathname === '/'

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
  if (props.directory) {
    document.title = pageTitle(site.pages.directory.title)
    main.value?.append(props.directory)
    return
  }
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
  <header class="site-header" :class="{ 'library-header': library }">
    <div class="shell header-inner">
      <a class="brand" href="/"><img :src="site.icon" width="48" height="42" alt="">{{ site.name }}</a>
      <div class="header-actions">
        <a v-if="!library" class="library-link" href="/" aria-label="Biblioteca"><Icon name="left" /><span>Biblioteca</span></a>
        <label class="theme-choice">
          <span class="visually-hidden">Tema</span>
          <Icon :name="theme === 'system' ? 'theme' : theme === 'dark' ? 'moon' : 'sun'" />
          <select v-model="theme">
            <option value="system">Sistema</option>
            <option value="light">Claro</option>
            <option value="dark">Escuro</option>
          </select>
          <Icon name="down" />
        </label>
      </div>
    </div>
  </header>
  <main id="principal" ref="main" :class="{ shell: privacy || error }" tabindex="-1">
    <section v-if="library && !error" class="hero">
      <StoryValley />
      <h1 lang="en-US">Once upon a time…</h1>
      <p>Histórias em inglês com áudio e tradução.</p>
    </section>
    <ShelfLoading v-if="loading && library" />
    <StoryLoading v-else-if="loading && bookId" />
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
    <svg v-if="library" class="valley-bridge" viewBox="0 0 200 40" aria-hidden="true">
      <path fill="currentColor" opacity=".45" d="M0 33q46-25 89 0m24 0q38-22 87 0" />
      <path fill="currentColor" d="M19 33q34-14 62-6v6m35-6q32-5 64 6h-64Z" />
      <path fill="currentColor" d="M46 31Q36 22 48 3q9 22 0 28Zm12 0q-8-7 0-18 9 13 2 18Zm81-1q-9-7 0-20 9 13 2 20Zm12 0q-9-7 1-25 11 20 1 25Z" />
      <path fill="#bd8151" d="M69 26q31-17 62 0v7h-15c-1-15-31-15-32 0H69Z" />
      <path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M69 23q31-17 62 0M89 33h19m-6 4h12" />
      <circle cx="111" cy="8" r="5" fill="var(--sun)" />
    </svg>
    <div class="shell footer-inner">
      <span><Icon name="book" /> Ler. Ouvir. Descobrir.</span>
      <nav aria-label="Rodapé">
        <a :href="site.directory" :aria-current="directory ? 'page' : undefined">{{ site.pages.directory.heading }}</a>
        <ContactDialog />
        <a :href="site.privacy" :aria-current="privacy ? 'page' : undefined">Privacidade</a>
        <a class="footer-repo" :href="site.repository" target="_blank" rel="noopener noreferrer" aria-label="Código do projeto no GitHub (abre em outra aba)" title="Código do projeto no GitHub (abre em outra aba)"><Icon name="github" /></a>
      </nav>
    </div>
  </footer>
</template>
