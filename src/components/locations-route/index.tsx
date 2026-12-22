import type {FC} from 'react';
import React, { useState} from 'react';
import type {LatLngExpression} from "leaflet";
import {Alert, Box, CircularProgress, List, Typography, useMediaQuery, useTheme} from "@mui/material";
import {FormattedMessage} from "react-intl";
import type {LocationResource} from "../../types";
import {getDistanceInKm, hasGeoLocation, matchesSearch, sortByDistance, sortByOrganisationNames} from "../../utils";
import {isUrgent} from "../../utils/urgency";
import type {SortOrder} from "../locations-filters";
import LocationsFilters from "../locations-filters";
import LocationPopup from "../location-popup";
import {FillMapBlock} from "../map-block";
import LocationListItem from "../location-list-item";
import LocationSheet from "../location-sheet";
import {bottomTabsHeight} from "../bottom-tabs";
import useLocations from "../../hooks/useLocations";
import useNeeds from "../../hooks/useNeeds";
import useOrganisations from "../../hooks/useOrganisations";
import useGeoPosition from "../../hooks/useGeoPosition";

const LocationsRoute: FC = () => {
  const locations = useLocations();
  const needs = useNeeds();
  const [center] = useState<LatLngExpression>({
    lat: 47.497913,
    lng: 19.040236,
  });
  const organisations = useOrganisations();
  const [highlightedId, setHighlightedId] = useState<string>();
  const [selectedId, setSelectedId] = useState<string>();
  const theme = useTheme();
  const isNarrow = useMediaQuery(theme.breakpoints.down('md'));
  const [chosenOrder, setChosenOrder] = useState<SortOrder>();
  const [term, setTerm] = useState('');
  const [urgentOnly, setUrgentOnly] = useState(false);
  const { position, isUnavailable, request } = useGeoPosition();

  if (!locations.length || !organisations.length) {
    return <CircularProgress />;
  }

  const needsOf = (locationId: string) => needs.filter((need) => need.locationId === locationId);
  const visible = locations
    .filter((location) => !urgentOnly || needsOf(location.id).some(isUrgent))
    .filter((location) => [
      location.name,
      location.location?.text,
      organisations.find(({ id }) => id === location.organisationId)?.name,
    ].some((text = '') => matchesSearch(text, term)));
  const locationsWithGeo = visible.filter(hasGeoLocation);

  // distance needs a position, and is the default once there is one
  const order: SortOrder = position ? chosenOrder ?? 'distance' : 'name';
  const byName = sortByOrganisationNames(organisations);
  const distanceTo = ({ location }: LocationResource) => position && location && getDistanceInKm(position, location);
  // only on narrow screens does picking a pin replace the list, wider ones have popups
  const selected = isNarrow ? locationsWithGeo.find(({ id }) => id === selectedId) : undefined;

  const sortByNearest = () => {
    setChosenOrder('distance');
    request();
  };

  // list beside the map on wide screens, map above the list or the picked place on narrow ones
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column-reverse', md: 'row' },
        height: {
          xs: `calc(100dvh - ${56 + bottomTabsHeight}px)`,
          sm: `calc(100dvh - ${64 + bottomTabsHeight}px)`,
          md: 'calc(100dvh - 64px)',
        },
        minHeight: 480,
      }}
    >
      <Box sx={{ flex: { xs: selected ? '0 0 auto' : 1, md: '0 0 440px' }, minHeight: 0, overflowY: 'auto', bgcolor: 'background.paper' }}>
        {selected && (
          <LocationSheet
            location={selected}
            organisationName={organisations.find(({ id }) => id === selected.organisationId)?.name}
            needs={needsOf(selected.id)}
            distanceInKm={distanceTo(selected)}
            onClose={() => setSelectedId(undefined)}
          />
        )}
        {/* kept while hidden, so the search and filters are as they were */}
        <Box hidden={!!selected}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2.5 }}>
          <Typography variant="h4" component="h1">
            <FormattedMessage id="page.locations" />
          </Typography>
          <LocationsFilters
            term={term}
            onTermChange={setTerm}
            order={order}
            onSortByNearest={sortByNearest}
            onSortByName={() => setChosenOrder('name')}
            urgentOnly={urgentOnly}
            onToggleUrgent={() => setUrgentOnly(!urgentOnly)}
          />
        </Box>
        {isUnavailable && !position && (
          <Alert severity="info" sx={{ mx: 2, mt: 2 }}>
            <FormattedMessage id="page.locations.position.unavailable" />
          </Alert>
        )}
        {!visible.length && (
          <Typography color="text.secondary" sx={{ px: 2.5 }}>
            <FormattedMessage id="page.locations.search.empty" />
          </Typography>
        )}
        <List disablePadding>
          {[...visible].toSorted(position && order === 'distance' ? sortByDistance(position, byName) : byName).map((loc) => (
            <LocationListItem
              key={`location-list-item-${loc.id}`}
              location={loc}
              organisationFirst
              distanceInKm={distanceTo(loc)}
              needs={needsOf(loc.id)}
              onHighlight={(highlighted) => setHighlightedId(highlighted ? loc.id : undefined)}
            />
          ))}
        </List>
        </Box>
      </Box>
      <Box sx={{ height: { md: '100%' }, flex: { xs: selected ? 1 : '0 0 45%', md: 1 }, minHeight: 0, minWidth: 0 }}>
        <FillMapBlock
          center={center}
          zoom={6}
          onLocate={sortByNearest}
          focus={position && {
            position,
            nearby: [...locationsWithGeo].toSorted(sortByDistance(position, byName)).slice(0, 5).map((loc) => loc.location),
          }}
          markers={locationsWithGeo.map((loc) => ({
            lat: loc.location.lat,
            lng: loc.location.lng,
            key: `${loc.id}-marker`,
            highlighted: loc.id === (selected?.id ?? highlightedId),
            onClick: () => setSelectedId(loc.id),
            popup: isNarrow ? undefined : <LocationPopup id={loc.id} location={loc.location} />,
          }))}
        />
      </Box>
    </Box>
  );
};

export default LocationsRoute;
