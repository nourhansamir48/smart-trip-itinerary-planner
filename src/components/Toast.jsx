import { useEffect } from 'react'

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return

    const timer = setTimeout(onClose, 4000)

    return () => clearTimeout(timer)
  }, [toast, onClose])

  if (!toast) return null

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={`fixed bottom-6 right-6 z-50 max-w-sm rounded-2xl p-4 shadow-xl flex items-center gap-4 ${
        toast.type === 'error' ? 'bg-red-100 text-red-900' : 'bg-dark-rose text-white'
      }`}
    >
      <p>{toast.message}</p>

      <button onClick={onClose} aria-label="Dismiss notification" className="text-xl font-bold">
        ×
      </button>
    </div>
  )
}
