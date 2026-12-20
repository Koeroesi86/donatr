import React, {FC} from "react";
import {Link as RLink} from "react-router-dom";
import {Badge, ListItemButton, ListItemIcon, ListItemText, Typography} from "@mui/material";
import {FormattedNumber} from "react-intl";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import NotListedLocationIcon from '@mui/icons-material/NotListedLocation';
import {LocationResource, Need} from "../../types";
import {useAppSelector} from "../../redux";
import {getOrganisation} from "../../redux/selectors";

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
    return null;
  }

  const icon = location.location ? <LocationOnIcon /> : <NotListedLocationIcon />;

  const [primary, secondary] = organisationFirst
    ? [organisation.name, location.name]
    : [location.name, organisation.name];

  return (
    <ListItemButton
      component={RLink}
      to={`/locations/${location.id}`}
      onMouseEnter={() => onHighlight?.(true)}
      onMouseLeave={() => onHighlight?.(false)}
      onFocus={() => onHighlight?.(true)}
      onBlur={() => onHighlight?.(false)}
    >
      <ListItemIcon>
        {needs.length ? (
          <Badge badgeContent={needs.length} color="primary">
            {icon}
          </Badge>
        ) : (
          icon
        )}
      </ListItemIcon>
      <ListItemText primary={primary} secondary={secondary} />
      {distanceInKm !== undefined && (
        <Typography variant="body2" color="text.secondary" sx={{ ml: 1, whiteSpace: 'nowrap' }}>
          <FormattedNumber value={distanceInKm} style="unit" unit="kilometer" maximumFractionDigits={distanceInKm < 10 ? 1 : 0} />
        </Typography>
      )}
    </ListItemButton>
  )
}

export default LocationListItem;
