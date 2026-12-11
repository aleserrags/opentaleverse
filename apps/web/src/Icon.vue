<script setup lang="ts">
defineProps<{ name: 'book' | 'imprint' | 'sound' | 'play' | 'pause' | 'left' | 'right' | 'up' | 'down' | 'translate' | 'close' | 'leaf' | 'theme' | 'search' }>()
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path v-if="name === 'book'" d="M12 6c-2-2-6-3-9-2v14c3-1 7 0 9 2 2-2 6-3 9-2V4c-3-1-7 0-9 2v14" />
    <g v-else-if="name === 'imprint'" stroke-linecap="square" stroke-linejoin="miter">
      <path d="M18 7V4H5v16h13v-3" stroke-width="1.45" />
      <path d="M9 10h12M9 14h8" stroke-width="2" />
    </g>
    <path v-else-if="name === 'sound'" d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m2.7-8.7a8 8 0 0 1 0 11.4" />
    <path v-else-if="name === 'play'" d="m9 5 11 7-11 7z" fill="currentColor" />
    <path v-else-if="name === 'pause'" d="M9 5v14m6-14v14" stroke-width="3" />
    <path v-else-if="name === 'left'" d="M19 12H5m0 0 6 6m-6-6 6-6" />
    <path v-else-if="name === 'right'" d="M5 12h14m0 0-6-6m6 6-6 6" />
    <path v-else-if="name === 'up'" d="m6 15 6-6 6 6" />
    <path v-else-if="name === 'down'" d="m6 9 6 6 6-6" />
    <path v-else-if="name === 'translate'" d="M3 6h12m-6-3v3m4 0c-1 6-5 9-10 11m3-8c1 3 3 5 6 7m1 4 4-9 4 9m-6.5-3h5" />
    <path v-else-if="name === 'close'" d="m6 6 12 12M6 18 18 6" />
    <g v-else-if="name === 'search'">
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 5 5" />
    </g>
    <g v-else-if="name === 'theme'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" stroke="none" />
    </g>
    <path v-else d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zm0 0 8-8" />
  </svg>
</template>
