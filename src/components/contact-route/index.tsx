import type {FC} from "react";
import React from "react";
import {Link} from "react-router-dom";
import {FormattedMessage, useIntl} from "react-intl";
import {Box, Button, Card, CardContent, Typography} from "@mui/material";
import {styled} from "@mui/material/styles";
import KeyIcon from "@mui/icons-material/VpnKeyOutlined";
import IconTile from "../icon-tile";

const Iframe = styled('iframe')({
  display: 'block',
  margin: '0 auto',
  maxWidth: '100%',
  width: 640,
  minHeight: 1200,
  border: 0,
  opacity: '1 !important',
});

const ContactRoute: FC = () => {
  const intl = useIntl();
  return (
    <Box sx={{ maxWidth: 1280, width: '100%', mx: 'auto', boxSizing: 'border-box', px: { xs: 2, md: 8 }, py: { xs: 3, md: 5 }, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '2.5rem' } }}>
        <FormattedMessage id="page.contact" />
      </Typography>
      <Box sx={{ display: 'grid', gap: 3, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 320px' } }}>
        {/* first in the document: under a form this tall it would not be found on phones */}
        <Card component="aside" variant="outlined" sx={{ gridColumn: { md: 2 }, gridRow: { md: 1 } }}>
          <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1.5 }}>
            <IconTile><KeyIcon /></IconTile>
            <Typography variant="h6" component="h2">
              <FormattedMessage id="page.home.collect.title" />
            </Typography>
            <Typography color="text.secondary">
              <FormattedMessage id="page.home.collect.intro" />
            </Typography>
            <Button component={Link} to="/edit" variant="outlined" sx={{ minHeight: 44 }}>
              <FormattedMessage id="page.home.maintain.edit" />
            </Button>
          </CardContent>
        </Card>
        <Card variant="outlined" sx={{ gridColumn: { md: 1 }, gridRow: { md: 1 } }}>
          <Iframe
            src={intl.formatMessage({ id: 'page.contact.iframe' })}
            title={intl.formatMessage({ id: 'page.contact' })}
            style={{ opacity: 0 }}
          >
            Loading…
          </Iframe>
        </Card>
      </Box>
    </Box>
  );
};

export default ContactRoute;
