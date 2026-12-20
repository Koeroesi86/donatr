import React, {FC} from "react";
import {Link as RLink} from "react-router-dom";
import {Badge, ListItemButton, ListItemIcon, ListItemText} from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import NotListedLocationIcon from '@mui/icons-material/NotListedLocation';
import {LocationResource, Need} from "../../types";
import {useAppSelector} from "../../redux";
import {getOrganisation} from "../../redux/selectors";

interface LocationListItemProps {
  location: LocationResource;
  needs: Need[];
  organisationFirst?: boolean;
  onHighlight?: (highlighted: boolean) => void;
}

const LocationListItem: FC<LocationListItemProps> = ({ location, needs, organisationFirst = false, onHighlight }) => {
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
    </ListItemButton>
  )
}

export default LocationListItem;
