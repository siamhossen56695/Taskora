import { useEffect, useState } from 'react'

const KEY = 'taskora.theme'

// Theme is applied to <html data-theme> in index.html before paint; this keeps React in sync
// and persists changes.
export function useTheme() {
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute('data-theme') || 'light',
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(KEY, theme)
    } catch (e) {
      /* non-fatal */
    }
  }, [theme])

  const toggle = () => setTheme((p) => (p === 'dark' ? 'light' : 'dark'))
  return { theme, setTheme, toggle }
}
