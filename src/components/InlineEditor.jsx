import { useState } from 'react'

export default function InlineEditor({ value, onSave }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)

  function save() {
    if (!draft.trim()) return

    onSave(draft.trim())
    setEditing(false)
  }

  if (!editing) {
    return (
      <button
        className="text-xl font-bold text-left"
        aria-label={`Rename ${value}`}
        onClick={() => {
          setDraft(value)
          setEditing(true)
        }}
      >
        {value} ✎
      </button>
    )
  }

  return (
    <form
      className="flex flex-wrap gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        save()
      }}
    >
      <input
        aria-label="Day name"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setEditing(false)
        }}
        className="w-full bg-cream text-dark-rose border border-rose rounded-lg p-2"
      />

      <button type="submit" className="bg-dark-rose text-white rounded-lg px-3 py-1">
        Save
      </button>

      <button
        type="button"
        onClick={() => setEditing(false)}
        className="bg-lavender text-dark-rose rounded-lg px-3 py-1"
      >
        Cancel
      </button>
    </form>
  )
}
