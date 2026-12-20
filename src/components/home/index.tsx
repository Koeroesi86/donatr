import React, {FC, Fragment} from "react";
import {FormattedMessage} from "react-intl";
import {Link} from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Container,
  Typography,
  useTheme
} from "@mui/material";
import {alpha} from '@mui/material/styles';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CorporateFareIcon from '@mui/icons-material/CorporateFare';
import ListIcon from '@mui/icons-material/List';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import TranslateIcon from '@mui/icons-material/Translate';

const align: 'left' | 'center' | 'right' = 'center';

const relations = [
  { id: 'organisation', Icon: CorporateFareIcon },
  { id: 'location', Icon: LocationOnIcon },
  { id: 'need', Icon: ListIcon },
];

const donorPaths = ['needs', 'locations', 'organisations'];

const accessTypes = [
  { id: 'locations', Icon: LocationOnIcon },
  { id: 'organisations', Icon: CorporateFareIcon },
  { id: 'translations', Icon: TranslateIcon },
];

const Home: FC = () => {
  const theme = useTheme();
  return (
    <>
      <Box sx={{
        background: 'url(/static/images/site_cover.jpg) center center no-repeat',
        backgroundSize: 'cover',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: { xs: 300, sm: 400, md: 400, lg: 400, xl: 400 },
        boxShadow: 1,
      }}>
        <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Card sx={{
            backgroundColor: alpha(theme.palette.background.default, 0.4),
            backdropFilter: 'blur(2px)',
          }}>
            <CardContent>
              <Typography variant="h2" component="h1" sx={{ my: 2 }} align={align}>
                <FormattedMessage id="site.name" />
              </Typography>
              <Typography variant="body1" align={align}>
                <FormattedMessage id="page.home.hero" />
              </Typography>
            </CardContent>
          </Card>
        </Container>
      </Box>
      <Container maxWidth="lg">
        <Typography variant="h3" component="h2" sx={{ mt: 4, mb: 2 }} align={align}>
          <FormattedMessage id="page.home.donate.title" />
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }} align={align}>
          <FormattedMessage id="page.home.donate.intro" />
        </Typography>
        <Box sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'center', md: 'stretch' },
          justifyContent: 'center',
          gap: 2,
        }}>
          {relations.map(({ id, Icon }, index) => (
            <Fragment key={id}>
              {index > 0 && (
                <ArrowForwardIcon
                  aria-hidden
                  color="action"
                  sx={{ alignSelf: 'center', transform: { xs: 'rotate(90deg)', md: 'none' } }}
                />
              )}
              <Box sx={{ maxWidth: 280, textAlign: align }}>
                <Icon color="primary" fontSize="large" />
                <Typography variant="h6" component="h3">
                  <FormattedMessage id={`page.home.relation.title.${id}`} />
                </Typography>
                <Typography variant="body2">
                  <FormattedMessage id={`page.home.relation.intro.${id}`} />
                </Typography>
              </Box>
            </Fragment>
          ))}
        </Box>
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-evenly',
          flexWrap: 'wrap',
          mt: 2,
        }}>
          {donorPaths.map((id) => (
            <Card key={id} sx={{ maxWidth: 345, my: 2 }}>
              <CardActionArea
                component={Link}
                to={`/${id}`}
                sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}
              >
                <CardMedia component="img" image={`/static/images/${id}_thumbnail.jpg`} alt="" sx={{ minHeight: 190 }} />
                <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                  <Typography variant="h5" component="h3" sx={{ mb: 2 }}>
                    <FormattedMessage id={`page.home.donate.title.${id}`} />
                  </Typography>
                  <Typography variant="body2" sx={{ flexGrow: 1, mb: 2 }}>
                    <FormattedMessage id={`page.home.donate.intro.${id}`} />
                  </Typography>
                  <Typography variant="button" color="primary">
                    <FormattedMessage id={`page.home.donate.action.${id}`} />
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Box>
        <Box component="section" sx={{ mt: 4, pt: 3, borderTop: 1, borderColor: 'divider' }}>
          <Typography variant="h4" component="h2" sx={{ mb: 2 }} align={align}>
            <FormattedMessage id="page.home.maintain.title" />
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }} align={align}>
            <FormattedMessage id="page.home.maintain.intro" />
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 2 }}>
            {accessTypes.map(({ id, Icon }) => (
              <Card key={id} variant="outlined" sx={{ maxWidth: 345 }}>
                <CardContent>
                  <Icon color="action" />
                  <Typography variant="h6" component="h3" sx={{ mb: 1 }}>
                    <FormattedMessage id={`page.home.edit.title.${id}`} />
                  </Typography>
                  <Typography variant="body2">
                    <FormattedMessage id={`page.home.edit.intro.${id}`} />
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 2, mt: 2 }}>
            <Button component={Link} to="/contact" variant="contained">
              <FormattedMessage id="page.home.maintain.contact" />
            </Button>
            <Button component={Link} to="/edit" variant="outlined">
              <FormattedMessage id="page.home.maintain.edit" />
            </Button>
          </Box>
        </Box>
      </Container>
    </>
  )
};

export default Home;
