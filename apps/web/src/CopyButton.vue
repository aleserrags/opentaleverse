<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import Icon from './Icon.vue'

const props = defineProps<{ text: string; label: string }>()
const emit = defineEmits<{ result: [copied: boolean] }>()
const copied = ref(false)
let timer: number | undefined

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Em HTTP pela rede local (./run dev --lan) o navegador não oferece a API de área de transferência.
    const focused = document.activeElement
    const field = document.createElement('textarea')
    field.value = text
    field.readOnly = true
    field.className = 'clipboard-field'
    // Com uma janela modal aberta, o restante da página fica inerte e não aceita seleção.
    ;(focused?.closest('dialog') ?? document.body).append(field)
    field.select()
    field.setSelectionRange(0, text.length)
    const success = document.execCommand('copy')
    field.remove()
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true })
    return success
  }
}

async function copy() {
  const success = await writeClipboard(props.text)
  window.clearTimeout(timer)
  copied.value = success
  if (success) timer = window.setTimeout(() => { copied.value = false }, 2000)
  emit('result', success)
}

onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <button class="button icon-button help-copy" type="button" :aria-label="label" :title="label" @click="copy">
    <Icon :name="copied ? 'check' : 'copy'" />
  </button>
  <span class="visually-hidden" role="status">{{ copied ? 'Texto copiado' : '' }}</span>
</template>
