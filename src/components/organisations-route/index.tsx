import React, {FC, useState} from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardHeader,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  Link,
  TextField,
  Typography
} from "@mui/material";
import {FormattedMessage, useIntl} from "react-intl";
import {Link as RLink, useSearchParams} from "react-router-dom";
import ClearIcon from "@mui/icons-material/Clear";
import useOrganisations from "../../hooks/useOrganisations";
import useLocations from "../../hooks/useLocations";

const capitalLetters = (value: string) =>
  value
    .split('')
    .filter((a) => a.toUpperCase() === a && a.trim() === a)
    .join('')

// Ignores case and accents, so that "elelmiszer" finds "Élelmiszer"
const toSearchable = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

const OrganisationsRoute: FC = () => {
  const intl = useIntl();
  const organisations = useOrganisations();
  const locations = useLocations();
  const [searchParams, setSearchParams] = useSearchParams();
  const [term, setTerm] = useState<string>(searchParams.get('s') ?? '');
  const matches = organisations.filter(({ name }) => toSearchable(name).includes(toSearchable(term.trim())));
  const search = (value: string) => {
    setTerm(value);
    setSearchParams(value ? { s: value } : {}, { replace: true });
  };
  return (
    <Container maxWidth="lg">
      <Typography variant="h3" sx={{ my: 2 }}>
        <FormattedMessage id="page.organisations" />
      </Typography>
      <TextField
        label={intl.formatMessage({ id: 'input.organisations.search.label' })}
        value={term}
        variant="standard"
        onChange={(e) => search(e.target.value)}
        sx={{ my: 2 }}
        fullWidth
        slotProps={{ input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label={intl.formatMessage({ id: 'input.organisations.search.clear' })}
                onClick={() => search('')}
                edge="end"
              >
                <ClearIcon />
              </IconButton>
            </InputAdornment>
          )
        } }}
      />
      {organisations.length > 0 && matches.length === 0 && (
        <Typography role="status" sx={{ my: 2 }}>
          <FormattedMessage id="page.organisations.search.empty" />
        </Typography>
      )}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-evenly' }}>
        {organisations.length === 0 && (
          <CircularProgress />
        )}
        {matches.map(organisation => (
          <Card
            key={`organisation-${organisation.id}`}
            sx={{
              maxWidth: 345,
              my: 2,
              display: 'flex',
              flexDirection: 'column',
              width: { xs: '100%', sm: '100%', md: '50%', lg: '33%', xl: '33%' },
            }}
          >
            <CardHeader
              title={<Link component={RLink} to={`/organisations/${organisation.id}`}>{organisation.name}</Link>}
              subheader={intl.formatMessage(
                { id: 'page.organisations.locations.count' },
                { count: locations.filter((l) => l.organisationId === organisation.id).length }
              )}
              avatar={<Avatar>{capitalLetters(organisation.name).substring(0, 2)}</Avatar>}
            />
            <CardActions sx={{ justifyContent: 'flex-end' }}>
              <Button component={RLink} to={`/organisations/${organisation.id}`}>
                <FormattedMessage id="page.organisations.more" />
              </Button>
            </CardActions>
          </Card>
        ))}
      </Box>
    </Container>
  )
}

export default OrganisationsRoute;