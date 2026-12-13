import { memo, useMemo, useState } from 'react'
import ActivityCard from './ActivityCard'
import InlineEditor from './InlineEditor'

import { getDayTotals, filterActivities, formatDuration, formatCurrency } from '../utils/helpers'

const ROW_HEIGHT = 290
const VIEW_HEIGHT = 600
const BUFFER = 3

function DayColumn({
  day,
  days,
  currency,
  query,
  tags,
  onAdd,
  onEdit,
  onDelete,
  onMove,
  onRename,
  onArchive,
}) {
  const [dragOver, setDragOver] = useState(false)
  const [scrollTop, setScrollTop] = useState(0)

  const totals = useMemo(() => getDayTotals(day), [day])

  const activities = useMemo(
    () => filterActivities(day.activities, query, tags),
    [day.activities, query, tags],
  )

  const virtualized = activities.length > 30

  const start = virtualized
    ? Math.min(
        Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER),
        Math.max(0, activities.length - 6),
      )
    : 0

  const end = virtualized
    ? Math.min(activities.length, start + Math.ceil(VIEW_HEIGHT / ROW_HEIGHT) + BUFFER * 2)
    : activities.length

  function handleDrop(event, beforeId = null) {
    event.preventDefault()
    event.stopPropagation()
    setDragOver(false)

    const data = event.dataTransfer.getData('application/json')

    if (!data) return

    try {
      const { activityId, fromDayId } = JSON.parse(data)

      if (activityId && fromDayId) {
        onMove(activityId, fromDayId, day.id, beforeId)
      }
    } catch {
      return
    }
  }

  return (
    <section
      aria-label={day.title}
      onDragOver={(event) => {
        event.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setDragOver(false)
        }
      }}
      onDrop={handleDropWrapper}
      className={`min-w-[320px] w-[340px] max-w-full shrink-0 rounded-3xl p-4 border-2 transition ${
        dragOver
          ? 'border-dark-rose bg-pastel-pink dark:bg-[#614551]'
          : 'border-transparent bg-lavender dark:bg-[#392D35]'
      }`}
    >
      <div className="space-y-3 mb-4">
        <InlineEditor value={day.title} onSave={(title) => onRename(day.id, title)} />

        <div className="flex flex-wrap gap-2 text-sm">
          <span className="bg-cream text-dark-rose rounded-lg px-3 py-1">
            {formatDuration(totals.duration)}
          </span>

          <span className="bg-beige text-dark-rose rounded-lg px-3 py-1">
            {formatCurrency(totals.cost, currency)}
          </span>

          <span className="bg-mauve text-dark-rose rounded-lg px-3 py-1">
            {totals.count} activities
          </span>
        </div>

        {totals.duration > 720 && (
          <p role="alert" className="bg-red-100 text-red-900 rounded-lg p-3 text-sm font-semibold">
            Overpacked Day — More than 12 hours!
          </p>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => onAdd(day.id)}
            className="bg-dark-rose text-white rounded-xl px-4 py-2 text-sm"
          >
            + Activity
          </button>

          <button
            onClick={() => onArchive(day)}
            aria-label={`Archive ${day.title}`}
            className="bg-rose text-dark-rose rounded-xl px-4 py-2 text-sm"
          >
            Archive
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {activities.length} matching activities
      </p>

      {activities.length === 0 ? (
        <div className="border-2 border-dashed border-rose rounded-2xl p-8 text-center">
          <p>No activities found.</p>

          <button onClick={() => onAdd(day.id)} className="underline mt-2 text-sm">
            Add an activity
          </button>
        </div>
      ) : (
        <div
          onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
          style={{
            maxHeight: virtualized ? VIEW_HEIGHT : undefined,
            overflowY: virtualized ? 'auto' : undefined,
          }}
        >
          <ul
            className="relative"
            style={{
              height: virtualized ? activities.length * ROW_HEIGHT : undefined,
            }}
          >
            {activities.slice(start, end).map((activity, index) => (
              <li
                key={activity.id}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => handleDrop(event, activity.id)}
                className="pb-3"
                style={
                  virtualized
                    ? {
                        position: 'absolute',
                        top: (start + index) * ROW_HEIGHT,
                        width: '100%',
                        height: ROW_HEIGHT,
                        overflowY: 'auto',
                      }
                    : undefined
                }
              >
                <ActivityCard
                  activity={activity}
                  dayId={day.id}
                  days={days}
                  currency={currency}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onMove={onMove}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )

  function handleDropWrapper(event) {
    handleDrop(event)
  }
}

export default memo(DayColumn)
