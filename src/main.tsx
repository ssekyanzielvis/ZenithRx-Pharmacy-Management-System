import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ThemeProvider } from './context/ThemeContext';
import { startSyncBridge } from './services/syncBridge';
import { installAuthFetch } from './services/authSession';
import './index.css';

// Connect this app to the shared ZenithRx data hub (pharmacy + admin + patient)
installAuthFetch();
startSyncBridge();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);

// Register PWA service worker safely in production
// Keep the pharmacy PWA separate from the patient PWA.
// Legacy /sw.js registrations may exist after a previous deployment.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', async () => {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations
        .filter((registration) => registration.active?.scriptURL.endsWith('/sw.js'))
        .map((registration) => registration.unregister()));

      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys
          .filter((key) => key.startsWith('zenithrx-patient-') || key.startsWith('zenithrx-static-'))
          .map((key) => caches.delete(key)));
      }

      await navigator.serviceWorker.register('/pharmacy-sw.js', { scope: '/' });
    } catch (err) {
      console.warn('PMS PWA Service Worker registration failed:', err);
    }
  });
}

