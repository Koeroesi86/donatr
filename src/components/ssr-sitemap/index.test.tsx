import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import SsrSitemap from "./index";

describe('SsrSitemap', () => {
  const render = (publicUrl: string, paths: string[]) =>
    renderToStaticMarkup(<SsrSitemap publicUrl={publicUrl} paths={paths} />);

  it('lists the absolute address of every path', () => {
    expect(render('https://donatr.test/', ['/', '/needs'])).toBe(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
      + '<url><loc>https://donatr.test/</loc></url>'
      + '<url><loc>https://donatr.test/needs</loc></url>'
      + '</urlset>',
    );
  });

  it('escapes what would break the xml', () => {
    expect(render('https://donatr.test', ['/a?b=1&c=<'])).toContain('<loc>https://donatr.test/a?b=1&amp;c=&lt;</loc>');
  });
});
