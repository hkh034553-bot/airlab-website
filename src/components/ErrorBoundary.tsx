import { Component, type ReactNode } from 'react'

export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    console.error(error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="wrap section">
        <h1 className="mb-6">This page stopped working</h1>
        <button type="button" className="btn" onClick={() => window.location.reload()}>Reload the page</button>
      </div>
    )
  }
}
