import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import { TripProvider } from './context/TripProvider'
import { ensureWorker } from './mocks/browser'
import './index.css'

async function startApp() {
  if (navigator.onLine) {
    try {
      await ensureWorker()
    } catch (error) {
      console.error('MSW startup failed:', error)
    }
  }

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <ErrorBoundary>
        <TripProvider>
          <App />
        </TripProvider>
      </ErrorBoundary>
    </StrictMode>,
  )
}

startApp()
