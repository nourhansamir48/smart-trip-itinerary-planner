const STORAGE_KEY = 'smart-trip-planner'
const QUEUE_KEY = 'smart-trip-sync-queue'
export function loadTrip() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : null
  } catch (error) {
    console.error('Failed to load trip:', error)
    return null
  }
}

export function saveTrip(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch (error) {
    console.error('Failed to save trip:', error)
    return false
  }
}

export function loadQueue() {
  try {
    const data = localStorage.getItem(QUEUE_KEY)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Failed to load queue:', error)
    return []
  }
}
export function saveQueue(queue) {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue))
    return true
  } catch (error) {
    console.error('Failed to save queue:', error)
    return false
  }
}
