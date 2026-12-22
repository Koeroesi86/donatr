import type {FC} from "react";
import React from "react";
import {createIntl} from "react-intl";
import type {Location, Need, Organisation, Translations} from "../../types";
import SsrPage from "../ssr-page";
import SsrMeta from "../ssr-meta";
import en from "../../providers/translations/en";
import toMetaDescription from "../../utils/toMetaDescription";
import toRecordById from "../../utils/toRecordById";
import toPlace from "../../utils/toPlace";

interface SsrLocationPagePageProps {
  publicUrl: string;
  path: string;
  locale: string;
  title: string;
  organisation: Organisation;
  location: Location;
  needs: Need[];
  translationMessages: Translations;
  initialMode?: 'dark' | 'light';
}

const SsrLocationPage: FC<SsrLocationPagePageProps> = ({
  locale,
  location,
  needs,
  organisation,
  path,
  publicUrl,
  title,
  translationMessages,
  initialMode,
}) => {
  const baseUrl = publicUrl.replace(/\/$/, '');
  const pageTitle = `${organisation.name} | ${location.name} | ${title}`;
  const intl = createIntl({ locale, defaultLocale: 'en', messages: { ...en, ...translationMessages } });
  const description = toMetaDescription([
    [organisation.name, location.name, location.location?.text].filter(Boolean).join(', '),
    needs.length > 0 && `${intl.formatMessage({ id: 'page.needs' })}: ${needs.map((need) => need.name).join(', ')}`,
  ].filter(Boolean).join('. '));

  return (
    <SsrPage
      title={pageTitle}
      locale={locale}
      path={path}
      publicUrl={publicUrl} translationMessages={translationMessages}
      initialMode={initialMode}
      initialState={{
        organisations: toRecordById([organisation]),
        locations: toRecordById([location]),
        needs: toRecordById(needs),
      }}
      headers={(
        <SsrMeta
          publicUrl={publicUrl}
          path={`/locations/${location.id}`}
          locale={locale}
          title={pageTitle}
          description={description}
          structuredData={{ '@context': 'https://schema.org', ...toPlace(baseUrl, location) }}
        />
      )}
    />
  );
};

export default SsrLocationPage;
