<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Sentence } from './content.generated'
import Icon from './Icon.vue'

const props = defineProps<{
  anchor: HTMLElement
  fragment: number
  keyboard: boolean
  text: string
  meaning?: string
  pronunciation?: boolean
  sentence?: Pick<Sentence, 'en' | 'pt'>
  sentenceAudio: boolean
  pending: boolean
  status: string
}>()
const emit = defineEmits<{
  close: [restoreFocus: boolean]
  pronounce: []
  listen: []
}>()
const popover = ref<HTMLElement>()
const surface = ref<HTMLElement>()
const showSentence = ref(!props.meaning)
let observer: ResizeObserver | undefined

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

function dismissOutside(event: PointerEvent) {
  if (!(event.target instanceof Node)) return
  if (popover.value?.contains(event.target) || props.anchor.contains(event.target)) return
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
  document.addEventListener('pointerdown', dismissOutside)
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
  document.removeEventListener('pointerdown', dismissOutside)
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
        <button class="button icon-button help-close" type="button" aria-label="Fechar ajuda" @click="emit('close', true)"><Icon name="close" /></button>
      </header>
      <div v-if="meaning" class="help-meaning">
        <p>{{ meaning }}</p>
        <button v-if="pronunciation" class="button help-audio" type="button" :disabled="pending" @click="emit('pronounce')"><Icon name="sound" /> Ouvir trecho</button>
      </div>
      <button v-if="meaning && sentence" class="help-toggle" type="button" :aria-expanded="showSentence" @click="showSentence = !showSentence">
        <Icon name="translate" /> Frase inteira <Icon :name="showSentence ? 'up' : 'down'" />
      </button>
      <div v-if="sentence && showSentence" class="help-sentence">
        <p class="help-caption">Frase em inglês</p>
        <p lang="en-US">{{ sentence.en }}</p>
        <p class="help-caption">Frase em português</p>
        <p lang="pt-BR">{{ sentence.pt }}</p>
        <button v-if="sentenceAudio" class="button help-audio" type="button" :disabled="pending" @click="emit('listen')"><Icon name="sound" /> Ouvir frase</button>
      </div>
      <p class="audio-status" role="status">{{ status }}</p>
    </div>
  </aside>
</template>
