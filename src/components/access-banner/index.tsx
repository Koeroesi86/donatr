import type {FC} from "react";
import React from "react";
import {Box, Button, Card, CardContent, Typography} from "@mui/material";
import KeyIcon from "@mui/icons-material/Key";
import {FormattedMessage} from "react-intl";
import {useNavigate} from "react-router-dom";
import type {Access} from "../../types";
import IconTile from "../icon-tile";

/** What the code in use gives access to */
const describeAccess = (access: Access) => {
  if ('all' in access && access.all) {return 'page.home.edit.intro.full';}
  if ('organisationIds' in access && access.organisationIds.length) {return 'page.home.edit.intro.organisations';}
  if ('locationIds' in access && access.locationIds.length) {return 'page.home.edit.intro.locations';}
  return undefined;
};

const AccessBanner: FC<{ access: Access }> = ({ access }) => {
  const navigate = useNavigate();
  const description = describeAccess(access);

  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.75 }}>
        <IconTile>
          <KeyIcon />
        </IconTile>
        <Box sx={{ flex: '1 1 220px', minWidth: 0 }}>
          <Typography sx={{ fontWeight: 800 }}>
            <FormattedMessage id="page.edit.signed-in" />
          </Typography>
          {description && (
            <Typography variant="body2" color="text.secondary">
              <FormattedMessage id={description} />
            </Typography>
          )}
        </Box>
        <Button variant="outlined" onClick={() => navigate('/edit', { state: { signedOut: true } })}>
          <FormattedMessage id="page.edit.sign-out" />
        </Button>
      </CardContent>
    </Card>
  );
};

export default AccessBanner;
