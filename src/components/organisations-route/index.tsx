import type {FC} from "react";
import React, { useState} from "react";
import {Box, CircularProgress, Container, Typography} from "@mui/material";
import {FormattedMessage, useIntl} from "react-intl";
import {useSearchParams} from "react-router-dom";
import useOrganisations from "../../hooks/useOrganisations";
import useLocations from "../../hooks/useLocations";
import useNeeds from "../../hooks/useNeeds";
import {isUrgent} from "../../utils/urgency";
import OrganisationCard from "../organisation-card";
import SearchField from "../search-field";

// Ignores case and accents, so that "elelmiszer" finds "Élelmiszer"
const toSearchable = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

const OrganisationsRoute: FC = () => {
  const intl = useIntl();
  const organisations = useOrganisations();
  const locations = useLocations();
  const needs = useNeeds();
  const [searchParams, setSearchParams] = useSearchParams();
  const [term, setTerm] = useState<string>(searchParams.get('s') ?? '');
  const matches = organisations.filter(({ name }) => toSearchable(name).includes(toSearchable(term.trim())));
  const search = (value: string) => {
    setTerm(value);
    setSearchParams(value ? { s: value } : {}, { replace: true });
  };
  const locationIdsOf = (organisationId: string) => locations
    .filter((location) => location.organisationId === organisationId)
    .map(({ id }) => id);
  // unknown until the needs have arrived, so that nothing claims there is nothing urgent
  const urgentCountOf = (locationIds: string[]) => needs.length
    ? needs.filter((need) => locationIds.includes(need.locationId) && isUrgent(need)).length
    : undefined;

  return (
    <Container maxWidth="lg" sx={{ display: 'flex', flexDirection: 'column', gap: 3, py: { xs: 3, md: 5 } }}>
      <Typography variant="h3" component="h1">
        <FormattedMessage id="page.organisations" />
      </Typography>
      <SearchField
        label={intl.formatMessage({ id: 'input.organisations.search.label' })}
        value={term}
        onChange={search}
      />
      {organisations.length > 0 && matches.length === 0 && (
        <Typography component="output">
          <FormattedMessage id="page.organisations.search.empty" />
        </Typography>
      )}
      {organisations.length === 0 && (
        <CircularProgress sx={{ alignSelf: 'center' }} />
      )}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' } }}>
        {matches.map((organisation) => (
          <OrganisationCard
            key={`organisation-${organisation.id}`}
            organisation={organisation}
            colorIndex={organisations.indexOf(organisation)}
            locationCount={locationIdsOf(organisation.id).length}
            urgentCount={urgentCountOf(locationIdsOf(organisation.id))}
          />
        ))}
      </Box>
    </Container>
  );
}

export default OrganisationsRoute;
