import { memo, useMemo } from 'react'
import DayColumn from './DayColumn'

function ItineraryBoard({
  days,
  currency,
  query,
  tags,
  onAddDay,
  onAdd,
  onEdit,
  onDelete,
  onMove,
  onRename,
  onArchive,
}) {
  const activeDays = useMemo(() => days.filter((day) => !day.archived), [days])

  const dayOptionsKey = JSON.stringify(activeDays.map(({ id, title }) => ({ id, title })))

  const dayOptions = useMemo(() => JSON.parse(dayOptionsKey), [dayOptionsKey])

  return (
    <main className="space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif font-bold">Your Itinerary</h2>

          <p className="text-sm mt-2">Organize your days and create beautiful memories.</p>
        </div>

        <button onClick={onAddDay} className="bg-dark-rose text-white px-5 py-3 rounded-xl">
          + New Day
        </button>
      </div>

      {activeDays.length === 0 ? (
        <div className="bg-lavender text-dark-rose rounded-3xl p-12 text-center">
          <h3 className="text-xl font-bold">Your adventure starts here</h3>

          <p className="mt-3">Create your first day to start planning.</p>

          <button onClick={onAddDay} className="mt-5 bg-dark-rose text-white px-6 py-3 rounded-xl">
            Create a Day
          </button>
        </div>
      ) : (
        <div className="flex gap-5 overflow-x-auto items-start pb-6">
          {activeDays.map((day) => (
            <DayColumn
              key={day.id}
              day={day}
              days={dayOptions}
              currency={currency}
              query={query}
              tags={tags}
              onAdd={onAdd}
              onEdit={onEdit}
              onDelete={onDelete}
              onMove={onMove}
              onRename={onRename}
              onArchive={onArchive}
            />
          ))}
        </div>
      )}
    </main>
  )
}

export default memo(ItineraryBoard)
