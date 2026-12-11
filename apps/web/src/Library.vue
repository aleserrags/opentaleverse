<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { Catalog } from './content.generated'
import Artwork from './Artwork.vue'
import Icon from './Icon.vue'
import { bookPath } from './config'

const props = defineProps<{ catalog: Catalog }>()
const batchSize = 24
const limit = ref(batchSize)
const grid = ref<HTMLUListElement>()
const searchField = ref<HTMLInputElement>()
const query = ref(new URLSearchParams(location.search).get('q') ?? '')

/** Case- and accent-insensitive form, so "lebre" finds "Lebre" and "porquinhos" ignores the "ê". */
function fold(text: string) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR')
}

const index = computed(() => props.catalog.books.map((book) => ({
  book,
  text: fold([book.title, book.titlePt, book.description].join(' ')),
})))
const terms = computed(() => fold(query.value).split(/\s+/).filter(Boolean))
const matches = computed(() => terms.value.length
  ? index.value.filter(({ text }) => terms.value.every((term) => text.includes(term))).map(({ book }) => book)
  : props.catalog.books)
const books = computed(() => matches.value.slice(0, limit.value))
const hasMore = computed(() => books.value.length < matches.value.length)
const summary = computed(() => {
  const total = matches.value.length
  const noun = terms.value.length
    ? (total === 1 ? 'resultado' : 'resultados')
    : (total === 1 ? 'história' : 'histórias')
  return `${hasMore.value ? `${books.value.length} de ` : ''}${total} ${noun}`
})

watch(query, (value) => {
  limit.value = batchSize
  const url = new URL(location.href)
  if (value.trim()) url.searchParams.set('q', value.trim())
  else url.searchParams.delete('q')
  history.replaceState(history.state, '', url)
})

function clearSearch() {
  query.value = ''
  searchField.value?.focus()
}

async function showMore() {
  const firstNewBook = books.value.length
  limit.value += batchSize
  await nextTick()
  grid.value?.querySelectorAll<HTMLAnchorElement>('.book-card')[firstNewBook]?.focus()
}
</script>

<template>
  <section class="hero">
    <h1 lang="en-US">Once upon a time…</h1>
    <p>Era uma vez: contos ilustrados para ler e ouvir em inglês.</p>
    <form v-if="catalog.books.length" class="search" role="search" @submit.prevent>
      <label class="visually-hidden" for="busca">Buscar história</label>
      <Icon name="search" />
      <input id="busca" ref="searchField" v-model="query" type="search" placeholder="Título em inglês ou português" autocomplete="off" enterkeyhint="search">
    </form>
  </section>

  <section id="livros" class="shelf" aria-labelledby="shelf-title">
    <div class="shelf-heading">
      <h2 id="shelf-title" class="visually-hidden">Estante</h2>
      <span v-if="catalog.books.length" class="muted" aria-live="polite">{{ summary }}</span>
    </div>
    <p v-if="!catalog.books.length" class="notice">A estante está esperando pelos primeiros livros.</p>
    <div v-else-if="!matches.length" class="notice shelf-empty">
      <p>Nenhuma história encontrada para “{{ query.trim() }}”.</p>
      <button class="button" type="button" @click="clearSearch">Limpar busca</button>
    </div>
    <ul v-else ref="grid" class="book-grid">
      <li v-for="book in books" :key="book.id">
        <a class="book-card" :href="bookPath(book.id)">
          <div class="book-cover">
            <Artwork :image="book.cover" cover />
            <span class="cover-level"><span class="visually-hidden">Nível </span>{{ book.level }}</span>
          </div>
          <h3 lang="en-US">{{ book.title }}</h3>
          <p class="book-title-pt">{{ book.titlePt }}</p>
        </a>
      </li>
    </ul>
    <div v-if="hasMore" class="shelf-more">
      <button class="button" type="button" @click="showMore">Carregar mais livros <Icon name="down" /></button>
    </div>
  </section>
</template>
