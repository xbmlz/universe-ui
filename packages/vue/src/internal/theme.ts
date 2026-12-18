import type { Ref } from 'vue'
import { useEventListener, usePreferredDark } from '@vueuse/core'
import { computed, onMounted, shallowRef, watch } from 'vue'

export const THEME_STORAGE_KEY = 'vitepress-theme-appearance'
export type ThemeMode = 'auto' | 'light' | 'dark'

export interface UseThemeOptions {
  /** localStorage key used to persist the mode. Defaults to THEME_STORAGE_KEY. */
  storageKey?: string
  /** Mode used when no stored preference exists. Defaults to `auto`. */
  initialMode?: ThemeMode
  /**
   * Element that receives the `dark` class. Defaults to `document.documentElement`.
   * Pass a getter to scope the theme to a subtree or leave `<html>` untouched.
   */
  target?: () => HTMLElement | null
}

export function resolveTheme(mode: ThemeMode, prefersDark: boolean): 'light' | 'dark' {
  return mode === 'auto'
    ? (prefersDark ? 'dark' : 'light')
    : mode
}

export function parseThemeMode(value: string | null | undefined): ThemeMode {
  return value === 'light' || value === 'dark' || value === 'auto'
    ? value
    : 'auto'
}

export interface UseThemeReturn {
  mode: Ref<ThemeMode>
  isDark: Ref<boolean>
  resolved: Ref<'light' | 'dark'>
  setMode: (mode: ThemeMode) => void
  toggle: () => void
}

export function useTheme(options: UseThemeOptions = {}): UseThemeReturn {
  const storageKey = options.storageKey ?? THEME_STORAGE_KEY
  const prefersDark = usePreferredDark()
  const mode = shallowRef<ThemeMode>(options.initialMode ?? 'auto')
  const isDark = computed(
    () => mode.value === 'dark' || (mode.value === 'auto' && prefersDark.value),
  )
  const resolved = computed<'light' | 'dark'>(() => (isDark.value ? 'dark' : 'light'))
  const target = shallowRef<Window | null>(null)

  function root() {
    if (options.target)
      return options.target()
    return typeof document === 'undefined'
      ? null
      : document.documentElement
  }

  function apply() {
    root()?.classList.toggle('dark', isDark.value)
  }

  function setMode(next: ThemeMode) {
    mode.value = next
    try {
      localStorage.setItem(storageKey, next)
    }
    catch {
      // Storage can be unavailable in private or sandboxed contexts.
    }
    apply()
  }

  function toggle() {
    setMode(isDark.value ? 'light' : 'dark')
  }

  // Restore and apply during setup on the client so the first paint already matches.
  // On the server, or when a custom target is not mounted yet, apply is a no-op.
  if (typeof window !== 'undefined') {
    let stored: string | null = null
    try {
      stored = localStorage.getItem(storageKey)
    }
    catch {
      stored = null
    }
    mode.value = stored == null
      ? options.initialMode ?? 'auto'
      : parseThemeMode(stored)
    apply()
  }

  onMounted(() => {
    target.value = window
    apply()
  })

  watch([mode, prefersDark], apply)
  useEventListener(target, 'storage', (event: StorageEvent) => {
    if (event.key !== storageKey)
      return
    mode.value = parseThemeMode(event.newValue)
    apply()
  })

  return {
    mode,
    isDark,
    resolved,
    setMode,
    toggle,
  }
}
