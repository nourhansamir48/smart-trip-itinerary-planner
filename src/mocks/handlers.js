import { http, HttpResponse, delay } from 'msw'

const serverTrips = new Map()

export const handlers = [
  http.put('/api/trip', async ({ request }) => {
    await delay(800)

    const { trip, mode, force } = await request.json()

    if (mode === '500') {
      return HttpResponse.json(
        { message: 'Server error. Changes could not be saved.' },
        { status: 500 },
      )
    }

    if (mode === '409' && !force) {
      const serverTrip = structuredClone(serverTrips.get(trip.id) || trip)

      serverTrip.title = 'Server Updated Trip'

      return HttpResponse.json(
        {
          message: 'Version conflict detected.',
          serverTrip,
        },
        { status: 409 },
      )
    }

    serverTrips.set(trip.id, structuredClone(trip))

    return HttpResponse.json({
      success: true,
      trip,
    })
  }),
]
