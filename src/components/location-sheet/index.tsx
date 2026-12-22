import type {FC} from "react";
import React from "react";
import {Link as RLink} from "react-router-dom";
import {FormattedMessage, FormattedNumber, useIntl} from "react-intl";
import {Box, Button, IconButton, Link, Typography} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import type {LocationResource, Need} from "../../types";
import NeedCounts from "../need-counts";

interface LocationSheetProps {
  location: LocationResource;
  organisationName?: string;
  needs: Need[];
  distanceInKm?: number;
  onClose: () => void;
}

/** The place picked on the map, shown below it on narrow screens */
const LocationSheet: FC<LocationSheetProps> = ({ location, organisationName, needs, distanceInKm, onClose }) => {
  const intl = useIntl();

  return (
    <Box component="section" sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="h6" component="h2">
            <Link component={RLink} to={`/locations/${location.id}`} color="inherit">{location.name}</Link>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {organisationName}
            {distanceInKm !== undefined && (
              <>
                {' · '}
                <FormattedNumber value={distanceInKm} style="unit" unit="kilometer" maximumFractionDigits={distanceInKm < 10 ? 1 : 0} />
              </>
            )}
          </Typography>
          <NeedCounts needs={needs} />
        </Box>
        <IconButton aria-label={intl.formatMessage({ id: 'input.close' })} onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      {location.location && (
        <Button
          variant="contained"
          endIcon={<ArrowForwardIcon />}
          href={`https://www.google.com/maps/dir/?api=1&destination=${location.location.lat},${location.location.lng}`}
          target="_blank"
          rel="noopener"
          sx={{ minHeight: 44 }}
        >
          <FormattedMessage id="page.location.directions" />
        </Button>
      )}
    </Box>
  );
};

export default LocationSheet;
