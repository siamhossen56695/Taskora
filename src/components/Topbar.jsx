import { useApp } from '../context/AppContext.jsx'
import SearchBar from './SearchBar.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import Icon from './Icon.jsx'

export default function Topbar() {
  const { openEditor } = useApp()
  return (
    <header className="topbar">
      <div className="topbar-brand">
        <span className="brand-mark" aria-hidden="true">
          <Icon name="logo" size={19} strokeWidth={1.9} />
        </span>
        <span className="brand-name">Taskora</span>
      </div>

      <SearchBar />

      <div className="topbar-actions">
        <button className="btn btn-primary add-btn" onClick={() => openEditor()}>
          <Icon name="plus" size={18} strokeWidth={2.2} />
          <span>Add task</span>
        </button>
        <ThemeToggle />
      </div>
    </header>
  )
}
