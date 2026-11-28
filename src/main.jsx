
import { Buffer } from 'buffer';
import process from 'process';

window.Buffer = Buffer;
window.process = process;

import React, { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';

import LoadingScreen from './Loadscreen.jsx';
import InstantHeader from './InstantHeader.jsx';

const LazyApp = React.lazy(() => import('./App.jsx'));

function Root() {
  return (
    <HelmetProvider>
      <div className="app-shell">
        <InstantHeader />

        <main className="app-content">
          <Suspense fallback={<LoadingScreen />}>
            <LazyApp />
          </Suspense>
        </main>
      </div>
    </HelmetProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
