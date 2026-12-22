import type {FC} from "react";
import React from "react";
import toScriptJson from "../../utils/toScriptJson";

interface SsrMetaProps {
  publicUrl: string;
  path: string;
  locale: string;
  title: string;
  description?: string;
  structuredData?: object;
}

const SsrMeta: FC<SsrMetaProps> = ({ description, locale, path, publicUrl, structuredData, title }) => {
  const baseUrl = publicUrl.replace(/\/$/, '');
  const url = `${baseUrl}${path}`;
  const image = `${baseUrl}/static/images/social-cover.png`;

  return (
    <>
      <link rel="canonical" href={url} />
      {description && <meta name="description" content={description} />}
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:image" content={image} />
      <meta property="og:locale" content={locale.replace('-', '_')} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={image} />
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toScriptJson(structuredData) }}
        />
      )}
    </>
  );
};

export default SsrMeta;
