import { useMemo } from 'react'
import { getTripTotals, formatCurrency } from '../utils/helpers'

export default function Header({ trip, currency }) {
  const totals = useMemo(() => getTripTotals(trip), [trip])

  const percentage = trip.budget > 0 ? (totals.cost / trip.budget) * 100 : totals.cost > 0 ? 100 : 0

  const overBudget = totals.cost > trip.budget

  return (
    <header className="bg-lavender dark:bg-[#392D35] rounded-3xl p-6 md:p-8 shadow-sm">
      <p className="uppercase tracking-[0.25em] text-xs font-semibold">Plan • Explore • Discover</p>

      <h1 className="text-4xl font-serif font-bold mt-3">Smart Trip Planner</h1>

      <p className="mt-2">Beautiful journeys begin with a little planning.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <div className="bg-pastel-pink text-dark-rose rounded-2xl p-5">
          <p className="text-sm">Trip Budget</p>
          <p className="text-2xl font-bold mt-2">{formatCurrency(trip.budget, currency)}</p>
        </div>

        <div className="bg-dusty-pink text-dark-rose rounded-2xl p-5">
          <p className="text-sm">Estimated Spend</p>
          <p className="text-2xl font-bold mt-2">{formatCurrency(totals.cost, currency)}</p>
        </div>

        <div className="bg-beige text-dark-rose rounded-2xl p-5">
          <p className="text-sm">Total Activities</p>
          <p className="text-2xl font-bold mt-2">{totals.count}</p>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex justify-between text-sm mb-2">
          <span>Budget usage</span>
          <span>{percentage.toFixed(1)}%</span>
        </div>

        <progress
          aria-label="Trip budget usage"
          value={Math.min(percentage, 100)}
          max={100}
          className="w-full h-3 accent-dark-rose"
        />

        <p aria-live="polite" className="mt-2 font-semibold">
          {overBudget
            ? 'Warning: Trip budget exceeded!'
            : `Remaining: ${formatCurrency(trip.budget - totals.cost, currency)}`}
        </p>
      </div>
    </header>
  )
}
