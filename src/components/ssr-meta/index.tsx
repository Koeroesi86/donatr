import React, {FC} from "react";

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
  const image = `${baseUrl}/static/images/fb_cover.jpg`;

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
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={image} />
      {structuredData && (
        <script
          type="application/ld+json"
          // the data is user content, so it must not be able to close the script tag
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
        />
      )}
    </>
  );
};

export default SsrMeta;
