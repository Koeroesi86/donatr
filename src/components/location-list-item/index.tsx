import React, {FC} from "react";
import {Link as RLink} from "react-router-dom";
import {Box, Chip, ListItemButton, Typography} from "@mui/material";
import {alpha} from "@mui/material/styles";
import {FormattedMessage, FormattedNumber} from "react-intl";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import NotListedLocationIcon from '@mui/icons-material/NotListedLocation';
import {LocationResource, Need} from "../../types";
import {useAppSelector} from "../../redux";
import {getOrganisation} from "../../redux/selectors";
import {brandColors} from "../../utils/brand-theme";
import {isUrgent} from "../../utils/urgency";
import IconTile from "../icon-tile";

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
  const urgentCount = needs.filter(isUrgent).length;

  return (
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
        {needs.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.75 }}>
            <Chip size="small" label={<FormattedMessage id="page.locations.needs.count" values={{ count: needs.length }} />} />
            {urgentCount > 0 && (
              <Chip
                size="small"
                label={<FormattedMessage id="page.locations.urgent.count" values={{ count: urgentCount }} />}
                sx={{
                  fontWeight: 700,
                  bgcolor: alpha(brandColors.coral, 0.16),
                  color: (theme) => theme.palette.mode === 'dark' ? brandColors.coral : brandColors.coralText,
                }}
              />
            )}
          </Box>
        )}
      </Box>
      {distanceInKm !== undefined && (
        <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
          <FormattedNumber value={distanceInKm} style="unit" unit="kilometer" maximumFractionDigits={distanceInKm < 10 ? 1 : 0} />
        </Typography>
      )}
    </ListItemButton>
  )
}

export default LocationListItem;
