import { lazy, Suspense, useState, useEffect, useMemo, useCallback } from 'react'

import { useTrip } from './context/TripProvider'
import { createDay, createActivity } from './context/tripReducer'
import { validateBudget, validateDay } from './utils/validators'
import { CATEGORIES } from './utils/helpers'

import Header from './components/Header'
import Toolbar from './components/Toolbar'
import ItineraryBoard from './components/ItineraryBoard'
import ConfirmDialog, { ModalShell } from './components/ConfirmDialog'
import Toast from './components/Toast'

import './App.css'

const ActivityDetailModal = lazy(() => import('./components/ActivityDetailModal'))

const ConflictModal = lazy(() => import('./components/ConflictModal'))

function readFilters() {
  const params = new URLSearchParams(window.location.search)

  return {
    query: params.get('q') || '',
    tags: params.getAll('tag').filter((tag) => CATEGORIES.includes(tag)),
  }
}

function SettingsModal({ type, initialValue, onSave, onClose }) {
  const [value, setValue] = useState(initialValue)
  const [error, setError] = useState('')

  const isBudget = type === 'budget'

  function handleSubmit(event) {
    event.preventDefault()

    const valid = isBudget ? validateBudget(value) : validateDay(value)

    if (!valid) {
      setError('Please enter a valid value.')
      return
    }

    onSave(isBudget ? Number(value) : value.trim())
  }

  return (
    <ModalShell title={isBudget ? 'Edit Trip Budget' : 'Create New Day'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block font-semibold">
          {isBudget ? 'Budget (L.E.)' : 'Day Name'}

          <input
            type={isBudget ? 'number' : 'text'}
            min={isBudget ? 0 : undefined}
            step={isBudget ? '0.01' : undefined}
            value={value}
            aria-invalid={Boolean(error)}
            onChange={(event) => setValue(event.target.value)}
            className="w-full mt-2 bg-white text-dark-rose border border-rose rounded-xl p-3"
          />
        </label>

        {error && <p role="alert">{error}</p>}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="bg-lavender text-dark-rose rounded-xl px-5 py-2"
          >
            Cancel
          </button>

          <button type="submit" className="bg-dark-rose text-white rounded-xl px-5 py-2">
            Save
          </button>
        </div>
      </form>
    </ModalShell>
  )
}

function LoadingModal() {
  return (
    <div
      role="status"
      className="fixed bottom-6 left-6 bg-dark-rose text-white rounded-xl p-4 shadow-lg"
    >
      Loading dialog...
    </div>
  )
}

export default function App() {
  const {
    trip,
    loading,
    canUndo,
    canRedo,
    pendingCount,
    conflict,
    toast,
    online,
    syncing,
    syncMode,
    setSyncMode,
    mutate,
    undo,
    redo,
    keepLocal,
    useServer,
    notify,
    clearToast,
  } = useTrip()

  const [query, setQuery] = useState(() => readFilters().query)
  const [tags, setTags] = useState(() => readFilters().tags)

  const [theme, setTheme] = useState('light')
  const [currency, setCurrency] = useState('EGP')

  const [editor, setEditor] = useState(null)
  const [settings, setSettings] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const [dismissedConflict, setDismissedConflict] = useState(null)

  const activeDays = useMemo(() => trip?.days.filter((day) => !day.archived) || [], [trip])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')

    return () => {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    params.delete('q')
    params.delete('tag')

    if (query.trim()) {
      params.set('q', query)
    }

    tags.forEach((tag) => params.append('tag', tag))

    const search = params.toString()

    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`,
    )
  }, [query, tags])

  useEffect(() => {
    function handlePopState() {
      const filters = readFilters()

      setQuery(filters.query)
      setTags(filters.tags)
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  const handleAddDay = useCallback(() => {
    setSettings({ type: 'day' })
  }, [])

  const handleAdd = useCallback((dayId) => {
    setEditor({ dayId, activity: null })
  }, [])

  const handleQuickAdd = useCallback(() => {
    if (!activeDays.length) {
      handleAddDay()
      return
    }

    handleAdd(activeDays[0].id)
  }, [activeDays, handleAddDay, handleAdd])

  const handleEdit = useCallback((dayId, activity) => {
    setEditor({ dayId, activity })
  }, [])

  const handleDelete = useCallback((dayId, activity) => {
    setConfirmation({
      title: 'Delete Activity',
      message: `Are you sure you want to delete "${activity.title}"?`,
      action: 'DELETE_ACTIVITY',
      payload: {
        dayId,
        activityId: activity.id,
      },
    })
  }, [])

  const handleArchive = useCallback((day) => {
    setConfirmation({
      title: 'Archive Day',
      message: `Are you sure you want to archive "${day.title}"?`,
      action: 'ARCHIVE_DAY',
      payload: { id: day.id },
    })
  }, [])

  const handleRename = useCallback(
    (id, title) => {
      mutate('RENAME_DAY', { id, title })
    },
    [mutate],
  )

  const handleMove = useCallback(
    (activityId, fromDayId, toDayId, beforeId) => {
      mutate('MOVE_ACTIVITY', {
        activityId,
        fromDayId,
        toDayId,
        beforeId,
      })

      notify('Activity moved.')
    },
    [mutate, notify],
  )

  const handleBudget = useCallback(() => {
    setSettings({ type: 'budget' })
  }, [])

  function handleSaveActivity(dayId, data) {
    if (editor.activity) {
      mutate('UPDATE_ACTIVITY', {
        dayId: editor.dayId,
        activityId: editor.activity.id,
        changes: data,
      })
    } else {
      mutate('ADD_ACTIVITY', {
        dayId,
        activity: createActivity(data),
      })
    }

    setEditor(null)
  }

  function handleSaveSettings(value) {
    if (settings.type === 'budget') {
      mutate('SET_BUDGET', value)
    } else {
      mutate('ADD_DAY', createDay(value))
    }

    setSettings(null)
  }

  function handleConfirm() {
    mutate(confirmation.action, confirmation.payload)
    setConfirmation(null)
  }

  function handleSeed() {
    const names = [
      'Museum Visit',
      'Breakfast',
      'City Tour',
      'Hotel Check-in',
      'Shopping',
      'Dinner',
      'Airport Transfer',
      'Beach Walk',
      'Historical Landmark',
      'Coffee Break',
    ]

    const seededDays = Array.from({ length: 5 }, (_, dayIndex) => {
      const day = createDay(`Demo Day ${dayIndex + 1}`)

      const activities = Array.from({ length: 104 }, (_, index) =>
        createActivity({
          title: `${names[index % names.length]} ${index + 1}`,
          notes: `Explore the destination on day ${dayIndex + 1}.`,
          duration: 30 + (index % 6) * 15,
          cost: 100 + (index % 10) * 50,
          tags: [CATEGORIES[index % CATEGORIES.length]],
        }),
      )

      return {
        ...day,
        activities,
      }
    })

    setConfirmation({
      title: 'Generate Demo Activities',
      message: 'Add 520 sample activities across five new days?',
      action: 'REPLACE_TRIP',
      payload: {
        ...trip,
        days: [...trip.days, ...seededDays],
      },
    })
  }

  const showConflict =
    conflict && dismissedConflict !== conflict && !editor && !settings && !confirmation

  useEffect(() => {
    function handleKeyDown(event) {
      if (
        event.target?.matches?.('input, textarea, select') ||
        event.target?.isContentEditable ||
        editor ||
        settings ||
        confirmation ||
        showConflict
      ) {
        return
      }

      if (!event.ctrlKey && !event.metaKey) return

      const key = event.key.toLowerCase()

      if (key === 'z') {
        event.preventDefault()

        if (event.shiftKey) {
          redo()
        } else {
          undo()
        }
      }

      if (key === 'y') {
        event.preventDefault()
        redo()
      }

      if (key === 'n') {
        event.preventDefault()
        handleQuickAdd()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [undo, redo, handleQuickAdd, editor, settings, confirmation, showConflict])

  if (loading || !trip) {
    return (
      <div role="status" className="max-w-7xl mx-auto p-8 space-y-6">
        <p className="font-semibold">Loading your planner...</p>

        <div className="h-48 bg-lavender rounded-3xl animate-pulse" />

        <div className="h-24 bg-pastel-pink rounded-3xl animate-pulse" />

        <div className="grid grid-cols-3 gap-5">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-64 bg-lavender rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">
      <Header trip={trip} currency={currency} />

      <Toolbar
        query={query}
        setQuery={setQuery}
        tags={tags}
        setTags={setTags}
        currency={currency}
        setCurrency={setCurrency}
        theme={theme}
        setTheme={setTheme}
        onAddDay={handleAddDay}
        onAddActivity={handleQuickAdd}
        onBudget={handleBudget}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        online={online}
        syncing={syncing}
        pendingCount={pendingCount}
        syncMode={syncMode}
        setSyncMode={setSyncMode}
        onSeed={handleSeed}
      />

      {conflict && dismissedConflict === conflict && (
        <div className="bg-lavender text-dark-rose rounded-xl p-4">
          <p>Synchronization paused: unresolved conflict.</p>

          <button
            onClick={() => setDismissedConflict(null)}
            className="bg-dark-rose text-white px-4 py-2 rounded-xl mt-3"
          >
            Resolve Conflict
          </button>
        </div>
      )}

      <ItineraryBoard
        days={trip.days}
        currency={currency}
        query={query}
        tags={tags}
        onAddDay={handleAddDay}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onMove={handleMove}
        onRename={handleRename}
        onArchive={handleArchive}
      />

      <footer className="text-center text-sm py-6 border-t border-rose">
        <p>Smart Trip & Itinerary Planner</p>
        <p className="mt-2">SW302 — User Interface Development</p>
        <p className="mt-2">Designed by Nourhan Samir</p>
      </footer>

      {editor && (
        <Suspense fallback={<LoadingModal />}>
          <ActivityDetailModal
            activity={editor.activity}
            dayId={editor.dayId}
            days={activeDays}
            onSave={handleSaveActivity}
            onClose={() => setEditor(null)}
          />
        </Suspense>
      )}

      {settings && (
        <SettingsModal
          type={settings.type}
          initialValue={settings.type === 'budget' ? trip.budget : ''}
          onSave={handleSaveSettings}
          onClose={() => setSettings(null)}
        />
      )}

      {confirmation && (
        <ConfirmDialog
          title={confirmation.title}
          message={confirmation.message}
          onConfirm={handleConfirm}
          onCancel={() => setConfirmation(null)}
        />
      )}

      {showConflict && (
        <Suspense fallback={<LoadingModal />}>
          <ConflictModal
            conflict={conflict}
            onKeepLocal={keepLocal}
            onUseServer={useServer}
            onClose={() => setDismissedConflict(conflict)}
          />
        </Suspense>
      )}

      <Toast toast={toast} onClose={clearToast} />
    </div>
  )
}
