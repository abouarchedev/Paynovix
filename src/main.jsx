import { useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap-reboot.min.css'
import 'bootstrap/dist/css/bootstrap-grid.min.css'
import 'bootstrap/dist/css/bootstrap-utilities.min.css'
import 'react-toastify/dist/ReactToastify.css'
import './styles/index.css'
import App from './App.jsx'
import { applyDocumentLanguage, getLanguage, subscribeLanguage } from './i18n/language.js'

// GitHub Pages ne réécrit pas les routes vers index.html.
const Router = import.meta.env.MODE === 'github-pages' ? HashRouter : BrowserRouter

function LocalizedApp() {
  useSyncExternalStore(subscribeLanguage, getLanguage)
  return (
    <Router>
      <App />
    </Router>
  )
}

applyDocumentLanguage()
createRoot(document.getElementById('root')).render(<LocalizedApp />)
