import { ensureWorker } from '../mocks/browser'

export async function syncTrip(trip, mode = 'success', force = false) {
  await ensureWorker()

  const response = await fetch('/api/trip', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      trip,
      mode,
      force,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong')

    error.status = response.status
    error.data = data

    throw error
  }

  return data
}
