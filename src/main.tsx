import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { App } from './app/App'
import { ErrorBoundary } from "./app/ErrorBoundary"
import './styles/site.css'

createRoot(document.getElementById('root')!).render(<ErrorBoundary><HashRouter><App /></HashRouter></ErrorBoundary>)
