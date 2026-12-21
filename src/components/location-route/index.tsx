import React, {FC, useEffect, useMemo} from "react";
import {Link as RLink, useParams} from "react-router-dom";
import {FormattedMessage} from "react-intl";
import {Box, Breadcrumbs, Button, Card, Chip, CircularProgress, Link, Typography} from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import {LocationResource, NeedsFilters} from "../../types";
import {SizedMapBlock} from "../map-block";
import useApiClient from "../../hooks/useApiClient";
import useNeeds from "../../hooks/useNeeds";
import NeedTile from "../need-tile";
import UrgentChip from "../urgent-chip";
import ShareButton from "../share-button";
import {isUrgent} from "../../utils/urgency";
import {useAppDispatch, useAppSelector} from "../../redux";
import locationsReducer from "../../redux/locationsReducer";
import organisationsReducer from "../../redux/organisationsReducer";
import {getLocation, getOrganisation} from "../../redux/selectors";

const LocationRouteBreadCrumb: FC<{ location: LocationResource }> = ({ location }) => {
  const apiOrganisation = useApiClient<'organisations'>('organisations');
  const organisation = useAppSelector(getOrganisation(location.organisationId));
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!organisation) {
      apiOrganisation.one(location.organisationId)
        .then((o) => dispatch(organisationsReducer.actions.setOrganisation(o)))
        .catch(console.error);
    }
  }, [apiOrganisation, dispatch, location, organisation]);

  if (!organisation) {
    return <CircularProgress />;
  }

  return (
    <Breadcrumbs aria-label="breadcrumb" sx={{ fontSize: '0.875rem', fontWeight: 700 }}>
      <Link to={`/organisations/${organisation.id}`} component={RLink} color="inherit">
        {organisation.name}
      </Link>
      <Typography aria-current="page" sx={{ fontSize: 'inherit', fontWeight: 'inherit' }}>
        {location.name}
      </Typography>
    </Breadcrumbs>
  );
}

const LocationRoute: FC = () => {
  const { locationId = '' } = useParams();
  const api = useApiClient<'locations'>('locations');
  const location = useAppSelector(getLocation(locationId));
  const dispatch = useAppDispatch();
  const filter = useMemo<NeedsFilters>(() => ({
    locationId: locationId,
  }),[locationId]);
  const needs = useNeeds(filter);

  useEffect(() => {
    if (!location) {
      api.one(locationId)
        .then((l) => dispatch(locationsReducer.actions.setLocation(l)))
        .catch(console.error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationId]);

  if (!location) {
    return <CircularProgress />;
  }

  const coordinates = location.location && `${location.location.lat},${location.location.lng}`;

  return (
    <Box sx={{ maxWidth: 1280, width: '100%', mx: 'auto', boxSizing: 'border-box', px: { xs: 2, md: 8 }, py: { xs: 3, md: 4 }, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <LocationRouteBreadCrumb location={location} />
      <Box sx={{ display: 'grid', gap: 4, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 440px)' } }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '2.625rem' } }}>
            {location.name}
          </Typography>
          {needs.length > 0 && (
            <Card variant="outlined" sx={{ p: 2.5 }}>
              <Typography variant="h5" component="h2">
                <FormattedMessage id="page.location.needs.title" />
              </Typography>
              <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
                {[...needs].sort((a, b) => Number(isUrgent(b)) - Number(isUrgent(a))).map((need) => (
                  <Box
                    component="li"
                    key={need.id}
                    sx={{ display: 'flex', alignItems: 'center', gap: 1.75, py: 1.5, borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0, pb: 0 } }}
                  >
                    <NeedTile category={need.category} urgent={isUrgent(need)} />
                    <Typography sx={{ flexGrow: 1, minWidth: 0, fontWeight: 700 }}>{need.name}</Typography>
                    {isUrgent(need) && <UrgentChip />}
                    {!isUrgent(need) && need.category && (
                      <Chip size="small" label={<FormattedMessage id={`need.category.${need.category}`} />} />
                    )}
                  </Box>
                ))}
              </Box>
            </Card>
          )}
        </Box>
        <Box component="aside" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {location.location && (
            <SizedMapBlock
              sx={{ height: 300 }}
              center={{ lat: location.location.lat, lng: location.location.lng }}
              zoom={12}
              markers={[{
                lat: location.location.lat,
                lng: location.location.lng,
                key: `${location.id}-marker`,
                popup: <>
                  {location.location.text}
                  <Link
                    href={`https://maps.google.com/maps?q=${coordinates}`}
                    target="_blank"
                    sx={{ display: 'block' }}
                  >
                    Google
                  </Link>
                </>,
              }]}
            />
          )}
          <Card variant="outlined" sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {location.location && (
              <>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationOnIcon color="primary" />
                  <Typography sx={{ fontWeight: 800 }}>{location.location.text}</Typography>
                </Box>
                <Button
                  variant="contained"
                  color="secondary"
                  endIcon={<ArrowForwardIcon />}
                  href={`https://www.google.com/maps/dir/?api=1&destination=${coordinates}`}
                  target="_blank"
                  rel="noopener"
                  sx={{ minHeight: 44 }}
                >
                  <FormattedMessage id="page.location.directions" />
                </Button>
              </>
            )}
            <ShareButton title={location.name} />
            <Typography variant="body2" color="text.secondary">
              <FormattedMessage id="page.about.donations" />
            </Typography>
          </Card>
        </Box>
      </Box>
    </Box>
  );
}

export default LocationRoute;
