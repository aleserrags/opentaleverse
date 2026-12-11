import { ref, watch } from 'vue'

type Theme = 'system' | 'light' | 'dark'

const storageKey = 'opentaleverse:theme'
const systemTheme = matchMedia('(prefers-color-scheme: dark)')

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // The theme also works when the browser blocks local storage.
  }
  return 'system'
}

function applyTheme(value: Theme) {
  document.documentElement.dataset.theme = value === 'system'
    ? (systemTheme.matches ? 'dark' : 'light')
    : value
}

export const theme = ref<Theme>(readTheme())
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
