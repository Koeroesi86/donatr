import React from "react";
import {renderToString} from "react-dom/server";
import {brandFontPath, brandName} from "../../utils/brand-theme";
import SsrIcons from "../../components/ssr-icons";

const Default = (): string => {
  const publicUrl = process.env.PUBLIC_URL;

  return '<!DOCTYPE html>' + renderToString(
    <html lang="en">
    <head>
      <meta charSet="utf-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1"/>
      <link rel="manifest" href={`${publicUrl}manifest.json`}/>
      <SsrIcons publicUrl={publicUrl ?? '/'}/>
      <title>{brandName}</title>
      <link
        rel="stylesheet"
        href={`/${brandFontPath}`}
      />
      <link
        rel="stylesheet"
        href="/static/leaflet.css"
      />
    </head>
    <body>
    <noscript>
      You need to enable JavaScript to run this app.
    </noscript>
    <div id="root"/>
    </body>
    </html>
  );
};

export default Default;