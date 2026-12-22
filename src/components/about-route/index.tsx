import type {FC} from "react";
import React from "react";
import {FormattedMessage} from "react-intl";
import {Box, Button, Card, CardContent, Typography} from "@mui/material";
import CodeIcon from "@mui/icons-material/Code";
import FavoriteIcon from "@mui/icons-material/Favorite";
import GitHubIcon from "@mui/icons-material/GitHub";
import VolunteerActivismIcon from "@mui/icons-material/VolunteerActivismOutlined";
import IconTile from "../icon-tile";

const cardContentSx = { height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1.5, p: 3.5 };

const AboutRoute: FC = () => (
  <Box sx={{ maxWidth: 1280, width: '100%', mx: 'auto', boxSizing: 'border-box', px: { xs: 2, md: 8 }, py: { xs: 3, md: 5 }, display: 'flex', flexDirection: 'column', gap: 3 }}>
    <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '2.5rem' } }}>
      <FormattedMessage id="page.about" />
    </Typography>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
      <Card variant="outlined">
        <CardContent sx={cardContentSx}>
          <IconTile><CodeIcon /></IconTile>
          <Typography sx={{ flexGrow: 1 }}>
            <FormattedMessage id="page.about.maintainer" />
          </Typography>
          <Button
            variant="outlined"
            startIcon={<GitHubIcon />}
            href="https://github.com/Koeroesi86/donatr"
            target="_blank"
            rel="noreferrer"
            sx={{ minHeight: 44 }}
          >
            GitHub
          </Button>
        </CardContent>
      </Card>
      <Card variant="outlined">
        <CardContent sx={cardContentSx}>
          <IconTile><VolunteerActivismIcon /></IconTile>
          <Typography>
            <FormattedMessage id="page.about.donations" />
          </Typography>
        </CardContent>
      </Card>
    </Box>
    <Card component="section" variant="outlined">
      <CardContent sx={{ p: 3.5, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1.5 }}>
        <Typography variant="h5" component="h2">
          <FormattedMessage id="page.about.support.title" />
        </Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 720 }}>
          <FormattedMessage id="page.about.support.intro" />
        </Typography>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<FavoriteIcon />}
          href="https://github.com/sponsors/Koeroesi86"
          target="_blank"
          rel="noreferrer"
          sx={{ minHeight: 44 }}
        >
          <FormattedMessage id="page.about.support.link" />
        </Button>
      </CardContent>
    </Card>
  </Box>
);

export default AboutRoute;
