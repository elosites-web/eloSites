/// <reference types="vite/client" />
import { hydrateRoot } from 'react-dom/client';
import { prepareInitialPage } from './App';
import { AppRoot } from './AppRoot';
import { getMotionTier, isInAppBrowser, saveDataEnabled } from './mediaPrefs';

const html = document.documentElement;
html.dataset.saveData = String(saveDataEnabled());
html.dataset.motionTier = getMotionTier();
html.dataset.inApp = String(isInAppBrowser());

const root = document.getElementById('root')!;
void prepareInitialPage(root.dataset.path!, Number(root.dataset.year)).then(page => {
  hydrateRoot(root, <AppRoot page={page} />);
});

// Registro do Service Worker apenas em ambiente de produção para suporte offline.
// Em ambiente de desenvolvimento, desregistra qualquer SW ativo e limpa caches para evitar
// que módulos do Vite fiquem descompassados na memória do navegador.
if ('serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => {})
        .catch(() => {});
    });
  } else {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) {
        registration.unregister();
      }
    });
    if (typeof caches !== 'undefined') {
      caches.keys().then((keys) => {
        for (const key of keys) {
          caches.delete(key);
        }
      });
    }
  }
}

