import React, {FC, useEffect, useMemo, useRef, useState} from "react";
import debounce from "lodash.debounce";
import {
  Chip,
  Container,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import {Link as RLink, useSearchParams} from "react-router-dom";
import {FormattedMessage, useIntl} from "react-intl";
import {LatLngExpression} from "leaflet";
import ClearIcon from '@mui/icons-material/Clear';
import {GeoLocationResource, NeedResource} from "../../types";
import {hasGeoLocation, sortByNames} from "../../utils";
import {isUrgent} from "../../utils/urgency";
import NeedList from "../need-list";
import {categoryIcons} from "../need-icon";
import {NeedCategory, needCategories} from "../../utils/need-categories";
import {SizedMapBlock} from "../map-block";
import useApiClient from "../../hooks/useApiClient";

const withParam = (params: URLSearchParams, name: string, value?: string) => {
  const next = new URLSearchParams(params);

  if (value) {
    next.set(name, value);
  } else {
    next.delete(name);
  }

  return next;
};

const Needs: FC = () => {
  const intl = useIntl();
  const api = useApiClient<'needs'>('needs');
  const apiLocations = useApiClient<'locations'>('locations');
  const [searchParams, setSearchParams] = useSearchParams();
  const [term, setTerm] = useState<string>(
    searchParams.get('s') ?? ''
  );
  const routerRef = useRef({ searchParams, setSearchParams });
  useEffect(() => {
    routerRef.current = { searchParams, setSearchParams };
  });
  const search = useMemo(() => debounce((search: string) => {
    const { searchParams: currentParams, setSearchParams: setCurrentParams } = routerRef.current;
    if ((currentParams.get('s') ?? '') !== search) {
      setCurrentParams(withParam(currentParams, 's', search));
    }
    api.all({ search })
      .then((data) => data.sort(sortByNames))
      .then((data) => {
        setListing(data);
        if (search) {
          const locationIds = Array.from(new Set(data.map((n) => n.locationId)));
          Promise.all(locationIds.map((id) => apiLocations.one(id)))
            .then((locations) => locations.filter(hasGeoLocation))
            .then(setLocations)
            .catch(console.error);
        } else {
          setLocations([]);
        }
      })
      .catch(console.error);
  }, 200), [api, apiLocations]);
  const [listing, setListing] = useState<NeedResource[]>([]);
  const [locations, setLocations] = useState<GeoLocationResource[]>([]);
  const [center] = useState<LatLngExpression>({
    lat: 47.497913,
    lng: 19.040236,
  });

  useEffect(() => {
    search(term);
  }, [term, search]);

  // an unknown category in the url shows everything
  const selected = needCategories.find((category) => category === searchParams.get('category'));
  const visible = listing.filter((need) => !selected || need.category === selected);
  const urgent = visible.filter(isUrgent);
  const other = visible.filter((need) => !isUrgent(need));
  const markedLocations = locations.filter((location) => visible.some((need) => need.locationId === location.id));
  const selectCategory = (category?: NeedCategory) => setSearchParams(withParam(searchParams, 'category', category));

  return (
    <Container maxWidth="lg">
      <TextField
        label={intl.formatMessage({ id: 'input.needs.search.label' })}
        value={term}
        variant="standard"
        onChange={(e) => setTerm(e.target.value)}
        sx={{ my: 2 }}
        fullWidth
        slotProps={{ input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
              aria-label="toggle password visibility"
              onClick={() => setTerm('')}
              onMouseDown={() => setTerm('')}
              edge="end"
              >
                <ClearIcon />
              </IconButton>
            </InputAdornment>
          )
        } }}
      />
      <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap', mb: 2 }}>
        <Chip
          label={intl.formatMessage({ id: 'input.needs.category.all' })}
          color={selected ? 'default' : 'primary'}
          aria-pressed={!selected}
          onClick={() => selectCategory()}
        />
        {needCategories.map((category) => {
          const Icon = categoryIcons[category];

          return (
            <Chip
              key={category}
              icon={<Icon />}
              label={intl.formatMessage({ id: `need.category.${category}` })}
              color={selected === category ? 'primary' : 'default'}
              aria-pressed={selected === category}
              onClick={() => selectCategory(category)}
            />
          );
        })}
      </Stack>
      {urgent.length > 0 && (
        <>
          <Typography variant="h5" component="h2">
            <FormattedMessage id="page.needs.urgent.title" />
          </Typography>
          <NeedList needs={urgent} />
          {other.length > 0 && (
            <Typography variant="h5" component="h2">
              <FormattedMessage id="page.needs.other.title" />
            </Typography>
          )}
        </>
      )}
      <NeedList needs={other} />
      {markedLocations.length > 0 && (
        <SizedMapBlock
          center={center}
          zoom={6}
          markers={markedLocations.map((loc) => ({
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
      )}
    </Container>
  )
}

export default Needs;
