import { useApp } from '../context/AppContext.jsx'
import Icon from './Icon.jsx'

export default function SearchBar() {
  const { search, setSearch } = useApp()
  return (
    <div className="search">
      <Icon name="search" size={18} className="search-icon" />
      <input
        className="search-input"
        type="search"
        placeholder="Search tasks"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search tasks"
      />
      {search && (
        <button className="search-clear" aria-label="Clear search" onClick={() => setSearch('')}>
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  )
}
