import { http, HttpResponse, delay } from 'msw'

const serverTrips = new Map()

function getServerTrip(id) {
  try {
    const data = localStorage.getItem(`mock-server-trip-${id}`)

    if (data) return JSON.parse(data)
  } catch {
    return serverTrips.get(id)
  }

  return serverTrips.get(id)
}

function saveServerTrip(trip) {
  serverTrips.set(trip.id, structuredClone(trip))

  try {
    localStorage.setItem(`mock-server-trip-${trip.id}`, JSON.stringify(trip))
  } catch {
    return
  }
}

function getTimestamp(trip) {
  return Date.parse(trip.lastModifiedAt || '') || 0
}

function resolveLatest(local, server) {
  if (!server) return local

  const localTime = getTimestamp(local)
  const serverTime = getTimestamp(server)

  if (
    localTime < serverTime ||
    (localTime === serverTime && (local.version || 0) <= (server.version || 0))
  ) {
    return server
  }

  return {
    ...local,
    version: Math.max(local.version || 1, (server.version || 0) + 1),
  }
}

function createServerConflict(trip) {
  const server = structuredClone(trip)
  const timestamp = new Date().toISOString()

  server.version = (server.version || 0) + 1
  server.lastModifiedAt = timestamp

  const day = server.days.find((item) => item.activities.length > 0)

  if (day) {
    const activity = day.activities[0]

    activity.cost += 25
    activity.version = (activity.version || 0) + 1
    activity.lastModifiedAt = timestamp

    day.version = (day.version || 0) + 1
    day.lastModifiedAt = timestamp
  } else {
    server.title = 'Server Updated Trip'
  }

  return server
}

export const handlers = [
  http.put('/api/trip', async ({ request }) => {
    await delay(800)

    const { trip, mode, force } = await request.json()

    if (mode === '500') {
      return HttpResponse.json(
        {
          message: 'Server error. Changes could not be saved.',
        },
        { status: 500 },
      )
    }

    const existing = getServerTrip(trip.id)

    if (mode === '409' && !force) {
      const serverTrip = createServerConflict(existing || trip)

      saveServerTrip(serverTrip)

      return HttpResponse.json(
        {
          message: 'Version conflict detected.',
          serverTrip,
        },
        { status: 409 },
      )
    }

    const resolved = force
      ? {
          ...trip,
          version: Math.max(trip.version || 0, existing?.version || 0) + 1,
          lastModifiedAt: new Date().toISOString(),
        }
      : resolveLatest(trip, existing)

    saveServerTrip(resolved)

    return HttpResponse.json({
      success: true,
      trip: resolved,
    })
  }),
]
