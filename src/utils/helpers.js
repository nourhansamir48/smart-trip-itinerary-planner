export const CATEGORIES = [
  'Transit',
  'Food',
  'Sightseeing',
  'Hotel',
  'Shopping',
  'Entertainment',
  'Other',
]

export const CURRENCIES = {
  EGP: { rate: 1, symbol: 'L.E.' },
  USD: { rate: 0.02, symbol: '$' },
  EUR: { rate: 0.018, symbol: '€' },
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60

  return `${hours}h ${remaining}m`
}

export function formatCurrency(amount, currency = 'EGP') {
  const { rate, symbol } = CURRENCIES[currency]

  return `${(amount * rate).toFixed(2)} ${symbol}`
}
export function getDayTotals(day) {
  return day.activities.reduce(
    (totals, activity) => ({
      duration: totals.duration + activity.duration,
      cost: totals.cost + activity.cost,
      count: totals.count + 1,
    }),
    { duration: 0, cost: 0, count: 0 },
  )
}

export function getTripTotals(trip) {
  return trip.days
    .filter((day) => !day.archived)
    .reduce(
      (totals, day) => {
        const daily = getDayTotals(day)

        return {
          duration: totals.duration + daily.duration,
          cost: totals.cost + daily.cost,
          count: totals.count + daily.count,
        }
      },
      { duration: 0, cost: 0, count: 0 },
    )
}
export function filterActivities(activities, query, tags = []) {
  const search = query.trim().toLowerCase()

  return activities.filter((activity) => {
    const matchesSearch =
      activity.title.toLowerCase().includes(search) || activity.notes.toLowerCase().includes(search)

    const matchesTags = tags.length === 0 || tags.some((tag) => activity.tags.includes(tag))

    return matchesSearch && matchesTags
  })
}

export function isOverpacked(day) {
  return getDayTotals(day).duration > 720
}
