import React, {FC, FormEvent, useState} from "react";
import {Link as RLink, useNavigate} from "react-router-dom";
import {FormattedMessage, useIntl} from "react-intl";
import {Box, Button, Chip, InputBase, Paper, Typography} from "@mui/material";
import {alpha} from "@mui/material/styles";
import SearchIcon from '@mui/icons-material/Search';
import {brandColors} from "../../utils/brand-theme";
import {needCategories} from "../../utils/need-categories";
import {categoryIcons} from "../need-icon";
import HeroArt from "./hero-art";

const shortcuts = needCategories.filter((category) => category !== 'other');

const HomeHero: FC = () => {
  const intl = useIntl();
  const navigate = useNavigate();
  const [term, setTerm] = useState('');

  const search = (event: FormEvent) => {
    event.preventDefault();
    navigate(term ? `/needs?${new URLSearchParams({ s: term })}` : '/needs');
  };

  return (
    <Box sx={{ bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1), px: { xs: 2, md: 8 }, py: { xs: 4, md: 7 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 6, maxWidth: 1152, mx: 'auto' }}>
        <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '2.25rem', md: '3.5rem' },
              lineHeight: 1.1,
              color: (theme) => theme.palette.mode === 'dark' ? brandColors.pale : brandColors.deep,
            }}
          >
            <FormattedMessage id="site.tagline" />
          </Typography>
          <Typography color="text.secondary" sx={{ fontSize: '1.2rem' }}>
            <FormattedMessage id="page.home.hero" />
          </Typography>
          {/* action and name make the search work before the scripts have loaded */}
          <Paper
            component="form"
            role="search"
            action="/needs"
            onSubmit={search}
            variant="outlined"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, borderRadius: 999, borderWidth: 2, p: 0.5, pl: 2 }}
          >
            <SearchIcon color="action" />
            <InputBase
              name="s"
              type="search"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder={intl.formatMessage({ id: 'page.home.search.placeholder' })}
              slotProps={{ input: { 'aria-label': intl.formatMessage({ id: 'input.needs.search.label' }) } }}
              sx={{ flexGrow: 1, minWidth: 0 }}
            />
            <Button type="submit" variant="contained" sx={{ px: { xs: 2, sm: 3 }, minHeight: 44, flexShrink: 0, whiteSpace: 'nowrap' }}>
              <FormattedMessage id="page.home.donate.action.needs" />
            </Button>
          </Paper>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {shortcuts.map((category) => {
              const Icon = categoryIcons[category];

              return (
                <Chip
                  key={category}
                  component={RLink}
                  to={`/needs?category=${category}`}
                  clickable
                  variant="outlined"
                  icon={<Icon color="primary" />}
                  label={intl.formatMessage({ id: `need.category.${category}` })}
                  sx={{ height: 44, px: 0.75, borderRadius: 999, bgcolor: 'background.paper', fontWeight: 700 }}
                />
              );
            })}
          </Box>
        </Box>
        <HeroArt />
      </Box>
    </Box>
  );
};

export default HomeHero;
