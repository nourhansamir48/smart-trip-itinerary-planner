import { useMemo } from 'react'
import { ModalShell } from './ConfirmDialog'

function compareTrips(localTrip, serverTrip) {
  const differences = []

  function compare(field, local, server) {
    if (JSON.stringify(local) !== JSON.stringify(server)) {
      differences.push({
        field,
        local: String(local ?? 'Not available'),
        server: String(server ?? 'Not available'),
      })
    }
  }

  compare('Trip title', localTrip.title, serverTrip.title)
  compare('Budget', localTrip.budget, serverTrip.budget)

  const localDays = new Map(localTrip.days.map((day) => [day.id, day]))

  const serverDays = new Map(serverTrip.days.map((day) => [day.id, day]))

  const dayIds = new Set([...localDays.keys(), ...serverDays.keys()])

  for (const id of dayIds) {
    const local = localDays.get(id)
    const server = serverDays.get(id)

    compare('Day name', local?.title, server?.title)

    compare(`${local?.title || server?.title}: Archived`, local?.archived, server?.archived)
  }

  function flatten(trip) {
    return new Map(
      trip.days.flatMap((day) =>
        day.activities.map((activity) => [
          activity.id,
          {
            ...activity,
            day: day.title,
            dayId: day.id,
          },
        ]),
      ),
    )
  }

  const localActivities = flatten(localTrip)
  const serverActivities = flatten(serverTrip)

  const ids = new Set([...localActivities.keys(), ...serverActivities.keys()])

  for (const id of ids) {
    const local = localActivities.get(id)
    const server = serverActivities.get(id)

    const name = local?.title || server?.title

    compare(`${name}: Title`, local?.title, server?.title)
    compare(`${name}: Notes`, local?.notes, server?.notes)
    compare(`${name}: Duration`, local?.duration, server?.duration)
    compare(`${name}: Cost`, local?.cost, server?.cost)
    compare(`${name}: Tags`, local?.tags, server?.tags)

    if (local?.dayId !== server?.dayId) {
      differences.push({
        field: `${name}: Day`,
        local: local?.day || 'Not available',
        server: server?.day || 'Not available',
      })
    }
  }

  return differences
}

export default function ConflictModal({ conflict, onKeepLocal, onUseServer, onClose }) {
  const differences = useMemo(
    () => compareTrips(conflict.localTrip, conflict.serverTrip),
    [conflict],
  )

  return (
    <ModalShell title="Version Conflict" onClose={onClose}>
      <p className="mb-5">
        The server contains a different version of your trip. Review the changes and choose which
        version to keep.
      </p>

      <div className="overflow-auto max-h-80">
        <table className="w-full text-sm text-dark-rose">
          <caption className="sr-only">Local and server version differences</caption>

          <thead className="bg-rose">
            <tr>
              <th scope="col" className="p-3 text-left">
                Field
              </th>
              <th scope="col" className="p-3 text-left">
                My Version
              </th>
              <th scope="col" className="p-3 text-left">
                Server Version
              </th>
            </tr>
          </thead>

          <tbody>
            {differences.map((difference, index) => (
              <tr key={index} className="bg-pastel-pink border-b border-rose">
                <th scope="row" className="p-3 text-left">
                  {difference.field}
                </th>

                <td className="p-3 break-words">{difference.local}</td>

                <td className="p-3 break-words">{difference.server}</td>
              </tr>
            ))}

            {differences.length === 0 && (
              <tr>
                <td colSpan={3} className="bg-lavender p-4">
                  No visible field differences detected.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-end gap-3 mt-6">
        <button onClick={onUseServer} className="bg-lavender text-dark-rose px-4 py-3 rounded-xl">
          Use Server Version
        </button>

        <button onClick={onKeepLocal} className="bg-dark-rose text-white px-4 py-3 rounded-xl">
          Keep My Version
        </button>
      </div>
    </ModalShell>
  )
}
