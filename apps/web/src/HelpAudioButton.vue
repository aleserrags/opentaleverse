<script setup lang="ts">
import Icon from './Icon.vue'

const props = defineProps<{
  label: 'trecho' | 'frase' | 'título'
  pending: boolean
  loading: boolean
  playing: boolean
}>()
const emit = defineEmits<{ play: []; stop: [] }>()

function toggle() {
  if (props.pending) return
  if (props.playing) emit('stop')
  else emit('play')
}
</script>

<template>
  <button
    class="button help-audio"
    :class="{ 'button-primary': playing }"
    type="button"
    :aria-disabled="pending"
    :aria-busy="loading"
    @click="toggle"
  >
    <Icon :name="loading ? 'spinner' : playing ? 'stop' : 'sound'" />
    {{ playing ? 'Parar' : 'Ouvir' }} {{ label }}
  </button>
</template>
