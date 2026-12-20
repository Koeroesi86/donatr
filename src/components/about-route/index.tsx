import React, {FC} from "react";
import {FormattedMessage} from "react-intl";
import {Container, Link, Typography} from "@mui/material";

const AboutRoute: FC = () => (
  <Container maxWidth="lg">
    <Typography variant="h3" sx={{ my: 2 }}>
      <FormattedMessage id="page.about" />
    </Typography>
    <Typography variant="body1" sx={{ mb: 2 }}>
      <FormattedMessage id="page.about.maintainer" />
    </Typography>
    <Typography variant="body1" sx={{ mb: 2 }}>
      <FormattedMessage id="page.about.donations" />
    </Typography>
    <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
      <FormattedMessage id="page.about.support.title" />
    </Typography>
    <Typography variant="body1" sx={{ mb: 2 }}>
      <FormattedMessage id="page.about.support.intro" />
    </Typography>
    <Link href="https://github.com/sponsors/Koeroesi86" target="_blank" rel="noreferrer">
      <FormattedMessage id="page.about.support.link" />
    </Link>
  </Container>
);

export default AboutRoute;
