import type {FC} from "react";
import React from "react";
import {Link as RLink} from "react-router-dom";
import {Box, ListItem, ListItemButton, Typography} from "@mui/material";
import {FormattedNumber} from "react-intl";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import NotListedLocationIcon from '@mui/icons-material/NotListedLocation';
import type {LocationResource, Need} from "../../types";
import {useAppSelector} from "../../redux";
import {getOrganisation} from "../../redux/selectors";
import IconTile from "../icon-tile";
import NeedCounts from "../need-counts";

interface LocationListItemProps {
  location: LocationResource;
  needs: Need[];
  organisationFirst?: boolean;
  distanceInKm?: number;
  onHighlight?: (highlighted: boolean) => void;
}

const LocationListItem: FC<LocationListItemProps> = ({ location, needs, organisationFirst = false, distanceInKm, onHighlight }) => {
  const organisation = useAppSelector(getOrganisation(location.organisationId));

  if (!organisation) {
    return undefined;
  }

  const icon = location.location ? <LocationOnIcon /> : <NotListedLocationIcon />;

  const [primary, secondary] = organisationFirst
    ? [organisation.name, location.name]
    : [location.name, organisation.name];

  return (
    <ListItem disablePadding>
      <ListItemButton
        component={RLink}
        to={`/locations/${location.id}`}
        onMouseEnter={() => onHighlight?.(true)}
        onMouseLeave={() => onHighlight?.(false)}
        onFocus={() => onHighlight?.(true)}
        onBlur={() => onHighlight?.(false)}
        divider
        sx={{ gap: 1.75, px: 2.5, py: 2 }}
      >
        <IconTile>{icon}</IconTile>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 800 }}>{primary}</Typography>
          <Typography variant="body2" color="text.secondary">{secondary}</Typography>
          <NeedCounts needs={needs} />
        </Box>
        {distanceInKm !== undefined && (
          <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
            <FormattedNumber value={distanceInKm} style="unit" unit="kilometer" maximumFractionDigits={distanceInKm < 10 ? 1 : 0} />
          </Typography>
        )}
      </ListItemButton>
    </ListItem>
  )
}

export default LocationListItem;
