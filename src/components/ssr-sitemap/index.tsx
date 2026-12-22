import type {FC} from "react";
import React from "react";

interface SsrSitemapProps {
  publicUrl: string;
  paths: string[];
}

const SsrSitemap: FC<SsrSitemapProps> = ({ publicUrl, paths }) => (
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    {paths.map((path) => (
      <url key={path}>
        <loc>{`${publicUrl.replace(/\/$/, '')}${path}`}</loc>
      </url>
    ))}
  </urlset>
);

export default SsrSitemap;
