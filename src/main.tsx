import '@fontsource/chakra-petch/latin-400.css'
import '@fontsource/chakra-petch/latin-500.css'
import '@fontsource/chakra-petch/latin-600.css'
import '@fontsource/chakra-petch/latin-700.css'
import '@fontsource-variable/schibsted-grotesk'
import './styles/console.css'
import './demos/demos.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { stage } from './console/stage'
import { prefersStill, session } from './lib/env'
import { App } from './app/App'
import { Router } from './app/router'

// The arrival plays once per visit, on the homepage only, and any key or tap skips it.
if ((location.hash || location.pathname.replace(/index\.html$/, '').split('/').pop()) === '' && !prefersStill() && !session.get('arrived')) { stage.arriving = true; document.documentElement.classList.add('arriving') }

createRoot(document.getElementById('root')!).render(<StrictMode><Router><App /></Router></StrictMode>)
