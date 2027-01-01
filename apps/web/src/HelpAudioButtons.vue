<script setup lang="ts">
import { computed } from 'vue'
import Icon from './Icon.vue'
import type { AudioSpeed } from './reader-audio'

const props = defineProps<{
  label: 'trecho' | 'frase' | 'título'
  canSlow: boolean
  speed: AudioSpeed
  pending: boolean
  loading: boolean
  playing: boolean
}>()
const emit = defineEmits<{ play: [speed: AudioSpeed]; stop: [] }>()
const buttons = computed(() => {
  const speeds: AudioSpeed[] = props.canSlow ? ['normal', 'slow'] : ['normal']
  return speeds.map(speed => {
    const playing = props.playing && props.speed === speed
    const loading = props.loading && props.speed === speed
    const slow = speed === 'slow'
    const icon = slow ? 'turtle' : 'sound'
    const action = playing ? 'Parar' : 'Ouvir'
    const slowLabel = playing ? `Parar áudio lento: ${props.label}` : `Ouvir ${props.label} devagar`
    return {
      speed, playing, loading, slow,
      icon: loading ? 'spinner' : playing ? 'stop' : icon,
      text: slow ? (playing ? 'Parar' : 'Devagar') : `${action} ${props.label}`,
      ariaLabel: slow ? slowLabel : undefined,
    } as const
  })
})

function toggle(speed: AudioSpeed) {
  if (props.pending) return
  if (props.playing && props.speed === speed) emit('stop')
  else emit('play', speed)
}
</script>

<template>
  <div class="help-audio-actions">
    <button
      v-for="button in buttons"
      :key="button.speed"
      class="button help-audio"
      :class="{ 'button-primary': button.playing, 'help-slow': button.slow }"
      type="button"
      :aria-label="button.ariaLabel"
      :aria-disabled="pending"
      :aria-busy="button.loading"
      @click="toggle(button.speed)"
    >
      <Icon :name="button.icon" />
      {{ button.text }}
    </button>
  </div>
</template>
