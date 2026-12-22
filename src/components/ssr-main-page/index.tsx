import type {FC} from "react";
import React from "react";
import type {Translations} from "../../types";
import SsrPage from "../ssr-page";
import SsrMeta from "../ssr-meta";
import en from "../../providers/translations/en";

interface SsrMainPageProps {
  publicUrl: string;
  path: string;
  locale: string;
  title: string;
  translationMessages: Translations;
  initialMode?: 'dark' | 'light';
}

const SsrMainPage: FC<SsrMainPageProps> = ({ initialMode, locale, path, publicUrl, title, translationMessages }) => {
  const messages = { ...en, ...translationMessages };
  const fullTitle = `${title} – ${messages['site.tagline']}`;

  return (
    <SsrPage
      title={fullTitle}
      locale={locale}
      path={path}
      publicUrl={publicUrl}
      translationMessages={translationMessages}
      initialMode={initialMode}
      headers={<SsrMeta publicUrl={publicUrl} path={path} locale={locale} title={fullTitle} description={messages['page.home.hero']} />}
    />
  );
};

export default SsrMainPage;
