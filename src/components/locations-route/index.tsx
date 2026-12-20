import React, {FC, useState} from 'react';
import {LatLngExpression} from "leaflet";
import {Box, CircularProgress, Link, List, Typography} from "@mui/material";
import {Link as RLink} from "react-router-dom";
import {FormattedMessage} from "react-intl";
import {hasGeoLocation, sortByOrganisationNames} from "../../utils";
import {FillMapBlock} from "../map-block";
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
  const [highlightedId, setHighlightedId] = useState<string>();

  if (!locations.length || !organisations.length) {
    return <CircularProgress />;
  }

  const locationsWithGeo = locations.filter(hasGeoLocation);

  // list beside the map on wide screens, map above the list on narrow ones
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column-reverse', md: 'row' },
        height: { xs: 'calc(100dvh - 56px)', sm: 'calc(100dvh - 64px)' },
        minHeight: 480,
      }}
    >
      <Box sx={{ flex: { xs: 1, md: '0 0 400px' }, minHeight: 0, overflowY: 'auto' }}>
        <Typography variant="h4" component="h1" sx={{ m: 2 }}>
          <FormattedMessage id="page.locations" />
        </Typography>
        <List>
          {[...locations].sort(sortByOrganisationNames(organisations)).map((loc) => (
            <LocationListItem
              key={`location-list-item-${loc.id}`}
              location={loc}
              organisationFirst
              needs={needs.filter((n) => n.locationId === loc.id)}
              onHighlight={(highlighted) => setHighlightedId(highlighted ? loc.id : undefined)}
            />
          ))}
        </List>
      </Box>
      <Box sx={{ height: { xs: '40%', md: '100%' }, flexGrow: { md: 1 }, flexShrink: 0, minWidth: 0 }}>
        <FillMapBlock
          center={center}
          zoom={6}
          markers={locationsWithGeo.map((loc) => ({
            lat: loc.location.lat,
            lng: loc.location.lng,
            key: `${loc.id}-marker`,
            highlighted: loc.id === highlightedId,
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
      </Box>
    </Box>
  );
};

export default LocationsRoute;
