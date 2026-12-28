import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useLocale } from '@/lib/locale-context.ts'

type Theme = 'dark' | 'light'

const STORAGE_KEY = 'theme'

function readTheme(): Theme {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme
    if (attr === 'light' || attr === 'dark') return attr
  }
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'light' || saved === 'dark') return saved
    } catch {
      // Ignore storage access errors in restricted environments.
    }
  }
  return 'dark'
}

function applyTheme(theme: Theme) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content', theme === 'dark' ? '#111315' : '#f6f5ee')
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Ignore storage access errors in restricted environments.
    }
  }
}

export function ThemeToggle() {
  const { t } = useLocale()
  const [theme, setTheme] = useState<Theme>(readTheme)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return
      const next = event.newValue === 'light' ? 'light' : 'dark'
      setTheme(next)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const dark = theme === 'dark'
  const label = dark
    ? t('Cambiar a tema claro', 'Switch to light theme')
    : t('Cambiar a tema oscuro', 'Switch to dark theme')

  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      aria-label={label}
      title={label}
      aria-pressed={dark}
      className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-rule-strong bg-sheet text-ink transition-colors hover:border-ink hover:bg-paper"
    >
      {dark ? (
        <Sun className="size-4" aria-hidden />
      ) : (
        <Moon className="size-4" aria-hidden />
      )}
    </button>
  )
}
