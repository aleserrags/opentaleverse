import { onBeforeUnmount, ref } from 'vue'
import type { PackedAudio } from './content.generated'

export type AudioMode = 'narration' | 'sentence' | 'word'
export type AudioSpeed = 'normal' | 'slow'
const slowRate = 0.6
const slowSkipSeconds = 0.25
const maxWordPacks = 3

// Testa a velocidade antes de oferecer o botão, sem carregar nenhuma mídia.
function supportsSlowPlayback(player: HTMLAudioElement & { webkitPreservesPitch?: boolean; mozPreservesPitch?: boolean }) {
  const keys = ['preservesPitch', 'webkitPreservesPitch', 'mozPreservesPitch'] as const
  const pitch = keys.find(key => key in player)
  if (!pitch || !('playbackRate' in player)) return false
  try {
    player[pitch] = true
    player.playbackRate = slowRate
    const supported = player[pitch] && Math.abs(player.playbackRate - slowRate) < 0.001
    player.playbackRate = 1
    return supported
  } catch {
    return false
  }
}

export function useReaderAudio() {
  const player = new Audio()
  const canSlow = supportsSlowPlayback(player)
  const clipSpeed = ref<AudioSpeed>('normal')
  const mode = ref<AudioMode>()
  const playing = ref(false)
  const pending = ref(false)
  const loading = ref<AudioMode>()
  const position = ref(0)
  const spokenTime = ref<number>()
  const message = ref('')
  let request: AbortController | undefined
  let narration: { source: string; blob: string } | undefined
  let word: { source: string; blob: string } | undefined
  const wordPacks = new Map<string, Blob>()
  let endpoint: number | undefined
  let frame = 0
  let loadingTimer: number | undefined

  // Bloqueia novos toques de imediato, mas só indica a espera em carregamentos demorados.
  function setPending(kind?: AudioMode) {
    window.clearTimeout(loadingTimer)
    pending.value = kind !== undefined
    loading.value = undefined
    if (kind) loadingTimer = window.setTimeout(() => { loading.value = kind }, 200)
  }

  function update() {
    const time = player.currentTime
    if (mode.value === 'narration') position.value = time
    if (mode.value !== 'word' && mode.value) spokenTime.value = time
    if (endpoint !== undefined && time >= endpoint) stop()
  }

  function tick() {
    update()
    if (!player.paused) frame = requestAnimationFrame(tick)
  }

  player.addEventListener('timeupdate', update)
  player.addEventListener('playing', () => {
    playing.value = true
    cancelAnimationFrame(frame)
    tick()
  })
  player.addEventListener('pause', () => {
    playing.value = false
    cancelAnimationFrame(frame)
  })
  player.addEventListener('ended', () => {
    if (mode.value === 'narration') position.value = 0
    stop()
  })
  player.addEventListener('error', () => {
    if (player.getAttribute('src')) {
      playing.value = false
      spokenTime.value = undefined
      message.value = 'O áudio está indisponível. Tente novamente.'
    }
  })

  async function fetchClip(source: string | PackedAudio, signal: AbortSignal) {
    const pack = typeof source === 'string' ? undefined : source
    const path = typeof source === 'string' ? source : source.url
    let blob = pack ? wordPacks.get(path) : undefined
    if (!blob) {
      const response = await fetch(path, { signal })
      const expectedType = pack ? 'application/octet-stream' : 'audio/'
      if (!response.ok || !response.headers.get('content-type')?.includes(expectedType)) throw new Error('Áudio ausente')
      blob = await response.blob()
    }
    if (!pack) return blob

    const { startByte, byteLength } = pack
    const endByte = startByte + byteLength
    if (!Number.isSafeInteger(startByte) || !Number.isSafeInteger(byteLength) ||
        startByte < 0 || byteLength <= 0 || endByte > blob.size) {
      throw new Error('Trecho de áudio inválido')
    }
    if (!signal.aborted) {
      wordPacks.delete(path)
      wordPacks.set(path, blob)
      const oldest = wordPacks.keys().next().value
      if (wordPacks.size > maxWordPacks && oldest) wordPacks.delete(oldest)
    }
    return blob.slice(startByte, endByte, 'audio/mpeg')
  }

  async function play(
    source: string | PackedAudio,
    kind: AudioMode,
    { start = 0, end, speed = 'normal' }: { start?: number; end?: number; speed?: AudioSpeed } = {},
  ) {
    stop()
    const slow = canSlow && kind !== 'narration' && speed === 'slow'
    clipSpeed.value = slow ? 'slow' : 'normal'
    const current = new AbortController()
    request = current
    message.value = ''
    setPending(kind)
    try {
      const key = typeof source === 'string' ? source : `${source.url}#${source.startByte}:${source.byteLength}`
      const cached = kind === 'word' ? word : narration
      let url = cached?.source === key ? cached.blob : undefined
      if (!url) {
        const blob = await fetchClip(source, current.signal)
        if (current.signal.aborted) return
        url = URL.createObjectURL(blob)
        if (kind === 'word') {
          if (word) URL.revokeObjectURL(word.blob)
          word = { source: key, blob: url }
        } else {
          if (narration) URL.revokeObjectURL(narration.blob)
          narration = { source: key, blob: url }
        }
      }
      if (player.src !== url) player.src = url
      mode.value = kind
      // A frase e a página compartilham o MP3: restaure 1× mesmo sem troca de mídia.
      if (canSlow) player.playbackRate = slow ? slowRate : 1
      endpoint = end
      // Pule só o silêncio inicial do Kokoro. O fim da frase continua no tempo original.
      const slowStart = start + slowSkipSeconds
      player.currentTime = slow && (end === undefined || slowStart < end) ? slowStart : start
      await player.play()
    } catch (error) {
      if (!current.signal.aborted) {
        mode.value = undefined
        message.value = error instanceof DOMException && error.name === 'NotAllowedError'
          ? 'Toque novamente no botão de áudio para iniciar a reprodução.'
          : 'O áudio está indisponível. Tente novamente.'
      }
    } finally {
      if (!current.signal.aborted) setPending()
    }
  }

  function pause() {
    player.pause()
    update()
    playing.value = false
  }

  // Encerra o trecho ou a frase sem perder a posição da narração nem os áudios já baixados.
  function stop() {
    request?.abort()
    player.pause()
    cancelAnimationFrame(frame)
    endpoint = undefined
    playing.value = false
    setPending()
    mode.value = undefined
    spokenTime.value = undefined
  }

  function seek(time: number, source: string, duration: number) {
    const target = Math.min(time, Math.max(0, duration - 0.05))
    if (mode.value === 'narration' && narration?.source === source) {
      player.currentTime = target
      spokenTime.value = target
    }
    position.value = target
  }

  function reset() {
    stop()
    player.removeAttribute('src')
    player.load()
    if (narration) URL.revokeObjectURL(narration.blob)
    if (word) URL.revokeObjectURL(word.blob)
    narration = undefined
    word = undefined
    wordPacks.clear()
    position.value = 0
    message.value = ''
  }

  onBeforeUnmount(reset)
  return {
    mode, playing, pending, loading, position, spokenTime, message, play, pause, stop, seek, reset,
    canSlow, clipSpeed,
  }
}
