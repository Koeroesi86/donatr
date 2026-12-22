import type {FC} from "react";
import React from "react";
import {FormattedMessage, useIntl} from "react-intl";
import {Box, Button, Chip, Container, Typography, useTheme} from "@mui/material";
import {brandColors} from "../../utils/brand-theme";
import {needCategories} from "../../utils/need-categories";
import {categoryIcons} from "../need-icon";
import NeedCard from "../need-card";

const swatches = ['deep', 'teal', 'tealLight', 'mint', 'pale', 'coral', 'coralText', 'ink', 'muted', 'line', 'mist'] as const;

const typeScale = ['h2', 'h4', 'h6', 'body1', 'body2'] as const;

const rules = ['box', 'heart', 'rounded', 'contrast'];

const Section: FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <Box component="section">
    <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
      <FormattedMessage id={`page.style-guide.${id}`} />
    </Typography>
    {children}
  </Box>
);

const StyleGuideRoute: FC = () => {
  const intl = useIntl();
  const theme = useTheme();
  const logo = theme.palette.mode === 'dark' ? 'logo-dark' : 'logo';
  const row = { display: 'flex', flexWrap: 'wrap', gap: 2 };

  return (
    <Container maxWidth="lg" sx={{ display: 'flex', flexDirection: 'column', gap: 5, py: 5 }}>
      <Box component="img" src={`/static/images/logo/${logo}.svg`} alt="donatr" sx={{ height: 72, alignSelf: 'flex-start' }} />
      <Typography variant="h3" component="h1">
        <FormattedMessage id="page.style-guide" />
      </Typography>
      <Section id="colors">
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 2 }}>
          {swatches.map((name) => (
            <Box key={name}>
              <Box sx={{ height: 96, borderRadius: '14px', border: 1, borderColor: 'divider', bgcolor: brandColors[name] }} />
              <Typography sx={{ fontWeight: 800 }}>{name}</Typography>
              <Typography variant="body2" color="text.secondary">{brandColors[name]}</Typography>
            </Box>
          ))}
        </Box>
      </Section>
      <Section id="typography">
        {typeScale.map((variant) => (
          <Typography key={variant} variant={variant} component="p">
            {`${variant}: `}
            <FormattedMessage id="site.tagline" />
          </Typography>
        ))}
      </Section>
      <Section id="buttons">
        <Box sx={row}>
          <Button variant="contained">
            <FormattedMessage id="page.home.donate.action.needs" />
          </Button>
          <Button variant="contained" color="secondary">
            <FormattedMessage id="page.home.donate.action.locations" />
          </Button>
          <Button variant="outlined">
            <FormattedMessage id="page.home.maintain.contact" />
          </Button>
        </Box>
      </Section>
      <Section id="chips">
        <Box sx={row}>
          {needCategories.map((category) => {
            const Icon = categoryIcons[category];

            return (
              <Chip key={category} icon={<Icon />} label={intl.formatMessage({ id: `need.category.${category}` })} />
            );
          })}
        </Box>
      </Section>
      <Section id="cards">
        <Box sx={{ maxWidth: 560 }}>
          <NeedCard
            name={intl.formatMessage({ id: 'page.style-guide.sample.need' })}
            category="food"
            place={intl.formatMessage({ id: 'page.style-guide.sample.place' })}
            to="/needs"
            urgent
          />
        </Box>
      </Section>
      <Section id="rules">
        {rules.map((rule) => (
          <Typography key={rule} sx={{ mb: 1 }}>
            <FormattedMessage id={`page.style-guide.rule.${rule}`} />
          </Typography>
        ))}
      </Section>
    </Container>
  );
};

export default StyleGuideRoute;
