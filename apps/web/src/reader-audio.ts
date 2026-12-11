import { onBeforeUnmount, ref } from 'vue'
import type { PackedAudio } from './content.generated'

type Mode = 'narration' | 'sentence' | 'word'
const maxWordPacks = 3

export function useReaderAudio() {
  const player = new Audio()
  const mode = ref<Mode>()
  const playing = ref(false)
  const pending = ref(false)
  const position = ref(0)
  const spokenTime = ref<number>()
  const message = ref('')
  let request: AbortController | undefined
  let narration: { source: string; blob: string } | undefined
  let word: { source: string; blob: string } | undefined
  const wordPacks = new Map<string, Blob>()
  let endpoint: number | undefined
  let frame = 0

  function update() {
    const time = player.currentTime
    if (mode.value === 'narration') position.value = time
    if (mode.value !== 'word' && mode.value) spokenTime.value = time
    if (endpoint !== undefined && time >= endpoint) {
      player.pause()
      spokenTime.value = undefined
    }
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
    mode.value = undefined
    playing.value = false
    spokenTime.value = undefined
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

  async function play(source: string | PackedAudio, kind: Mode, start = 0, end?: number) {
    request?.abort()
    const current = new AbortController()
    request = current
    player.pause()
    mode.value = undefined
    spokenTime.value = undefined
    endpoint = end
    message.value = ''
    pending.value = true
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
      player.currentTime = start
      await player.play()
    } catch (error) {
      if (!current.signal.aborted) {
        mode.value = undefined
        message.value = error instanceof DOMException && error.name === 'NotAllowedError'
          ? 'Toque novamente no botão de áudio para iniciar a reprodução.'
          : 'O áudio está indisponível. Tente novamente.'
      }
    } finally {
      if (!current.signal.aborted) pending.value = false
    }
  }

  function pause() {
    player.pause()
    update()
    playing.value = false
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
    request?.abort()
    player.pause()
    player.removeAttribute('src')
    player.load()
    if (narration) URL.revokeObjectURL(narration.blob)
    if (word) URL.revokeObjectURL(word.blob)
    narration = undefined
    word = undefined
    wordPacks.clear()
    endpoint = undefined
    playing.value = false
    pending.value = false
    mode.value = undefined
    position.value = 0
    spokenTime.value = undefined
    message.value = ''
    cancelAnimationFrame(frame)
  }

  onBeforeUnmount(reset)
  return { mode, playing, pending, position, spokenTime, message, play, pause, seek, reset }
}
