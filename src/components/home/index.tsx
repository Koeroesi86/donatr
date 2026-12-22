import type {FC} from "react";
import React from "react";
import {FormattedMessage} from "react-intl";
import {Link} from "react-router-dom";
import {Box, Button, Card, CardActionArea, CardContent, Container, Divider, Typography} from "@mui/material";
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CorporateFareIcon from '@mui/icons-material/CorporateFare';
import FavoriteIcon from '@mui/icons-material/FavoriteBorder';
import Inventory2Icon from '@mui/icons-material/Inventory2Outlined';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import TranslateIcon from '@mui/icons-material/Translate';
import HomeHero from "../home-hero";
import HomeUrgentNeeds from "../home-urgent-needs";
import IconTile from "../icon-tile";

const relations = [
  { id: 'organisation', Icon: CorporateFareIcon },
  { id: 'location', Icon: LocationOnIcon },
  { id: 'need', Icon: FavoriteIcon },
];

const donorPaths = [
  { id: 'needs', Icon: Inventory2Icon },
  { id: 'locations', Icon: LocationOnIcon },
  { id: 'organisations', Icon: CorporateFareIcon },
];

const accessTypes = [
  { id: 'locations', Icon: LocationOnIcon },
  { id: 'organisations', Icon: CorporateFareIcon },
  { id: 'full', Icon: AdminPanelSettingsIcon },
  { id: 'translations', Icon: TranslateIcon },
];

const sectionTitle = { fontSize: '1.75rem', mb: 2 };

const Home: FC = () => (
  <>
    <HomeHero />
    <Container maxWidth="lg" sx={{ display: 'flex', flexDirection: 'column', gap: 6, py: 6 }}>
      <HomeUrgentNeeds />
      <Box component="section">
        <Typography variant="h4" component="h2" sx={sectionTitle}>
          <FormattedMessage id="page.home.help.title" />
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 2 }}>
          {donorPaths.map(({ id, Icon }) => (
            <Card key={id} variant="outlined">
              <CardActionArea
                component={Link}
                to={`/${id}`}
                sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1.5, p: 2.5 }}
              >
                <IconTile><Icon /></IconTile>
                <Typography variant="h6" component="h3">
                  <FormattedMessage id={`page.home.donate.title.${id}`} />
                </Typography>
                <Typography color="text.secondary" sx={{ flexGrow: 1 }}>
                  <FormattedMessage id={`page.home.donate.intro.${id}`} />
                </Typography>
                <Typography variant="button" color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <FormattedMessage id={`page.home.donate.action.${id}`} />
                  <ArrowForwardIcon fontSize="small" />
                </Typography>
              </CardActionArea>
            </Card>
          ))}
        </Box>
      </Box>
      <Card component="section" variant="outlined">
        <CardContent sx={{ p: 3.5 }}>
          <Typography variant="h5" component="h2" sx={{ mb: 0.5 }}>
            <FormattedMessage id="page.home.relation.heading" />
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 2.5 }}>
            <FormattedMessage id="page.home.donate.intro" />
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
            {relations.map(({ id, Icon }) => (
              <Box key={id} sx={{ flex: 1, display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                <IconTile><Icon /></IconTile>
                <Box>
                  <Typography component="h3" sx={{ fontWeight: 800 }}>
                    <FormattedMessage id={`page.home.relation.title.${id}`} />
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <FormattedMessage id={`page.home.relation.intro.${id}`} />
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>
      <Card component="section" variant="outlined">
        <CardContent sx={{ p: 3.5 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h5" component="h2">
                <FormattedMessage id="page.home.collect.title" />
              </Typography>
              <Typography color="text.secondary">
                <FormattedMessage id="page.home.collect.intro" />
              </Typography>
            </Box>
            <Button component={Link} to="/contact" variant="contained" sx={{ minHeight: 44 }}>
              <FormattedMessage id="page.home.maintain.contact" />
            </Button>
            <Button component={Link} to="/edit" variant="outlined" sx={{ minHeight: 44, borderWidth: 2 }}>
              <FormattedMessage id="page.home.maintain.edit" />
            </Button>
          </Box>
          <Divider sx={{ my: 3 }} />
          <Typography component="h3" sx={{ fontWeight: 800, mb: 2 }}>
            <FormattedMessage id="page.home.edit.heading" />
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 3 }}>
            {accessTypes.map(({ id, Icon }) => (
              <Box key={id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                <IconTile><Icon /></IconTile>
                <Box>
                  <Typography component="h4" sx={{ fontWeight: 800 }}>
                    <FormattedMessage id={`page.home.edit.title.${id}`} />
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <FormattedMessage id={`page.home.edit.intro.${id}`} />
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>
    </Container>
  </>
);

export default Home;
