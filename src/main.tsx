import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import '@fontsource-variable/inter'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import App from './App'
import { ToastProvider } from './store/toast'
import { LeadProvider } from './store/lead'

// Hash routing lets the static build run from any sub-path or file host (VITE_ROUTER=hash).
const Router = import.meta.env.VITE_ROUTER === 'hash' ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <LeadProvider>
            <App />
          </LeadProvider>
        </ToastProvider>
      </MotionConfig>
    </Router>
  </StrictMode>,
)
