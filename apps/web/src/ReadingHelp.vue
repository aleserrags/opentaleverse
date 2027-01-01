<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Sentence } from './content.generated'
import CopyButton from './CopyButton.vue'
import HelpAudioButtons from './HelpAudioButtons.vue'
import Icon from './Icon.vue'
import type { AudioMode, AudioSpeed } from './reader-audio'

const props = defineProps<{
  anchor: HTMLElement
  fragment: number
  keyboard: boolean
  text: string
  label: 'trecho' | 'título'
  meaning?: string
  pronunciation?: boolean
  sentence?: Pick<Sentence, 'en' | 'pt'>
  sentenceAudio: boolean
  canSlow: boolean
  clipSpeed: AudioSpeed
  pending: boolean
  loading?: AudioMode
  playing?: AudioMode
  status: string
}>()
const emit = defineEmits<{
  close: [restoreFocus: boolean]
  pronounce: [speed: AudioSpeed]
  listen: [speed: AudioSpeed]
  stop: []
}>()
const popover = ref<HTMLElement>()
const surface = ref<HTMLElement>()
const showSentence = ref(!props.meaning)
const copyError = ref('')
let observer: ResizeObserver | undefined

function reportCopy(copied: boolean) {
  copyError.value = copied ? '' : 'Não foi possível copiar. Selecione o texto e copie.'
}

function position() {
  const panel = popover.value
  const content = surface.value
  if (!panel || !content) return
  const viewport = window.visualViewport
  const viewTop = viewport?.offsetTop ?? 0
  const viewLeft = viewport?.offsetLeft ?? 0
  const viewBottom = viewTop + (viewport?.height ?? document.documentElement.clientHeight)
  const viewRight = viewLeft + (viewport?.width ?? document.documentElement.clientWidth)
  const margin = 10
  const gap = 9
  const rects = props.anchor.getClientRects()
  const target = rects[props.fragment] ?? props.anchor.getBoundingClientRect()
  if (target.bottom <= viewTop || target.top >= viewBottom || !props.anchor.isConnected) {
    emit('close', false)
    return
  }

  panel.style.maxWidth = `${viewRight - viewLeft - margin * 2}px`
  const width = panel.getBoundingClientRect().width
  const centerX = target.left + target.width / 2
  const left = Math.min(Math.max(centerX - width / 2, viewLeft + margin), viewRight - margin - width)
  const above = Math.max(0, target.top - viewTop - margin - gap)
  const below = Math.max(0, viewBottom - target.bottom - margin - gap)
  const idealHeight = content.scrollHeight + content.offsetHeight - content.clientHeight
  const aboveTarget = above >= idealHeight || (below < idealHeight && above > below)
  const sidewaysSpace = aboveTarget ? above : below
  const compact = sidewaysSpace < 96
  content.style.maxHeight = `${compact ? viewBottom - viewTop - margin * 2 : sidewaysSpace}px`
  const height = panel.getBoundingClientRect().height
  const top = compact ? viewBottom - margin - height : aboveTarget ? target.top - gap - height : target.bottom + gap

  panel.style.left = `${left}px`
  panel.style.top = `${top}px`
  panel.style.setProperty('--tip-x', `${Math.min(Math.max(centerX - left, 14), width - 14)}px`)
  panel.dataset.placement = compact ? 'compact' : aboveTarget ? 'above' : 'below'
}

function dismissOutside(event: MouseEvent) {
  const path = event.composedPath()
  if (!popover.value || path.includes(popover.value) || path.includes(props.anchor)) return
  emit('close', false)
}

function dismissOnEscape(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.defaultPrevented) return
  event.preventDefault()
  emit('close', true)
}

watch(showSentence, position, { flush: 'post' })

onMounted(() => {
  position()
  if (props.keyboard) popover.value?.focus({ preventScroll: true })
  // Fechar no pointerdown faria o clique do mesmo gesto abrir outra tradução.
  document.addEventListener('click', dismissOutside)
  document.addEventListener('keydown', dismissOnEscape)
  window.addEventListener('scroll', position, { capture: true, passive: true })
  window.addEventListener('resize', position)
  window.visualViewport?.addEventListener('resize', position)
  window.visualViewport?.addEventListener('scroll', position)
  observer = new ResizeObserver(position)
  if (surface.value) observer.observe(surface.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  document.removeEventListener('click', dismissOutside)
  document.removeEventListener('keydown', dismissOnEscape)
  window.removeEventListener('scroll', position, true)
  window.removeEventListener('resize', position)
  window.visualViewport?.removeEventListener('resize', position)
  window.visualViewport?.removeEventListener('scroll', position)
})
</script>

<template>
  <aside id="reading-help" ref="popover" class="reading-help" role="dialog" aria-labelledby="reading-help-label" tabindex="-1">
    <div ref="surface" class="help-surface">
      <header class="help-header">
        <h3 id="reading-help-label" lang="en-US">{{ text }}</h3>
        <CopyButton :text="text" :label="`Copiar ${label} em inglês`" @result="reportCopy" />
        <button class="button icon-button help-close" type="button" aria-label="Fechar ajuda" @click="emit('close', true)"><Icon name="close" /></button>
      </header>
      <div v-if="meaning || pronunciation" class="help-meaning">
        <p v-if="meaning">{{ meaning }}</p>
        <HelpAudioButtons
          v-if="pronunciation"
          :label="label"
          :can-slow="canSlow"
          :speed="clipSpeed"
          :pending="pending"
          :loading="loading === 'word'"
          :playing="playing === 'word'"
          @play="emit('pronounce', $event)"
          @stop="emit('stop')"
        />
      </div>
      <button v-if="meaning && sentence" class="help-toggle" type="button" :aria-expanded="showSentence" @click="showSentence = !showSentence">
        <Icon name="translate" /> Frase inteira <Icon :name="showSentence ? 'up' : 'down'" />
      </button>
      <div v-if="sentence && showSentence" class="help-sentence">
        <div class="help-caption-row">
          <p class="help-caption">Frase em inglês</p>
          <CopyButton :text="sentence.en" label="Copiar frase em inglês" @result="reportCopy" />
        </div>
        <p lang="en-US">{{ sentence.en }}</p>
        <p class="help-caption">Frase em português</p>
        <p lang="pt-BR">{{ sentence.pt }}</p>
        <HelpAudioButtons
          v-if="sentenceAudio"
          label="frase"
          :can-slow="canSlow"
          :speed="clipSpeed"
          :pending="pending"
          :loading="loading === 'sentence'"
          :playing="playing === 'sentence'"
          @play="emit('listen', $event)"
          @stop="emit('stop')"
        />
      </div>
      <p class="audio-status" role="status">{{ copyError || status }}</p>
    </div>
  </aside>
</template>
