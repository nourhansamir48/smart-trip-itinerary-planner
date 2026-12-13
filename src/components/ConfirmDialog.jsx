import { useEffect, useRef, useId } from 'react'

export function ModalShell({ title, children, onClose }) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    const previousFocus = document.activeElement

    dialog.showModal()

    return () => {
      dialog.close()
      previousFocus?.focus()
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="fixed inset-0 m-auto w-[92%] max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-cream dark:bg-[#392D35] text-dark-rose dark:text-pastel-pink p-6 shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex justify-between items-center gap-4 mb-6">
        <h2 id={titleId} className="text-2xl font-serif font-bold">
          {title}
        </h2>

        <button
          type="button"
          aria-label="Close dialog"
          onClick={onClose}
          className="bg-lavender text-dark-rose rounded-full w-9 h-9"
        >
          ×
        </button>
      </div>

      {children}
    </dialog>
  )
}

export default function ConfirmDialog({ title, message, onConfirm, onCancel }) {
  return (
    <ModalShell title={title} onClose={onCancel}>
      <p className="leading-relaxed">{message}</p>

      <div className="flex justify-end gap-3 mt-6">
        <button onClick={onCancel} className="bg-lavender text-dark-rose px-5 py-2 rounded-xl">
          Cancel
        </button>

        <button onClick={onConfirm} className="bg-dark-rose text-white px-5 py-2 rounded-xl">
          Confirm
        </button>
      </div>
    </ModalShell>
  )
}
