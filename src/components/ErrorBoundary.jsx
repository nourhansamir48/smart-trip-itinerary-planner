import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)

    this.state = {
      hasError: false,
    }
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    }
  }

  componentDidCatch(error, info) {
    console.error(error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-cream p-6">
          <div
            role="alert"
            className="bg-lavender text-dark-rose rounded-3xl p-8 text-center shadow-lg"
          >
            <h1 className="text-3xl font-serif font-bold">Something went wrong</h1>

            <p className="mt-4">Your planner encountered an unexpected error.</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-6 bg-dark-rose text-white px-6 py-3 rounded-xl"
            >
              Reload Planner
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
