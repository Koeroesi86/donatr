import React, {FC, useState} from 'react';
import {LatLngExpression} from "leaflet";
import {CircularProgress, Container, Link, List, Typography} from "@mui/material";
import {Link as RLink} from "react-router-dom";
import {FormattedMessage} from "react-intl";
import {hasGeoLocation, sortByOrganisationNames} from "../../utils";
import {SizedMapBlock} from "../map-block";
import LocationListItem from "../location-list-item";
import useLocations from "../../hooks/useLocations";
import useNeeds from "../../hooks/useNeeds";
import useOrganisations from "../../hooks/useOrganisations";

const LocationsRoute: FC = () => {
  const locations = useLocations();
  const needs = useNeeds();
  const [center] = useState<LatLngExpression>({
    lat: 47.497913,
    lng: 19.040236,
  });
  const organisations = useOrganisations();

  if (!locations.length || !organisations.length) {
    return <CircularProgress />;
  }

  const locationsWithGeo = locations.filter(hasGeoLocation);

  return (
    <Container maxWidth="lg">
      <Typography variant="h3" sx={{ my: 2 }}>
        <FormattedMessage id="page.locations" />
      </Typography>
      <SizedMapBlock
        center={center}
        zoom={6}
        markers={locationsWithGeo.map((loc) => ({
          lat: loc.location.lat,
          lng: loc.location.lng,
          key: `${loc.id}-marker`,
          popup: (
            <>
              <Link
                to={`/locations/${loc.id}`}
                component={RLink}
                color="inherit"
                sx={{ display: 'block' }}
              >
                {loc.location.text}
              </Link>
              <Link
                href={`https://maps.google.com/maps?q=${loc.location.lat},${loc.location.lng}`}
                target="_blank"
                color="inherit"
                sx={{ display: 'block' }}
              >
                Google
              </Link>
            </>
          ),
        }))}
      />
      <List>
        {[...locations].sort(sortByOrganisationNames(organisations)).map((loc) => (
          <LocationListItem
            key={`location-list-item-${loc.id}`}
            location={loc}
            organisationFirst
            needs={needs.filter((n) => n.locationId === loc.id)}
          />
        ))}
      </List>
    </Container>
  );
};

export default LocationsRoute;
