// main.jsx
import { Buffer } from 'buffer'
window.Buffer = Buffer
import process from 'process'
window.process = process

import React, { Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import LoadingScreen from './Loadscreen.jsx'
import InstantHeader from './InstantHeader.jsx'
import { HelmetProvider } from 'react-helmet-async' 

// Lazy App – największy zysk
const LazyApp = React.lazy(() => import('./App.jsx'))

function Root() {
  return (
    <HelmetProvider>
      <InstantHeader />
      <Suspense fallback={<LoadingScreen />}>
        <LazyApp />
      </Suspense>
    </HelmetProvider>
  )
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
)