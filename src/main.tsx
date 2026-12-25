import '@fontsource/chakra-petch/latin-400.css'
import '@fontsource/chakra-petch/latin-500.css'
import '@fontsource/chakra-petch/latin-600.css'
import '@fontsource/chakra-petch/latin-700.css'
import '@fontsource-variable/schibsted-grotesk'
import './styles/console.css'
import './demos/demos.css'
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { stage } from './console/stage'
import { prefersStill, session, setStill } from './lib/env'
import { App } from './app/App'
import { Router } from './app/router'

// A host may add a slash to the end of an address; the pages are known without it.
if (import.meta.env.MODE !== 'preview' && location.pathname !== import.meta.env.BASE_URL && location.pathname.endsWith('/')) history.replaceState(null, '', location.pathname.replace(/\/+$/, '') + location.search + location.hash)

// The arrival plays once per visit, on the homepage only, and any key or tap skips it.
if ((location.hash || location.pathname.replace(/index\.html$/, '').split('/').pop()) === '' && !prefersStill() && !session.get('arrived')) { stage.arriving = true; document.documentElement.classList.add('arriving') }

/** Changing the motion setting starts the page again in its new manner, without a reload. */
function Root() {
  const [still, set] = useState(prefersStill)
  return <App key={String(still)} still={still} onStill={(v) => { setStill(v); set(v) }} />
}

createRoot(document.getElementById('root')!).render(<StrictMode><Router><Root /></Router></StrictMode>)
