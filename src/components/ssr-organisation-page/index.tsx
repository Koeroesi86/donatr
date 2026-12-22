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

interface SsrOrganisationPageProps {
  publicUrl: string;
  path: string;
  locale: string;
  title: string;
  organisation: Organisation;
  locations: Location[];
  needs: Need[];
  translationMessages: Translations;
  initialMode?: 'dark' | 'light';
}

const SsrOrganisationPage: FC<SsrOrganisationPageProps> = ({
  locale,
  locations,
  needs,
  organisation,
  path,
  publicUrl,
  title,
  translationMessages,
  initialMode,
}) => {
  const baseUrl = publicUrl.replace(/\/$/, '');
  const pageTitle = `${organisation.name} | ${title}`;
  const intl = createIntl({ locale, defaultLocale: 'en', messages: { ...en, ...translationMessages } });
  const description = toMetaDescription(organisation.description ?? '')
    || intl.formatMessage({ id: 'seo.organisation.description' }, { name: organisation.name });

  return (
    <SsrPage
      title={pageTitle}
      locale={locale}
      path={path}
      publicUrl={publicUrl}
      translationMessages={translationMessages}
      initialMode={initialMode}
      initialState={{
        organisations: toRecordById([organisation]),
        locations: toRecordById(locations),
        needs: toRecordById(needs),
      }}
      headers={(
        <SsrMeta
          publicUrl={publicUrl}
          path={`/organisations/${organisation.id}`}
          locale={locale}
          title={pageTitle}
          description={description}
          structuredData={{
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: organisation.name,
            description,
            url: `${baseUrl}/organisations/${organisation.id}`,
            location: locations.map((location) => toPlace(baseUrl, location)),
          }}
        />
      )}
    />
  );
};

export default SsrOrganisationPage;
