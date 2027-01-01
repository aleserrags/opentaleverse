<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Clip, Sentence, Story, Word } from './content.generated'
import Artwork from './Artwork.vue'
import ContactDialog from './ContactDialog.vue'
import Icon from './Icon.vue'
import ReadingHelp from './ReadingHelp.vue'
import TitleButton from './TitleButton.vue'
import { useReaderAudio, type AudioSpeed } from './reader-audio'
import { readingParts } from './reading-parts'

interface LookupTarget {
  id: string
  text: string
  word?: Word
  sentence?: Sentence
  title?: { pt?: string; audio?: Clip }
}

interface Lookup extends LookupTarget {
  anchor: HTMLElement
  fragment: number
  keyboard: boolean
}

const props = defineProps<{ story: Story }>()
// ?pagina= guarda a página aberta, para uma atualização acidental não voltar ao começo.
const requested = Number(new URLSearchParams(location.search).get('pagina'))
const chapter = ref(Number.isInteger(requested) && props.story.scenes[requested - 1] ? requested - 1 : 0)
const scene = computed(() => props.story.scenes[chapter.value])
const scenePage = ref<HTMLElement>()
const sceneHeading = ref<HTMLElement>()
const showTranslation = ref(false)
const lookup = ref<Lookup>()
const focusWord = ref<string>()
const audioHelpId = ref<string>()
const tip = ref<HTMLElement>()
// A dica vale para esta abertura do livro: nada é guardado no aparelho.
const tipOpen = ref(true)
const tipVisible = computed(() => tipOpen.value && chapter.value === 0)
const tipText = matchMedia('(pointer: coarse)').matches
  ? 'Toque numa palavra para traduzir.'
  : 'Clique numa palavra para traduzir'
let tipObserver: ResizeObserver | undefined
const {
  mode, playing, pending, loading, position, spokenTime, message, play, pause, stop, seek, reset,
  canSlow, clipSpeed,
} = useReaderAudio()

const prose = computed(() => (scene.value?.sentences ?? []).map(sentence => ({ sentence, parts: readingParts(sentence) })))
const wordKeys = computed(() => prose.value.flatMap(({ parts }) => parts.flatMap(part => part.lookup ? [part.lookup.id] : [])))
const narrating = computed(() => playing.value && mode.value === 'narration')
const narrationLabel = computed(() => narrating.value ? 'Pausar narração' : 'Ouvir página')
const isLookupStatus = computed(() => Boolean(lookup.value && audioHelpId.value === lookup.value.id))
const activeSentence = computed(() => {
  const time = spokenTime.value
  if (time === undefined) return undefined
  return scene.value?.sentences.find(({ cue }) => cue && time * 1000 >= cue.startMs && time * 1000 < cue.endMs)?.id
})

watch(scene, () => {
  reset()
  lookup.value = undefined
  audioHelpId.value = undefined
  focusWord.value = wordKeys.value[0]
}, { immediate: true })

// Substitui o endereço sem criar histórico: o botão Voltar continua saindo do livro.
watch(chapter, (index) => {
  const url = new URL(location.href)
  if (index) url.searchParams.set('pagina', String(index + 1))
  else url.searchParams.delete('pagina')
  history.replaceState(history.state, '', url)
}, { immediate: true })

/** A dica fica abaixo da primeira palavra, sem cobrir os controles nem deslocar o texto. */
function placeTip() {
  const balloon = tip.value
  const word = scenePage.value?.querySelector<HTMLElement>('.english .word')
  if (!balloon?.parentElement || !word) return
  const box = balloon.getBoundingClientRect()
  // A animação de entrada encolhe o balão a partir do centro: o centro não muda, e offsetWidth dá a largura final.
  const width = balloon.offsetWidth
  const left = box.left + (box.width - width) / 2
  const target = word.getClientRects()[0] ?? word.getBoundingClientRect()
  const x = target.left + target.width / 2 - left
  balloon.style.top = `${target.bottom - balloon.parentElement.getBoundingClientRect().top + 10}px`
  balloon.style.setProperty('--tip-x', `${Math.min(Math.max(x, 20), Math.max(20, width - 20))}px`)
}

function dismissTip(restoreFocus = false) {
  if (!tipOpen.value) return
  tipOpen.value = false
  tipObserver?.disconnect()
  if (restoreFocus) {
    void nextTick(() => document.getElementById(`word-${focusWord.value}`)?.focus({ preventScroll: true }))
  }
}

