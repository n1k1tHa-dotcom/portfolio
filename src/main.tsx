import { createRoot } from 'react-dom/client'

import { App } from './app/App'
import { readTheme } from './app/lib/prefs'
import './styles.css'

// Set the saved theme before the first paint, so a light-theme visitor sees no dark flash.
document.documentElement.dataset.theme = readTheme()

// StrictMode's double mount would tear down and rebuild the WebGL context at
// load, so the tunnel is mounted exactly once.
createRoot(document.getElementById('root')!).render(<App />)
