import './index.css';
import './lib/leaflet-setup';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from 'react-error-boundary';

import App from './App';
import { GenesisRoot } from './lib/genesis';
import { setupThemeBridge } from './lib/theme-bridge';
import { AppErrorFallback } from './components/AppErrorFallback';

setupThemeBridge();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary FallbackComponent={AppErrorFallback}>
      <GenesisRoot>
        <App />
      </GenesisRoot>
    </ErrorBoundary>
  </StrictMode>,
);