onMounted(() => {
  document.addEventListener('keydown', navigatePages)
  placeTip()
  if (!scenePage.value) return
  tipObserver = new ResizeObserver(placeTip)
  tipObserver.observe(scenePage.value)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', navigatePages)
  tipObserver?.disconnect()
})

function openHelp(event: MouseEvent | KeyboardEvent, target: LookupTarget) {
  if (!(event.currentTarget instanceof HTMLElement)) return
  const keyboard = !(event instanceof MouseEvent) || event.detail === 0
  if (!keyboard && window.getSelection()?.isCollapsed === false) return
  dismissTip()
  const sameTarget = lookup.value?.id === target.id
  if (sameTarget || (lookup.value && !keyboard)) {
    closeHelp(sameTarget)
    return
  }
  const anchor = event.currentTarget
  const fragment = event instanceof MouseEvent && !keyboard
    ? Array.from(anchor.getClientRects()).findIndex(rect => event.clientY >= rect.top && event.clientY <= rect.bottom)
    : 0
  if (target.sentence) focusWord.value = target.id
  lookup.value = { ...target, anchor, fragment: Math.max(0, fragment), keyboard }
}

function closeHelp(restoreFocus: boolean) {
  const anchor = lookup.value?.anchor
  lookup.value = undefined
  if (restoreFocus) anchor?.focus({ preventScroll: true })
}

function isPlainKey(event: KeyboardEvent) {
  return !event.defaultPrevented && !event.isComposing && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey
}

function navigateWords(event: KeyboardEvent, target: LookupTarget) {
  if (!isPlainKey(event)) return
  if (event.key === 'Escape' && !lookup.value && !event.repeat) {
    event.preventDefault()
    dismissTip()
    sceneHeading.value?.focus()
    return
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    openHelp(event, target)
    return
  }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  dismissTip()
  const keys = wordKeys.value
  const current = keys.indexOf(focusWord.value ?? '')
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? keys.length - 1 :
    (current + (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1) + keys.length) % keys.length
  focusWord.value = keys[next]
  closeHelp(false)
  document.getElementById(`word-${focusWord.value}`)?.focus()
}

function navigatePages(event: KeyboardEvent) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  // As palavras já trataram suas setas antes de o evento chegar ao documento.
  if (!isPlainKey(event) || event.repeat || lookup.value || window.getSelection()?.isCollapsed === false) return
  if (document.querySelector('dialog[open]')) return
  const target = event.target
  if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, select, textarea'))) return
  event.preventDefault()
  void move(chapter.value + (event.key === 'ArrowLeft' ? -1 : 1))
}

async function move(index: number) {
  if (!props.story.scenes[index] || index === chapter.value) return
  dismissTip()
  chapter.value = index
  await nextTick()
  sceneHeading.value?.focus({ preventScroll: true })
  scenePage.value?.scrollIntoView({ block: 'start' })
}

function toggleTranslation() {
  dismissTip()
  closeHelp(false)
  showTranslation.value = !showTranslation.value
}

function toggleNarration() {
  if (!scene.value?.narration) return
  dismissTip()
  audioHelpId.value = undefined
  if (narrating.value) pause()
  else void play(scene.value.narration.url, 'narration', { start: position.value })
}

function pronounce(speed: AudioSpeed) {
  const current = lookup.value
  const clip = current?.word?.audio ?? current?.title?.audio
  if (!current || !clip) return
  audioHelpId.value = current.id
  void play(clip, 'word', { speed })
}

function playSentence(speed: AudioSpeed) {
  const current = lookup.value
  const cue = current?.sentence?.cue
  if (!current || !cue || !scene.value?.narration) return
  audioHelpId.value = current.id
  void play(scene.value.narration.url, 'sentence', { start: cue.startMs / 1000, end: cue.endMs / 1000, speed })
}

function skip(event: Event) {
  const narration = scene.value?.narration
  if (narration && event.target instanceof HTMLInputElement) {
    seek(event.target.valueAsNumber, narration.url, narration.durationMs / 1000)
  }
}

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
}
</script>

