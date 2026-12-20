import React, {FC} from "react";
import {Link as RLink} from "react-router-dom";
import {FormattedMessage} from "react-intl";
import {Box, Link, Typography} from "@mui/material";
import useNeeds from "../../hooks/useNeeds";
import useLocations from "../../hooks/useLocations";
import useOrganisations from "../../hooks/useOrganisations";
import {isUrgent} from "../../utils/urgency";
import NeedCard from "../need-card";

const limit = 4;

const HomeUrgentNeeds: FC = () => {
  const needs = useNeeds();
  const locations = useLocations();
  const organisations = useOrganisations();
  const urgent = needs.filter(isUrgent).slice(0, limit);

  if (!urgent.length) {
    return null;
  }

  const placeOf = (locationId: string) => {
    const location = locations.find(({ id }) => id === locationId);
    const organisation = organisations.find(({ id }) => id === location?.organisationId);

    return [organisation?.name, location?.name].filter(Boolean).join(', ');
  };

  return (
    <Box component="section">
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 2, mb: 2 }}>
        <Typography variant="h4" component="h2" sx={{ fontSize: '1.75rem' }}>
          <FormattedMessage id="page.needs.urgent.title" />
        </Typography>
        <Link component={RLink} to="/needs" sx={{ fontWeight: 800 }}>
          <FormattedMessage id="page.home.urgent.more" />
        </Link>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 1.5 }}>
        {urgent.map((need) => (
          <NeedCard
            key={need.id}
            name={need.name}
            category={need.category}
            place={placeOf(need.locationId)}
            to={`/locations/${need.locationId}`}
          />
        ))}
      </Box>
    </Box>
  );
};

export default HomeUrgentNeeds;
