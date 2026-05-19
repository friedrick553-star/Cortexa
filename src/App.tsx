import { useCallback, useEffect, useState } from 'react'
import './dashboard.css'
import cortexaLogo from './assets/Logo.png'
import { FULL_CHATGPT_SETUP } from './content/snippets'
import { StageContent, type NavKey } from './dashboardViews'

type Theme = 'dark' | 'light'

const THEME_KEY = 'cortexa-theme'

function getInitialTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

const SIDEBAR: { section: string; items: { id: NavKey; label: string; icon: string }[] }[] = [
  { section: '', items: [{ id: 'dashboard', label: 'Dashboard', icon: '⌂' }] },
  {
    section: 'System',
    items: [
      { id: 'pipeline', label: 'Hiring pipeline', icon: '◆' },
      { id: 'onboarding', label: 'Onboarding', icon: '✦' },
      { id: 'tasks', label: 'Task library', icon: '▤' },
      { id: 'va', label: 'VA management', icon: '◎' },
      { id: 'prompts', label: 'Prompt settings', icon: '⚙' },
      { id: 'templates', label: 'Templates', icon: '☰' },
      { id: 'channels', label: 'Channels', icon: '◇' },
    ],
  },
]

export default function App() {
  const [view, setView] = useState<NavKey>('dashboard')
  const [stageAnchor, setStageAnchor] = useState<string | null>(null)
  const [focusSlug, setFocusSlug] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 2200)
  }, [])

  const clearStageAnchor = useCallback(() => setStageAnchor(null), [])

  const navigate = useCallback((next: NavKey, anchor?: string | null) => {
    if (next === 'promptFocus') {
      setView('promptFocus')
      setFocusSlug(anchor ?? null)
      setStageAnchor(null)
      return
    }
    setFocusSlug(null)
    setView(next)
    setStageAnchor(anchor != null ? anchor : null)
  }, [])

  const copyText = useCallback(
    async (text: string, msg: string) => {
      try {
        await navigator.clipboard.writeText(text)
        showToast(msg)
      } catch {
        showToast('Copy blocked — select text manually.')
      }
    },
    [showToast],
  )

  return (
    <div className="dash-root">
      {toast ? <div className="dash-toast">{toast}</div> : null}

      <header className="dash-topbar">
        <div className="dash-topbar__inner">
          <div className="dash-topbar__brand">
            <div className="dash-topbar__logo-wrap">
              <img src={cortexaLogo} alt="Cortexa AI" className="dash-topbar__logo-img" />
            </div>
            <div>
              <h1 className="dash-topbar__title">Cortexa Virtual Assistant</h1>
              <p className="dash-topbar__sub">Structured hiring and operations for remote assistant programs</p>
            </div>
          </div>
          <button
            type="button"
            className="dash-theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? (
              <svg className="dash-theme-toggle__svg" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="12" cy="12" r="4.25" stroke="currentColor" strokeWidth="2" />
                <path
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  d="M12 3v2.25M12 18.75V21M5.11 5.11l1.59 1.59M17.3 17.3l1.59 1.59M3 12h2.25M18.75 12H21M5.11 18.89l1.59-1.59M17.3 6.7l1.59-1.59"
                />
              </svg>
            ) : (
              <svg
                className="dash-theme-toggle__svg dash-theme-toggle__svg--moon"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
              >
                <path d="M21.752 15.002A9.718 9.718 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <div className="dash-workspace">
        <aside className="dash-sidebar">
          <div className="dash-sidebar__scroll">
            {SIDEBAR.map((block) => (
              <div key={block.section || 'main'}>
                {block.section ? <div className="dash-nav-section">{block.section}</div> : null}
                {block.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`dash-nav-btn${view === item.id || (view === 'promptFocus' && item.id === 'dashboard') ? ' dash-nav-btn--active' : ''}`}
                    onClick={() => navigate(item.id)}
                  >
                    <span className="dash-nav-icon">{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
            ))}

            <div className="dash-nav-section dash-quick">Quick actions</div>
            <button type="button" className="dash-quick-btn" onClick={() => copyText(FULL_CHATGPT_SETUP, 'Full setup copied.')}>
              ⧉ Copy hiring setup
            </button>
            <button type="button" className="dash-quick-btn" onClick={() => navigate('tasks')}>
              ▤ Open task library
            </button>
            <button type="button" className="dash-quick-btn" onClick={() => navigate('templates')}>
              ☰ See all prompts
            </button>
          </div>
        </aside>

        <main className="dash-stage">
          <StageContent
            view={view}
            navigate={navigate}
            stageAnchor={stageAnchor}
            clearStageAnchor={clearStageAnchor}
            focusSlug={focusSlug}
            copyText={copyText}
          />
        </main>
      </div>
    </div>
  )
}
