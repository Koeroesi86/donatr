import type {FC, ReactNode} from "react";
import React from "react";
import {StaticRouter} from "react-router-dom";
import {renderToString} from "react-dom/server";
import {CacheProvider} from "@emotion/react";
import createEmotionServer from "@emotion/server/create-instance";
import createCache from "@emotion/cache";
import {Provider} from "react-redux";
import App from "../app";
import type {Translations} from "../../types";
import createInitialState from "../../redux/createInitialState";
import type {AppState} from "../../redux/store";
import { createStore} from "../../redux/store";
import toScriptJson from "../../utils/toScriptJson";
import {brandFontFiles, brandFontPath} from "../../utils/brand-theme";
import SsrIcons from "../ssr-icons";

interface SsrPageProps {
  publicUrl: string;
  path: string;
  locale: string;
  title: string;
  headers?: ReactNode;
  translationMessages: Translations;
  initialState?: Partial<AppState>;
  initialMode?: 'dark' | 'light';
}

const SsrPage: FC<SsrPageProps> = ({ headers, initialMode, initialState = {}, locale, path, publicUrl, title, translationMessages }) => {
  const cache = createCache({ key: 'css' });
  const { extractCriticalToChunks } = createEmotionServer(cache);
  const content = renderToString(
    <CacheProvider value={cache}>
      <StaticRouter location={path}>
        <Provider store={createStore(createInitialState(initialState))}>
          <App initialLocale={locale} initialTranslations={translationMessages} initialMode={initialMode} />
        </Provider>
      </StaticRouter>
    </CacheProvider>
  );
  const emotionChunks = extractCriticalToChunks(content);
  return (
    <html lang={locale.split('-')[0]}>
    <head>
      <meta charSet="utf-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1"/>
      <link rel="manifest" href={`${publicUrl}manifest.json`}/>
      <SsrIcons publicUrl={publicUrl}/>
      <title>{title}</title>
      {brandFontFiles.map((file) => (
        <link key={file} rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href={`${publicUrl}${file}`}/>
      ))}
      <link
        rel="stylesheet"
        href={`${publicUrl}${brandFontPath}`}
      />
      <link rel="stylesheet" href={`${publicUrl}static/leaflet.css`}/>
      <script async src="https://www.googletagmanager.com/gtag/js?id=G-2X3EB64WTX"/>
      <script dangerouslySetInnerHTML={{
        __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-2X3EB64WTX');
              
              window.initialTranslations = ${toScriptJson(translationMessages)}
              window.initialState = ${toScriptJson(initialState)}
            `
      }}/>
      <script defer src={`${publicUrl}static/bundle.js`}/>
      {headers}
      <style
        id="server-css"
        dangerouslySetInnerHTML={{
          __html: emotionChunks.styles.map((s) => s.css).join(' ')
        }}
      />
    </head>
    <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root" dangerouslySetInnerHTML={{ __html: content }}/>
    </body>
    </html>
  );
};

export default SsrPage;
