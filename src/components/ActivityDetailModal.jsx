import { useState } from 'react'
import { ModalShell } from './ConfirmDialog'
import { CATEGORIES } from '../utils/helpers'
import { validateActivity } from '../utils/validators'

export default function ActivityDetailModal({ activity, dayId, days, onSave, onClose }) {
  const [form, setForm] = useState({
    title: activity?.title || '',
    notes: activity?.notes || '',
    duration: activity?.duration ?? 60,
    cost: activity?.cost ?? 0,
    tags: activity?.tags || [],
  })

  const [selectedDay, setSelectedDay] = useState(dayId)
  const [errors, setErrors] = useState({})

  const inputClass = 'w-full bg-white text-dark-rose border border-rose rounded-xl px-4 py-3 mt-2'

  function update(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  function toggleTag(tag) {
    update(
      'tags',
      form.tags.includes(tag) ? form.tags.filter((item) => item !== tag) : [...form.tags, tag],
    )
  }

  function handleSubmit(event) {
    event.preventDefault()

    const validation = validateActivity(form)

    setErrors(validation)

    if (Object.keys(validation).length > 0) return

    onSave(selectedDay, {
      ...form,
      title: form.title.trim(),
      duration: Number(form.duration),
      cost: Number(form.cost),
    })
  }

  return (
    <ModalShell title={activity ? 'Edit Activity' : 'New Activity'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <label className="block font-medium">
          Activity Title
          <input
            className={inputClass}
            placeholder="Visit a museum..."
            value={form.title}
            aria-invalid={Boolean(errors.title)}
            onChange={(event) => update('title', event.target.value)}
          />
        </label>

        {errors.title && (
          <p role="alert" className="text-red-800 dark:text-red-300 text-sm">
            {errors.title}
          </p>
        )}

        <label className="block font-medium">
          Description
          <textarea
            className={inputClass}
            rows={3}
            value={form.notes}
            onChange={(event) => update('notes', event.target.value)}
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-medium">
              Duration (minutes)
              <input
                type="number"
                min="1"
                className={inputClass}
                value={form.duration}
                aria-invalid={Boolean(errors.duration)}
                onChange={(event) => update('duration', event.target.value)}
              />
            </label>

            {errors.duration && (
              <p role="alert" className="text-red-800 dark:text-red-300 text-sm">
                {errors.duration}
              </p>
            )}
          </div>

          <div>
            <label className="block font-medium">
              Estimated Cost (L.E.)
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                value={form.cost}
                aria-invalid={Boolean(errors.cost)}
                onChange={(event) => update('cost', event.target.value)}
              />
            </label>

            {errors.cost && (
              <p role="alert" className="text-red-800 dark:text-red-300 text-sm">
                {errors.cost}
              </p>
            )}
          </div>
        </div>

        <label className="block font-medium">
          Day
          <select
            className={inputClass}
            value={selectedDay}
            disabled={Boolean(activity)}
            onChange={(event) => setSelectedDay(event.target.value)}
          >
            {days.map((day) => (
              <option key={day.id} value={day.id}>
                {day.title}
              </option>
            ))}
          </select>
        </label>

        <fieldset>
          <legend className="font-medium mb-3">Category Tags</legend>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((tag) => (
              <button
                type="button"
                key={tag}
                aria-pressed={form.tags.includes(tag)}
                onClick={() => toggleTag(tag)}
                className={`rounded-full px-4 py-2 text-sm ${
                  form.tags.includes(tag)
                    ? 'bg-dark-rose text-white'
                    : 'bg-pastel-pink text-dark-rose'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="bg-lavender text-dark-rose rounded-xl px-5 py-3"
          >
            Cancel
          </button>

          <button type="submit" className="bg-dark-rose text-white rounded-xl px-5 py-3">
            Save Activity
          </button>
        </div>
      </form>
    </ModalShell>
  )
}
