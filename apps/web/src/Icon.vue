<script setup lang="ts">
defineProps<{ name: 'book' | 'shelf' | 'sound' | 'turtle' | 'play' | 'pause' | 'stop' | 'spinner' | 'left' | 'right' | 'up' | 'down' | 'translate' | 'close' | 'leaf' | 'theme' | 'moon' | 'sun' | 'search' | 'copy' | 'check' | 'flag' | 'github' }>()
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path v-if="name === 'book'" d="M12 6c-2-2-6-3-9-2v14c3-1 7 0 9 2 2-2 6-3 9-2V4c-3-1-7 0-9 2v14" />
    <g v-else-if="name === 'shelf'" stroke="none">
      <rect x="1" y="5" width="5" height="16" rx="1" fill="#d8714e" />
      <rect x="7.5" y="2" width="5" height="19" rx="1" fill="#508579" />
      <path stroke="#fff0cc" stroke-width="1" d="M2 9h3m3.5 8h3m-3-11h3" />
      <g transform="rotate(-18 18 20)">
        <rect x="17.5" y="4" width="5" height="17" rx="1" fill="#e6a437" />
        <path stroke="#fff0cc" stroke-width="1" d="M18.5 8h3m-3 9h3" />
      </g>
    </g>
    <path v-else-if="name === 'sound'" d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m2.7-8.7a8 8 0 0 1 0 11.4" />
    <g v-else-if="name === 'turtle'" stroke-width="1.6">
      <path d="M2.5 14a7.5 7.5 0 0 1 15 0Zm1.5 0-.8 3.2a1 1 0 0 0 1 1.3H6l2-3h4l2 3h2a1 1 0 0 0 1-1.3l-.8-3.2" />
      <path d="m7 7.2 1.5 3h3l1.5-3m-4.5 3L6 14m5.5-3.8L14 14m3.4-1 .5-2.9A2.5 2.5 0 1 1 20.4 13H19l-2.4 2.5" />
      <circle cx="20.4" cy="10" r=".8" fill="currentColor" stroke="none" />
    </g>
    <path v-else-if="name === 'play'" d="m9 5 11 7-11 7z" fill="currentColor" />
    <path v-else-if="name === 'pause'" d="M9 5v14m6-14v14" stroke-width="3" />
    <rect v-else-if="name === 'stop'" x="5" y="5" width="14" height="14" rx="2" fill="currentColor" stroke="none" />
    <g v-else-if="name === 'spinner'" class="audio-spinner" stroke-width="3">
      <circle cx="12" cy="12" r="9" opacity=".25" />
      <path d="M12 3a9 9 0 1 1-9 9" />
    </g>
    <path v-else-if="name === 'left'" d="M19 12H5m0 0 6 6m-6-6 6-6" />
    <path v-else-if="name === 'right'" d="M5 12h14m0 0-6-6m6 6-6 6" />
    <path v-else-if="name === 'up'" d="m6 15 6-6 6 6" />
    <path v-else-if="name === 'down'" d="m6 9 6 6 6-6" />
    <path v-else-if="name === 'translate'" d="M3 6h12m-6-3v3m4 0c-1 6-5 9-10 11m3-8c1 3 3 5 6 7m1 4 4-9 4 9m-6.5-3h5" />
    <path v-else-if="name === 'close'" d="m6 6 12 12M6 18 18 6" />
    <g v-else-if="name === 'copy'">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h8" />
    </g>
    <path v-else-if="name === 'check'" d="m5 12.5 4.5 4.5L19 7.5" />
    <path v-else-if="name === 'flag'" d="M5 21V4c5-2.5 9 2.5 14 0v10c-5 2.5-9-2.5-14 0" />
    <!-- mark-github, do Octicons (MIT, © GitHub). -->
    <path v-else-if="name === 'github'" fill="currentColor" stroke="none" transform="scale(1.5)" d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656" />
    <g v-else-if="name === 'search'">
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 5 5" />
    </g>
    <g v-else-if="name === 'theme'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" stroke="none" />
    </g>
    <path v-else-if="name === 'moon'" d="M20.7 14.4A9 9 0 0 1 9.6 3.3a9 9 0 1 0 11.1 11.1Z" />
    <g v-else-if="name === 'sun'">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
    </g>
    <path v-else d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zm0 0 8-8" />
  </svg>
</template>
