export function validateActivity(activity) {
  const errors = {}

  if (!activity.title?.trim()) {
    errors.title = 'Activity title is required.'
  }

  if (
    String(activity.duration ?? '').trim() === '' ||
    !Number.isInteger(Number(activity.duration)) ||
    Number(activity.duration) <= 0
  ) {
    errors.duration = 'Enter a valid duration in minutes.'
  }

  if (
    String(activity.cost ?? '').trim() === '' ||
    !Number.isFinite(Number(activity.cost)) ||
    Number(activity.cost) < 0
  ) {
    errors.cost = 'Cost must be zero or greater.'
  }

  return errors
}

export function validateDay(title) {
  return typeof title === 'string' && title.trim().length > 0
}

export function validateBudget(budget) {
  return (
    String(budget ?? '').trim() !== '' && Number.isFinite(Number(budget)) && Number(budget) >= 0
  )
}
