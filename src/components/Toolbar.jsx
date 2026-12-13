import { CATEGORIES } from '../utils/helpers'

export default function Toolbar({
  query,
  setQuery,
  tags,
  setTags,
  currency,
  setCurrency,
  theme,
  setTheme,
  onAddDay,
  onAddActivity,
  onBudget,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  online,
  syncing,
  pendingCount,
  syncMode,
  setSyncMode,
  onSeed,
}) {
  const buttonClass =
    'bg-lavender text-dark-rose px-4 py-2 rounded-xl font-medium hover:bg-rose disabled:opacity-40 disabled:cursor-not-allowed transition'

  function toggleTag(tag) {
    setTags((previous) =>
      previous.includes(tag) ? previous.filter((item) => item !== tag) : [...previous, tag],
    )
  }

  return (
    <section
      aria-label="Planner controls"
      className="bg-white dark:bg-[#392D35] rounded-3xl p-5 shadow-sm space-y-5"
    >
      <div className="flex flex-wrap gap-3">
        <button className="bg-dark-rose text-white px-5 py-2 rounded-xl" onClick={onAddDay}>
          + Add Day
        </button>

        <button
          className="bg-dusty-pink text-dark-rose px-5 py-2 rounded-xl"
          onClick={onAddActivity}
        >
          + Add Activity
        </button>

        <button className={buttonClass} onClick={onBudget}>
          Edit Budget
        </button>

        <button className={buttonClass} onClick={onUndo} disabled={!canUndo}>
          Undo
        </button>

        <button className={buttonClass} onClick={onRedo} disabled={!canRedo}>
          Redo
        </button>

        <button
          className={buttonClass}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>

        <label className="flex items-center gap-2">
          Currency
          <select
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
            className="bg-cream text-dark-rose border border-rose rounded-xl p-2"
          >
            <option value="EGP">L.E.</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
        </label>
      </div>

      <input
        type="search"
        aria-label="Search activities"
        placeholder="Search your activities..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="w-full bg-cream text-dark-rose border border-rose rounded-xl px-4 py-3"
      />

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((tag) => (
          <button
            key={tag}
            aria-pressed={tags.includes(tag)}
            onClick={() => toggleTag(tag)}
            className={`px-4 py-2 rounded-full text-sm transition ${
              tags.includes(tag) ? 'bg-dark-rose text-white' : 'bg-pastel-pink text-dark-rose'
            }`}
          >
            {tag}
          </button>
        ))}

        <button
          className={buttonClass}
          onClick={() => {
            setQuery('')
            setTags([])
          }}
        >
          Clear Filters
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-rose pt-4">
        <span aria-live="polite" className="text-sm font-medium">
          {!online ? 'Offline' : syncing ? 'Syncing...' : 'Online'}
          {' • '}
          {pendingCount} pending
        </span>

        <label className="flex items-center gap-2 text-sm">
          Server Mode
          <select
            value={syncMode}
            onChange={(event) => setSyncMode(event.target.value)}
            className="bg-cream text-dark-rose rounded-xl border border-rose p-2"
          >
            <option value="success">Normal</option>
            <option value="500">Error 500</option>
            <option value="409">Conflict 409</option>
          </select>
        </label>

        <button className={buttonClass} onClick={onSeed}>
          Seed 500+ Activities
        </button>
      </div>
    </section>
  )
}
