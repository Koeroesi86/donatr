import React, {FC, useState} from 'react';
import {LatLngExpression} from "leaflet";
import {Alert, Box, CircularProgress, Link, List, MenuItem, TextField, Typography} from "@mui/material";
import {Link as RLink} from "react-router-dom";
import {FormattedMessage, useIntl} from "react-intl";
import {getDistanceInKm, hasGeoLocation, sortByDistance, sortByOrganisationNames} from "../../utils";
import {FillMapBlock} from "../map-block";
import LocationListItem from "../location-list-item";
import useLocations from "../../hooks/useLocations";
import useNeeds from "../../hooks/useNeeds";
import useOrganisations from "../../hooks/useOrganisations";
import useGeoPosition from "../../hooks/useGeoPosition";

type SortOrder = 'distance' | 'name';

const LocationsRoute: FC = () => {
  const locations = useLocations();
  const needs = useNeeds();
  const [center] = useState<LatLngExpression>({
    lat: 47.497913,
    lng: 19.040236,
  });
  const organisations = useOrganisations();
  const [highlightedId, setHighlightedId] = useState<string>();
  const [chosenOrder, setChosenOrder] = useState<SortOrder>();
  const { position, isUnavailable, request } = useGeoPosition();
  const intl = useIntl();

  if (!locations.length || !organisations.length) {
    return <CircularProgress />;
  }

  const locationsWithGeo = locations.filter(hasGeoLocation);

  // distance needs a position, and is the default once there is one
  const order: SortOrder = position ? chosenOrder ?? 'distance' : 'name';
  const byName = sortByOrganisationNames(organisations);

  const sortByNearest = () => {
    setChosenOrder('distance');
    request();
  };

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
        <TextField
          select
          size="small"
          label={intl.formatMessage({ id: 'input.locations.sort.label' })}
          value={order}
          onChange={(e) => e.target.value === 'distance' ? sortByNearest() : setChosenOrder('name')}
          sx={{ mx: 2, minWidth: 160 }}
        >
          <MenuItem value="distance">
            <FormattedMessage id="input.locations.sort.distance" />
          </MenuItem>
          <MenuItem value="name">
            <FormattedMessage id="input.locations.sort.name" />
          </MenuItem>
        </TextField>
        {isUnavailable && !position && (
          <Alert severity="info" sx={{ mx: 2, mt: 2 }}>
            <FormattedMessage id="page.locations.position.unavailable" />
          </Alert>
        )}
        <List>
          {[...locations].sort(position && order === 'distance' ? sortByDistance(position, byName) : byName).map((loc) => (
            <LocationListItem
              key={`location-list-item-${loc.id}`}
              location={loc}
              organisationFirst
              distanceInKm={position && loc.location && getDistanceInKm(position, loc.location)}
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
          onLocate={sortByNearest}
          focus={position && {
            position,
            nearby: [...locationsWithGeo].sort(sortByDistance(position, byName)).slice(0, 5).map((loc) => loc.location),
          }}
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
