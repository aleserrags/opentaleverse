<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { Catalog, Level } from './content.generated'
import Artwork from './Artwork.vue'
import Icon from './Icon.vue'
import StoryValley from './StoryValley.vue'
import { bookPath } from './config'

const props = defineProps<{ catalog: Catalog }>()
const batchSize = 24
const limit = ref(batchSize)
const grid = ref<HTMLUListElement>()
const searchField = ref<HTMLInputElement>()
const params = new URLSearchParams(location.search)
const query = ref(params.get('q') ?? '')
const levels = computed(() => [...new Set(props.catalog.books.map(book => book.level))].sort())
const level = ref<Level | ''>(levels.value.length > 1
  ? levels.value.find(item => item === params.get('nivel')) ?? ''
  : '')

/** Case- and accent-insensitive form, so "lebre" finds "Lebre" and "porquinhos" ignores the "ê". */
function fold(text: string) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR')
}

const index = computed(() => props.catalog.books.map((book) => ({
  book,
  text: fold([book.title, book.titlePt, book.description].join(' ')),
})))
const terms = computed(() => fold(query.value).split(/\s+/).filter(Boolean))
const matches = computed(() => index.value
  .filter(({ book, text }) => (!level.value || book.level === level.value)
    && terms.value.every(term => text.includes(term)))
  .map(({ book }) => book))
const books = computed(() => matches.value.slice(0, limit.value))
const hasMore = computed(() => books.value.length < matches.value.length)
const summary = computed(() => {
  const total = matches.value.length
  const noun = terms.value.length
    ? (total === 1 ? 'resultado' : 'resultados')
    : (total === 1 ? 'história' : 'histórias')
  return `${hasMore.value ? `${books.value.length} de ` : ''}${total} ${noun}`
})

watch([query, level], ([value, selected]) => {
  limit.value = batchSize
  const url = new URL(location.href)
  if (value.trim()) url.searchParams.set('q', value.trim())
  else url.searchParams.delete('q')
  if (selected) url.searchParams.set('nivel', selected)
  else url.searchParams.delete('nivel')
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
    <StoryValley />
    <h1 lang="en-US">Once upon a time…</h1>
    <p>Histórias em inglês com áudio e tradução.</p>
  </section>

  <section id="livros" class="shell shelf" aria-labelledby="shelf-title">
    <form class="shelf-heading" role="search" @submit.prevent>
      <h2 id="shelf-title"><Icon name="shelf" />Estante</h2>
      <span v-if="catalog.books.length" class="muted" aria-live="polite">{{ summary }}</span>
      <label v-if="levels.length > 1" class="level-choice">
        <span class="visually-hidden">Nível de inglês</span>
        <select v-model="level">
          <option value="">Todos os níveis</option>
          <option v-for="item in levels" :key="item" :value="item">{{ item }}</option>
        </select>
        <Icon name="down" />
      </label>
      <div v-if="catalog.books.length" class="search">
        <label class="visually-hidden" for="busca">Buscar história</label>
        <Icon name="search" />
        <input id="busca" ref="searchField" v-model="query" type="search" placeholder="Buscar em inglês ou português" autocomplete="off" enterkeyhint="search">
      </div>
    </form>
    <p v-if="!catalog.books.length" class="notice">A estante está esperando pelos primeiros livros.</p>
    <div v-else-if="!matches.length" class="notice shelf-empty">
      <p>Nenhuma história encontrada para “{{ query.trim() }}”<template v-if="level"> no nível {{ level }}</template>.</p>
      <button class="button" type="button" @click="clearSearch">Limpar busca</button>
    </div>
    <ul v-else ref="grid" class="book-grid">
      <li v-for="book in books" :key="book.id">
        <a class="book-card" :href="bookPath(book.id)" :aria-labelledby="`title-${book.id} pt-${book.id} level-${book.id}`">
          <div class="book-cover">
            <Artwork :image="book.cover" cover />
          </div>
          <span :id="`level-${book.id}`" class="cover-level" :data-level="book.level"><span class="visually-hidden">Nível </span>{{ book.level }}</span>
          <h3 :id="`title-${book.id}`" lang="en-US">{{ book.title }}</h3>
          <p :id="`pt-${book.id}`" class="book-title-pt">{{ book.titlePt }}</p>
        </a>
      </li>
    </ul>
    <div v-if="hasMore" class="shelf-more">
      <button class="button" type="button" @click="showMore">Carregar mais livros <Icon name="down" /></button>
    </div>
  </section>
</template>
