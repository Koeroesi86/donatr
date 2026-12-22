import React from 'react';
import {hydrateRoot} from 'react-dom/client';
import {BrowserRouter} from "react-router-dom";
import App from './components/app';
import ServerCssRemover from "./components/server-css-remover";
import {getCookie} from "./utils/cookies";
import type {Translations} from "./types";
import type {AppState} from "./redux";
import { createStore} from "./redux";
import {Provider} from "react-redux";

declare global {
  interface Window {
    initialTranslations: Translations;
    initialState?: Partial<AppState>;
  }
}

if (typeof window !== 'undefined') {
  if (window.location.hash.indexOf('#/') === 0) {
    const target = new URL(window.location.href);
    target.hash = '';
    target.pathname = window.location.hash.replace('#/', '/');
    window.location.replace(target);
  }
  const initialMode = getCookie('mode');
  // Hydrate the server markup, so it stays styled and on screen until the client has taken over
  hydrateRoot(
    document.getElementById('root') ?? document.body,
    <BrowserRouter>
      <Provider store={createStore(window.initialState)}>
        <App
          initialLocale={getCookie('language') || navigator.language}
          initialTranslations={window.initialTranslations}
          initialMode={('dark' === initialMode || 'light' === initialMode) ? initialMode : undefined}
        />
        <ServerCssRemover />
      </Provider>
    </BrowserRouter>
  );

  if('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/serviceWorker.js')
      .then((registration) => {
        // Listen for updates:
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          // Listen for when the new worker is ready:
          newWorker?.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('Updated service worker.');
            }
          });
        });
      })
      .catch(console.error);
  }
}
