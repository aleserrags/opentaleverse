<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import type { Catalog, Level } from './content.generated'
import Artwork from './Artwork.vue'
import Icon from './Icon.vue'
import { bookPath } from './config'

const props = defineProps<{ catalog: Catalog }>()
const rowsPerBatch = 5
const columns = ref(2)
const batchSize = computed(() => columns.value * rowsPerBatch)
// Ao girar a tela, mantenha os livros já pedidos e complete a nova fileira.
const revealed = ref(0)
const limit = computed(() => Math.max(batchSize.value, Math.ceil(revealed.value / columns.value) * columns.value))
const grid = ref<HTMLUListElement>()
const searchField = ref<HTMLInputElement>()
const params = new URLSearchParams(location.search)
const query = ref(params.get('q') ?? '')
const levels = computed(() => [...new Set(props.catalog.books.map(book => book.level))].sort())
const level = ref<Level | ''>(levels.value.length > 1
  ? levels.value.find(item => item === params.get('nivel')) ?? ''
  : '')

// A própria grade define quantas capas cabem, inclusive com zoom ou fonte maior.
watch(grid, (element, _, onCleanup) => {
  if (!element) return
  const measure = () => {
    columns.value = getComputedStyle(element).gridTemplateColumns.split(' ').length
  }
  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(element)
  onCleanup(() => observer.disconnect())
}, { flush: 'post' })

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
const totalLabel = computed(() => {
  const total = matches.value.length
  const noun = terms.value.length
    ? (total === 1 ? 'resultado' : 'resultados')
    : (total === 1 ? 'história' : 'histórias')
  return `${total} ${noun}`
})
const summary = computed(() => `${books.value.length} de ${totalLabel.value}`)

watch([query, level], ([value, selected]) => {
  revealed.value = 0
  const url = new URL(location.href)
  if (value.trim()) url.searchParams.set('q', value.trim())
  else url.searchParams.delete('q')
  if (selected) url.searchParams.set('nivel', selected)
  else url.searchParams.delete('nivel')
  history.replaceState({ ...history.state, shelf: null }, '', url)
})

function clearSearch() {
  query.value = ''
  searchField.value?.focus()
}

async function showMore() {
  const firstNewBook = books.value.length
  revealed.value = Math.min(firstNewBook + batchSize.value, matches.value.length)
  await nextTick()
  grid.value?.querySelectorAll<HTMLAnchorElement>('.book-card')[firstNewBook]?.focus()
}

// O histórico da própria entrada basta, mesmo quando o navegador descarta a página.
function rememberBook(event: MouseEvent, id: string) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const top = (event.currentTarget as HTMLElement).getBoundingClientRect().top
  history.replaceState({ ...history.state, shelf: { id, top, count: books.value.length } }, '')
}

onMounted(async () => {
  const saved = history.state?.shelf
  if (!saved) return
  const position = matches.value.findIndex(book => book.id === saved.id)
  if (position < 0) return
  revealed.value = Math.max(saved.count, position + 1)
  await nextTick()
  const card = grid.value?.querySelectorAll<HTMLAnchorElement>('.book-card')[position]
  if (!card) return
  card.focus({ preventScroll: true })
  window.scrollBy(0, card.getBoundingClientRect().top - Math.min(saved.top, innerHeight - 44))
})
</script>

<template>

  <section id="livros" class="shell shelf" aria-labelledby="shelf-title">
    <form class="shelf-heading" role="search" @submit.prevent>
      <h2 id="shelf-title"><Icon name="shelf" />Estante</h2>
      <span v-if="catalog.books.length" class="muted" aria-live="polite" aria-atomic="true">
        {{ totalLabel }}<span v-if="hasMore" class="visually-hidden">, {{ books.length }} na estante</span>
      </span>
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
        <a class="book-card" :href="bookPath(book.id)" :aria-labelledby="`title-${book.id} pt-${book.id} level-${book.id}`"
           @click="rememberBook($event, book.id)">
          <div class="book-cover">
            <Artwork :image="book.cover" cover />
          </div>
          <span :id="`level-${book.id}`" class="level-badge" :data-level="book.level"><span class="visually-hidden">Nível </span>{{ book.level }}</span>
          <h3 :id="`title-${book.id}`" lang="en-US">{{ book.title }}</h3>
          <p :id="`pt-${book.id}`" class="book-title-pt">{{ book.titlePt }}</p>
        </a>
      </li>
    </ul>
    <div v-if="hasMore" class="shelf-more">
      <span class="muted">{{ summary }}</span>
      <progress :value="books.length" :max="matches.length" aria-label="Livros exibidos" :aria-valuetext="summary"></progress>
      <button class="button button-primary" type="button" @click="showMore">Mostrar mais livros <Icon name="down" /></button>
    </div>
  </section>
</template>
