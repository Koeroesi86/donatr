import React, {FC, useEffect, useMemo, useRef, useState} from "react";
import debounce from "lodash.debounce";
import {Box, IconButton, InputBase, Link, Paper, Typography} from "@mui/material";
import {alpha} from "@mui/material/styles";
import {Link as RLink, useSearchParams} from "react-router-dom";
import {FormattedMessage, useIntl} from "react-intl";
import {LatLngExpression} from "leaflet";
import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import {NeedResource} from "../../types";
import {hasGeoLocation, sortByNames} from "../../utils";
import {brandColors} from "../../utils/brand-theme";
import {isUrgent} from "../../utils/urgency";
import placeName from "../../utils/place-name";
import {NeedCategory, needCategories} from "../../utils/need-categories";
import NeedCard from "../need-card";
import NeedsCategoryFilter from "../needs-category-filter";
import {SizedMapBlock} from "../map-block";
import useApiClient from "../../hooks/useApiClient";
import useLocations from "../../hooks/useLocations";
import useOrganisations from "../../hooks/useOrganisations";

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
  const locations = useLocations();
  const organisations = useOrganisations();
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
      .then(setListing)
      .catch(console.error);
  }, 200), [api]);
  const [listing, setListing] = useState<NeedResource[]>([]);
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
  const markedLocations = locations.filter(hasGeoLocation).filter((location) => visible.some((need) => need.locationId === location.id));
  const selectCategory = (category?: NeedCategory) => setSearchParams(withParam(searchParams, 'category', category));

  const needCards = (needs: NeedResource[]) => (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {needs.map((need) => (
        <li key={need.id}>
          <NeedCard
            name={need.name}
            category={need.category}
            place={placeName(need.locationId, locations, organisations)}
            to={`/locations/${need.locationId}`}
            urgent={isUrgent(need)}
          />
        </li>
      ))}
    </Box>
  );

  return (
    <Box sx={{ maxWidth: 1280, width: '100%', mx: 'auto', boxSizing: 'border-box', px: { xs: 2, md: 8 }, py: { xs: 3, md: 5 }, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '2.5rem' } }}>
        <FormattedMessage id="page.needs.heading" />
      </Typography>
      <Paper
        variant="outlined"
        sx={{ display: 'flex', alignItems: 'center', gap: 1, borderRadius: 999, borderWidth: 2, p: 0.5, pl: 2 }}
      >
        <SearchIcon color="action" />
        <InputBase
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder={intl.formatMessage({ id: 'input.needs.search.label' })}
          slotProps={{ input: { 'aria-label': intl.formatMessage({ id: 'input.needs.search.label' }) } }}
          // the clear button below replaces the browser's own
          sx={{ flexGrow: 1, minWidth: 0, minHeight: 44, '& input::-webkit-search-cancel-button': { display: 'none' } }}
        />
        <IconButton aria-label={intl.formatMessage({ id: 'input.needs.search.clear' })} onClick={() => setTerm('')}>
          <ClearIcon />
        </IconButton>
      </Paper>
      <Box sx={{
        display: 'grid',
        gap: 4,
        alignItems: 'start',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '240px minmax(0, 1fr)', lg: '240px minmax(0, 1fr) 300px' },
      }}>
        <NeedsCategoryFilter needs={listing} selected={selected} onSelect={selectCategory} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {urgent.length > 0 && (
            <>
              <Typography
                component="h2"
                sx={{
                  alignSelf: 'flex-start',
                  borderRadius: 999,
                  px: 1.5,
                  py: 0.5,
                  fontWeight: 800,
                  bgcolor: alpha(brandColors.coral, 0.16),
                  color: (theme) => theme.palette.mode === 'dark' ? brandColors.coral : brandColors.coralText,
                }}
              >
                <FormattedMessage id="page.needs.urgent.title" />
              </Typography>
              {needCards(urgent)}
              {other.length > 0 && (
                <Typography variant="h6" component="h2" sx={{ mt: 2 }}>
                  <FormattedMessage id="page.needs.other.title" />
                </Typography>
              )}
            </>
          )}
          {needCards(other)}
        </Box>
        {markedLocations.length > 0 && (
          <Box component="aside" sx={{ gridColumn: { md: 2, lg: 3 } }}>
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
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              <FormattedMessage id="page.needs.map.caption" />
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default Needs;
