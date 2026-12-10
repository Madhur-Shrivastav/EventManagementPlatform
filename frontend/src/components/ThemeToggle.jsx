import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import '../theme.css'

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('theme')
    if (saved) return saved
  } catch { /* storage unavailable */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const applyTheme = theme => document.documentElement.classList.toggle('dark', theme === 'dark')

// Runs when the app loads, so public and sign-in pages get the theme too.
applyTheme(getInitialTheme())

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getInitialTheme)
  const isDark = theme === 'dark'

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const toggle = () => {
    const next = isDark ? 'light' : 'dark'
    setTheme(next)
    try { localStorage.setItem('theme', next) } catch { /* storage unavailable */ }
  }

  return (
    <button type="button" onClick={toggle} aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100">
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  )
}
