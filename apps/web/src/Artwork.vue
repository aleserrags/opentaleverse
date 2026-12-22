<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Image } from './content.generated'
import Icon from './Icon.vue'

const props = defineProps<{ image?: Image; cover?: boolean }>()
const state = ref<'pending' | 'loaded' | 'failed'>('pending')
watch(() => props.image?.url, () => { state.value = 'pending' })

// Small shelf covers fit many per screen, and the browser's own lazy margin
// (thousands of pixels) would fetch a whole batch at once. Covers wait until
// they are about one screen away; scene artwork loads immediately.
const frame = ref<HTMLElement>()
const near = ref(!props.cover || typeof IntersectionObserver === 'undefined')
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (near.value || !frame.value) return
  observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return
    near.value = true
    observer?.disconnect()
  }, { rootMargin: '600px 0px' })
  observer.observe(frame.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="frame" class="artwork" :class="{ 'artwork-cover': cover, skeleton: image && near && state === 'pending' }">
    <template v-if="image && state !== 'failed'">
      <img
        v-if="near"
        :key="image.url"
        :src="image.url"
        :alt="image.alt"
        :width="image.width"
        :height="image.height"
        :loading="cover ? 'lazy' : undefined"
        :decoding="cover ? 'async' : undefined"
        @load="state = 'loaded'"
        @error="state = 'failed'"
      >
    </template>
    <div v-else-if="state === 'failed'" class="art-missing" role="status"><Icon name="leaf" /> Imagem indisponível</div>
    <div v-else class="art-placeholder">
      <svg viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path fill="var(--landscape-sky)" d="M0 0h420v260H0z"/>
        <circle cx="302" cy="63" r="28" fill="var(--landscape-light)"/>
        <path d="M0 143q70-73 155-43t134 5q73-31 131 23v132H0Z" fill="var(--landscape-hill)"/>
        <path d="M0 154q94-42 206 11t214-20v115H0Z" fill="var(--landscape-field)"/>
        <path d="M176 260q55-39 87-72t-25-49q64 12 51 43t-49 78Z" fill="var(--landscape-trail)"/>
        <path d="M66 194v-69m-1 42 28-21m-28 13-23-17" fill="none" stroke="var(--landscape-trunk)" stroke-width="5" stroke-linecap="round"/>
        <path d="M28 137a23 23 0 0 1 14-36q4-31 31-26t24 28q28 8 17 31-7 12-28 7-14 13-28-1-23 7-30-3Z" fill="var(--landscape-tree)"/>
        <path d="M335 193v-36m0 23 13-10m-13 7-10-7" stroke="var(--landscape-trunk)" stroke-width="3" stroke-linecap="round"/>
        <path d="M314 168q-11-19 12-27 6-18 20-8t10 28q-3 13-17 9-11 7-25-2Z" fill="var(--landscape-tree)"/>
      </svg>
      <span class="art-label"><Icon name="leaf" /> Ilustração em preparação</span>
    </div>
  </div>
</template>
