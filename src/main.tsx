import { createRoot } from 'react-dom/client'

import { App } from './app/App'
import './styles.css'

// StrictMode's double mount would tear down and rebuild the WebGL context at
// load, so the tunnel is mounted exactly once.
createRoot(document.getElementById('root')!).render(<App />)
