import { Component, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6">
          <div className="max-w-lg w-full rounded-3xl bg-slate-900 border border-blue-800 p-6 space-y-4">
            <h1 className="text-xl font-extrabold text-cyan-400">Choicy Music — UI Recovery</h1>
            <p className="text-sm text-slate-300 font-mono break-all">{String(this.state.error?.message || this.state.error)}</p>
            <button
              onClick={() => { localStorage.removeItem('choicy_token'); window.location.reload(); }}
              className="px-5 py-2.5 rounded-full bg-blue-600 text-white text-xs font-bold cursor-pointer"
            >
              Reset & Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
