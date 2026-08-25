import { useEffect } from 'react'
import { AppProvider, useApp } from './context/AppContext.jsx'
import Sidebar from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import ProgressHero from './components/ProgressHero.jsx'
import TaskList from './components/TaskList.jsx'
import TaskModal from './components/TaskModal.jsx'
import MobileTabBar from './components/MobileTabBar.jsx'
import Aura from './components/Aura.jsx'
import Icon from './components/Icon.jsx'

const TITLES = { upcoming: 'Upcoming', completed: 'Completed' }

function Shell() {
  const { view, openEditor, editor, tasks, clearCompleted } = useApp()

  // Prevent background scroll while the editor is open.
  useEffect(() => {
    document.body.classList.toggle('modal-open', editor.open)
    return () => document.body.classList.remove('modal-open')
  }, [editor.open])

  const hasCompleted = tasks.some((t) => t.completed)

  return (
    <>
      {/* Atmosphere. Both sit below .app (z-index 1) so the glass panels blur them
          through instead of covering them. */}
      <Aura />
      <div className="grain" aria-hidden="true" />

      <div className="app">
        <Sidebar />

        <div className="main">
          <Topbar />
          <main className="content">
            {view === 'today' && <ProgressHero />}
            {view !== 'today' && (
              <div className="content-head">
                <h1 className="content-title">{TITLES[view]}</h1>
                {view === 'completed' && hasCompleted && (
                  <button className="btn btn-ghost btn-sm" onClick={clearCompleted}>
                    Clear all
                  </button>
                )}
              </div>
            )}
            <TaskList />

            <footer className="credit">
              <span className="credit-by">
                Crafted by <span className="credit-name">SIAM</span>
              </span>
              <a
                className="credit-social"
                href="https://www.facebook.com/siam56691"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="SIAM on Facebook"
              >
                <Icon name="facebook" size={15} />
              </a>
            </footer>
          </main>
        </div>

        <MobileTabBar />
        <button className="fab" aria-label="Add task" onClick={() => openEditor()}>
          <Icon name="plus" size={24} strokeWidth={2.4} />
        </button>

        <TaskModal />
      </div>
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
