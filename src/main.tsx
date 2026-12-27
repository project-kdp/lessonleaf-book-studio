import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { getReduceMotion } from './lib/profile';
import './styles.css';

if (getReduceMotion()) document.documentElement.classList.add('reduce-motion');

// Register the PWA service worker (production builds only are cached/offline-capable).
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      /* offline support is progressive enhancement — never block the app */
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
