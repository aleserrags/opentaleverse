<script setup lang="ts">
import Icon from './Icon.vue'

defineProps<{ text: string; open: boolean }>()
const emit = defineEmits<{ open: [event: MouseEvent] }>()
</script>

<template>
  <button
    class="title-button"
    type="button"
    title="Ver tradução e ouvir"
    aria-haspopup="dialog"
    :aria-expanded="open"
    :aria-controls="open ? 'reading-help' : undefined"
    @click="emit('open', $event)"
  >
    <span lang="en-US">{{ text }}</span><span class="title-details">&nbsp;<Icon name="translate" /><slot /></span>
  </button>
</template>
