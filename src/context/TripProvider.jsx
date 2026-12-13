import {
  createContext,
  useContext,
  useReducer,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react'

import { tripReducer, createInitialState } from './tripReducer'

import { loadTrip, saveTrip, loadQueue, saveQueue } from '../services/storage'

import { syncTrip } from '../services/api'

const TripContext = createContext(null)

function replay(base, queue) {
  return queue.reduce((history, item) => tripReducer(history, item.action), base)
}

const initialState = {
  base: null,
  history: null,
  queue: [],
  hydrated: false,
  conflict: null,
  toast: null,
}

function providerReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return {
        ...state,
        base: action.base,
        queue: action.queue,
        history: replay(action.base, action.queue),
        hydrated: true,
      }

    case 'MUTATE': {
      const history = tripReducer(state.history, action.item.action)

      if (history === state.history) return state

      return {
        ...state,
        history,
        queue: [...state.queue, action.item],
      }
    }

    case 'SYNC_SUCCESS': {
      if (state.queue[0]?.id !== action.id) return state

      const queue = state.queue.slice(1)

      return {
        ...state,
        base: action.base,
        queue,
        history: action.merged ? replay(action.base, queue) : state.history,
        conflict: null,
      }
    }

    case 'SYNC_FAILURE': {
      if (state.queue[0]?.id !== action.id) return state

      const queue = state.queue.slice(1)

      return {
        ...state,
        queue,
        history: replay(state.base, queue),
        conflict: null,
        toast: {
          type: 'error',
          message: 'Save failed. Changes were reverted.',
        },
      }
    }

    case 'CONFLICT':
      return {
        ...state,
        conflict: action.payload,
      }

    case 'KEEP_LOCAL':
      return {
        ...state,
        conflict: null,
        queue: state.queue.map((item, index) => (index === 0 ? { ...item, force: true } : item)),
      }

    case 'USE_SERVER': {
      if (!state.conflict) return state

      const base = {
        past: [...state.base.past, state.base.present],
        present: state.conflict.serverTrip,
        future: [],
      }

      const queue = state.queue.slice(1)

      return {
        ...state,
        base,
        queue,
        history: replay(base, queue),
        conflict: null,
        toast: {
          type: 'success',
          message: 'Server version restored.',
        },
      }
    }

    case 'SHOW_TOAST':
      return {
        ...state,
        toast: action.payload,
      }

    case 'CLEAR_TOAST':
      return {
        ...state,
        toast: null,
      }

    default:
      return state
  }
}

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(providerReducer, initialState)

  const [syncMode, setSyncMode] = useState('success')
  const [online, setOnline] = useState(navigator.onLine)
  const [syncing, setSyncing] = useState(false)

  const stateRef = useRef(state)
  const busyRef = useRef(false)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    dispatch({
      type: 'HYDRATE',
      base: loadTrip() || createInitialState(),
      queue: loadQueue(),
    })
  }, [])

  useEffect(() => {
    if (!state.hydrated) return

    saveTrip(state.base)
    saveQueue(state.queue)
  }, [state.base, state.queue, state.hydrated])

  const notify = useCallback((message, type = 'success') => {
    dispatch({
      type: 'SHOW_TOAST',
      payload: { message, type },
    })
  }, [])

  const clearToast = useCallback(() => {
    dispatch({ type: 'CLEAR_TOAST' })
  }, [])

  const mutate = useCallback((type, payload) => {
    dispatch({
      type: 'MUTATE',
      item: {
        id: crypto.randomUUID(),
        force: false,
        action: {
          type,
          payload,
          timestamp: new Date().toISOString(),
        },
      },
    })
  }, [])

  const flushQueue = useCallback(async () => {
    const current = stateRef.current

    if (
      !current.hydrated ||
      !navigator.onLine ||
      busyRef.current ||
      current.conflict ||
      current.queue.length === 0
    ) {
      return
    }

    busyRef.current = true
    setSyncing(true)

    const item = current.queue[0]
    const next = tripReducer(current.base, item.action)

    try {
      const response = await syncTrip(next.present, syncMode, item.force)

      const merged = JSON.stringify(response.trip) !== JSON.stringify(next.present)

      dispatch({
        type: 'SYNC_SUCCESS',
        id: item.id,
        merged,
        base: merged ? { ...next, present: response.trip } : next,
      })
    } catch (error) {
      if (error.status === 500) {
        dispatch({
          type: 'SYNC_FAILURE',
          id: item.id,
        })
      } else if (error.status === 409) {
        dispatch({
          type: 'CONFLICT',
          payload: {
            localTrip: next.present,
            serverTrip: error.data.serverTrip,
          },
        })
      } else {
        notify('Connection unavailable. Changes are queued.', 'error')
      }
    } finally {
      busyRef.current = false
      setSyncing(false)
    }
  }, [syncMode, notify])

  useEffect(() => {
    flushQueue()
  }, [state.queue, state.conflict, state.hydrated, online, flushQueue])

  useEffect(() => {
    function handleOnline() {
      setOnline(true)
      flushQueue()
    }

    function handleOffline() {
      setOnline(false)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    const timer = setInterval(flushQueue, 30000)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      clearInterval(timer)
    }
  }, [flushQueue])

  const undo = useCallback(() => {
    mutate('UNDO')
  }, [mutate])

  const redo = useCallback(() => {
    mutate('REDO')
  }, [mutate])

  const keepLocal = useCallback(() => {
    dispatch({ type: 'KEEP_LOCAL' })
  }, [])

  const useServer = useCallback(() => {
    dispatch({ type: 'USE_SERVER' })
  }, [])

  const value = useMemo(
    () => ({
      trip: state.history?.present,
      loading: !state.hydrated,
      canUndo: (state.history?.past.length ?? 0) > 0,
      canRedo: (state.history?.future.length ?? 0) > 0,
      pendingCount: state.queue.length,
      conflict: state.conflict,
      toast: state.toast,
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
      flushQueue,
    }),
    [
      state,
      online,
      syncing,
      syncMode,
      mutate,
      undo,
      redo,
      keepLocal,
      useServer,
      notify,
      clearToast,
      flushQueue,
    ],
  )

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>
}

export function useTrip() {
  const context = useContext(TripContext)

  if (!context) {
    throw new Error('useTrip must be used inside TripProvider')
  }

  return context
}
