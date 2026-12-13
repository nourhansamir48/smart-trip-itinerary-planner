import { memo } from 'react'
import { formatCurrency, formatDuration } from '../utils/helpers'

function ActivityCard({ activity, dayId, days, currency, onEdit, onDelete, onMove }) {
  function handleDragStart(event) {
    event.dataTransfer.effectAllowed = 'move'

    event.dataTransfer.setData(
      'application/json',
      JSON.stringify({
        activityId: activity.id,
        fromDayId: dayId,
      }),
    )
  }

  return (
    <article
      draggable
      onDragStart={handleDragStart}
      className="bg-white dark:bg-[#493641] rounded-2xl p-4 shadow-sm border border-mauve cursor-grab active:cursor-grabbing"
    >
      <h3 className="font-bold text-lg break-words">{activity.title}</h3>

      <p className="text-sm mt-2 line-clamp-2">{activity.notes || 'No description'}</p>

      <div className="flex flex-wrap gap-2 mt-3">
        <span className="bg-lavender text-dark-rose rounded-lg px-3 py-1 text-xs">
          {formatDuration(activity.duration)}
        </span>

        <span className="bg-beige text-dark-rose rounded-lg px-3 py-1 text-xs">
          {formatCurrency(activity.cost, currency)}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mt-3">
        {activity.tags.map((tag) => (
          <span key={tag} className="bg-pastel-pink text-dark-rose rounded-full px-3 py-1 text-xs">
            {tag}
          </span>
        ))}
      </div>

      <div className="flex gap-2 mt-4">
        <button
          onClick={() => onEdit(dayId, activity)}
          aria-label={`View or edit ${activity.title}`}
          className="bg-mauve text-dark-rose px-4 py-1 rounded-lg"
        >
          Edit
        </button>

        <button
          onClick={() => onDelete(dayId, activity)}
          aria-label={`Delete ${activity.title}`}
          className="bg-dark-rose text-white px-4 py-1 rounded-lg"
        >
          Delete
        </button>
      </div>

      <select
        aria-label={`Move ${activity.title} to another day`}
        value={dayId}
        onChange={(event) => onMove(activity.id, dayId, event.target.value, null)}
        className="w-full mt-3 bg-cream text-dark-rose border border-rose rounded-lg p-2 text-sm"
      >
        {days.map((day) => (
          <option key={day.id} value={day.id}>
            {day.title}
          </option>
        ))}
      </select>
    </article>
  )
}

export default memo(ActivityCard)
