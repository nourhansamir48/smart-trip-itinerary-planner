import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export const worker = setupWorker(...handlers)

let startupPromise = null

export function ensureWorker() {
  if (!startupPromise) {
    startupPromise = worker
      .start({
        onUnhandledRequest: 'bypass',
        serviceWorker: {
          url: import.meta.env.PROD ? '/offline-worker.js' : '/mockServiceWorker.js',
        },
      })
      .catch((error) => {
        startupPromise = null
        throw error
      })
  }

  return startupPromise
}
