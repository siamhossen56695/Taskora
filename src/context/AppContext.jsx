import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { loadTasks, saveTasks, seedTasks } from '../lib/storage.js'
import { makeTask, toggleComplete } from '../lib/tasks.js'
import { useTheme } from '../hooks/useTheme.js'

const AppContext = createContext(null)

function tasksReducer(state, action) {
  switch (action.type) {
    case 'add':
      return [makeTask(action.task), ...state]
    case 'update':
      return state.map((t) => (t.id === action.task.id ? { ...t, ...action.task } : t))
    case 'delete':
      return state.filter((t) => t.id !== action.id)
    case 'toggle':
      return toggleComplete(state, action.id)
    case 'clearCompleted':
      return state.filter((t) => !t.completed)
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [tasks, dispatch] = useReducer(tasksReducer, undefined, () => loadTasks() ?? seedTasks())
  const [view, setView] = useState('today')
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState([])
  const [editor, setEditor] = useState({ open: false, task: null })
  const { theme, toggle: toggleTheme } = useTheme()

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  const actions = useMemo(
    () => ({
      addTask: (task) => dispatch({ type: 'add', task }),
      updateTask: (task) => dispatch({ type: 'update', task }),
      deleteTask: (id) => dispatch({ type: 'delete', id }),
      toggleTask: (id) => dispatch({ type: 'toggle', id }),
      clearCompleted: () => dispatch({ type: 'clearCompleted' }),
    }),
    [],
  )

  const togglePriority = useCallback((p) => {
    setPriorityFilter((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]))
  }, [])

  const openEditor = useCallback((task = null) => setEditor({ open: true, task }), [])
  const closeEditor = useCallback(() => setEditor({ open: false, task: null }), [])

  const value = {
    tasks,
    view,
    setView,
    search,
    setSearch,
    priorityFilter,
    togglePriority,
    setPriorityFilter,
    editor,
    openEditor,
    closeEditor,
    theme,
    toggleTheme,
    ...actions,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
