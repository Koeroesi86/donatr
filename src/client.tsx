import React from 'react';
import {hydrateRoot} from 'react-dom/client';
import {BrowserRouter} from "react-router-dom";
import App from './components/app';
import ServerCssRemover from "./components/server-css-remover";
import {getCookie} from "./utils/cookies";
import {Translations} from "./types";
import {AppState, createStore} from "./redux";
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
            switch (newWorker.state) {
              case 'installed':
                if (navigator.serviceWorker.controller) {
                  console.log('Updated service worker.');
                }
                break;
            }
          });
        });
      })
      .catch(console.error);
  }
}