<template>
  <article v-if="scene" class="shell reading-shell reader" :class="{ 'help-open': lookup }">
    <header class="story-heading">
      <h1>
        <TitleButton
          :text="story.title"
          :aria-label="story.title"
          aria-describedby="story-level"
          :open="lookup?.id === 'story-title'"
          @open="openHelp($event, { id: 'story-title', text: story.title, title: { pt: story.titlePt, audio: story.titleAudio } })"
        >
          <span id="story-level" class="level-badge" :data-level="story.level"><span class="visually-hidden">Nível de inglês </span>{{ story.level }}</span>
        </TitleButton>
      </h1>
    </header>
    <section ref="scenePage" class="book-page" aria-labelledby="scene-title">
      <figure class="scene-visual">
        <Artwork :image="scene.image" />
      </figure>
      <div class="scene-text">
        <header class="scene-heading">
          <h2 id="scene-title" ref="sceneHeading" tabindex="-1" aria-describedby="page-number">
            <TitleButton
              v-if="scene.titlePt || scene.titleAudio"
              :text="scene.title"
              :open="lookup?.id === 'scene-title'"
              @open="openHelp($event, { id: 'scene-title', text: scene.title, title: { pt: scene.titlePt, audio: scene.titleAudio } })"
            />
            <template v-else>{{ scene.title }}</template>
          </h2>
          <p v-if="showTranslation && scene.titlePt" class="title-translation" lang="pt-BR">{{ scene.titlePt }}</p>
        </header>
        <div class="reading-tools">
          <div v-if="scene.narration" class="narrator">
            <button
              class="narrator-play"
              type="button"
              :aria-label="narrationLabel"
              :aria-disabled="pending"
              :aria-busy="loading === 'narration'"
              @click="!pending && toggleNarration()"
            >
              <span class="play-disc"><Icon :name="loading === 'narration' ? 'spinner' : narrating ? 'pause' : 'play'" /></span>
            </button>
            <div class="narrator-timeline">
              <input type="range" aria-label="Posição da narração" :aria-valuetext="`${clock(position)} de ${clock(scene.narration.durationMs / 1000)}`" min="0" :max="scene.narration.durationMs / 1000" step="0.01" :value="position" @input="skip">
              <span aria-hidden="true">{{ clock(position) }} / {{ clock(scene.narration.durationMs / 1000) }}</span>
            </div>
          </div>
          <p v-else class="narration-missing">Narração indisponível nesta cena.</p>
          <button
            class="button translation-toggle"
            type="button"
            :aria-label="showTranslation ? 'Ocultar tradução da página' : 'Traduzir página'"
            :aria-expanded="showTranslation"
            aria-controls="scene-prose"
            @click="toggleTranslation"
          >
            <Icon name="translate" />
            <span v-if="showTranslation">Ocultar<span class="translation-detail"> tradução</span></span>
            <span v-else>Traduzir<span class="translation-detail"> página</span></span>
          </button>
        </div>
        <p role="status" class="visually-hidden">{{ loading ? 'Carregando áudio…' : '' }}</p>
        <p role="status" class="audio-status">{{ isLookupStatus ? '' : message }}</p>
        <p id="word-help" class="visually-hidden">Use as setas para escolher uma palavra e pressione Enter para ver a tradução. Pressione Esc para sair do texto.</p>
        <div v-if="tipVisible" class="word-tip-slot">
          <div ref="tip" class="word-tip" role="note">
            <Icon name="translate" />
            <p>{{ tipText }}</p>
            <button class="word-tip-close" type="button" aria-label="Fechar dica" @click="dismissTip(true)"><Icon name="close" /></button>
          </div>
        </div>

        <p id="scene-prose" class="prose" :class="{ 'is-bilingual': showTranslation }">
          <template v-for="({ sentence, parts }, index) in prose" :key="sentence.id">
            <span class="reading-sentence" :class="{ 'is-spoken': activeSentence === sentence.id }" :data-sentence="sentence.id">
              <span class="english" lang="en-US"><template v-for="(part, offset) in parts" :key="offset"><span
                v-if="part.lookup"
                :id="`word-${part.lookup.id}`"
                class="word"
                :class="{ 'is-pointed': tipVisible && wordKeys[0] === part.lookup.id }"
                role="button"
                :tabindex="focusWord === part.lookup.id ? 0 : -1"
                aria-haspopup="dialog"
                :aria-expanded="lookup?.id === part.lookup.id"
                :aria-controls="lookup?.id === part.lookup.id ? 'reading-help' : undefined"
                :aria-describedby="wordKeys[0] === part.lookup.id ? 'word-help' : undefined"
                @focus="focusWord = part.lookup.id"
                @keydown="navigateWords($event, { ...part.lookup, text: part.text, sentence })"
                @click="openHelp($event, { ...part.lookup, text: part.text, sentence })"
              >{{ part.text }}</span><template v-else>{{ part.text }}</template></template></span>
              <span v-if="showTranslation" class="sentence-translation" lang="pt-BR">{{ sentence.pt }}</span>
            </span>{{ !showTranslation && index + 1 < prose.length ? ' ' : '' }}
          </template>
        </p>
        <ReadingHelp
          v-if="lookup"
          :key="lookup.id"
          :anchor="lookup.anchor"
          :fragment="lookup.fragment"
          :keyboard="lookup.keyboard"
          :text="lookup.text"
          :label="lookup.title ? 'título' : 'trecho'"
          :meaning="lookup.word?.meaning ?? lookup.title?.pt"
          :pronunciation="Boolean(lookup.word?.audio ?? lookup.title?.audio)"
          :sentence="lookup.sentence"
          :sentence-audio="Boolean(lookup.sentence?.cue && scene.narration)"
          :can-slow="canSlow"
          :clip-speed="clipSpeed"
          :pending="pending"
          :loading="isLookupStatus ? loading : undefined"
          :playing="isLookupStatus && playing ? mode : undefined"
          :status="isLookupStatus ? message : ''"
          @close="closeHelp"
          @pronounce="pronounce"
          @listen="playSentence"
          @stop="stop"
        />
        <nav class="page-nav" aria-label="Páginas do livro">
          <p id="page-number" class="page-number">Página {{ chapter + 1 }} de {{ story.scenes.length }}</p>
          <div class="page-turn">
            <button type="button" class="button" aria-label="Página anterior" :disabled="chapter === 0" @click="move(chapter - 1)"><Icon name="left" /> Anterior</button>
            <button v-if="chapter < story.scenes.length - 1" type="button" class="button button-primary" @click="move(chapter + 1)">Próxima página <Icon name="right" /></button>
            <a v-else href="/" class="button button-primary">Voltar à estante <Icon name="book" /></a>
          </div>
          <ol class="scene-steps" aria-label="Escolher uma página">
            <li v-for="(item, index) in story.scenes" :key="item.id">
              <button type="button" :aria-label="`Página ${index + 1}: ${item.title}`" :aria-current="index === chapter ? 'step' : undefined" @click="move(index)">{{ index + 1 }}</button>
            </li>
          </ol>
        </nav>
      </div>
    </section>
    <ContactDialog :book="{ title: story.title, page: chapter + 1, version: story.version }" />
    <details class="shortcuts">
      <summary>Atalhos de teclado</summary>
      <dl>
        <dt aria-label="Setas para a esquerda e para a direita"><kbd>←</kbd> <kbd>→</kbd></dt>
        <dd>Virar página</dd>
        <dt><kbd>Tab</kbd></dt>
        <dd>Navegar pelos controles</dd>
        <dt aria-label="Setas para a esquerda e para a direita"><kbd>←</kbd> <kbd>→</kbd></dt>
        <dd>Escolher palavra no texto</dd>
        <dt><kbd>Enter</kbd></dt>
        <dd>Ver tradução</dd>
        <dt><kbd>Esc</kbd></dt>
        <dd>Fechar tradução ou sair do texto</dd>
        <dt><kbd>Home</kbd> <kbd>End</kbd></dt>
        <dd>Primeira ou última palavra</dd>
      </dl>
    </details>
    <details class="credits">
      <summary>Créditos da história</summary>
      <p>Adaptação: {{ story.license }} · Versão {{ story.version }}</p>
      <p v-for="source in story.sources" :key="source.url"><a :href="source.url" lang="en-US">{{ source.title }}</a> · {{ source.license }}</p>
      <p v-if="scene.image">Ilustração da cena: {{ scene.image.credit }} · {{ scene.image.license }}</p>
      <p v-if="story.cover">Ilustração da capa: {{ story.cover.credit }} · {{ story.cover.license }}</p>
      <p v-if="scene.narration">Narração: Kokoro, {{ scene.narration.voice }} · inglês americano</p>
    </details>
  </article>
</template>
