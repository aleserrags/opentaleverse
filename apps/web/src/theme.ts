import { ref, watch } from 'vue'

type Theme = 'system' | 'light' | 'dark'

const root = document.documentElement
const storageKey = root.dataset.themeKey!
const systemTheme = matchMedia('(prefers-color-scheme: dark)')
const colorScheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')!
// O HTML já aplicou a preferência salva. Sem escolha ou com armazenamento bloqueado, vale o sistema.
const initial = root.dataset.theme

function applyTheme(value: Theme) {
  root.dataset.theme = value === 'system'
    ? (systemTheme.matches ? 'dark' : 'light')
    : value
  colorScheme.content = value === 'system' ? 'light dark' : value
}

export const theme = ref<Theme>(initial === 'light' || initial === 'dark' ? initial : 'system')
applyTheme(theme.value)
systemTheme.addEventListener('change', () => {
  if (theme.value === 'system') applyTheme('system')
})

watch(theme, (value) => {
  applyTheme(value)
  try {
    if (value === 'system') localStorage.removeItem(storageKey)
    else localStorage.setItem(storageKey, value)
  } catch {
    // Keep the current choice even if it cannot be saved.
  }
}, { flush: 'sync' })
