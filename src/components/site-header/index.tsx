import React, {FC, ReactNode} from "react";
import {Link as RLink, useMatch, useResolvedPath} from "react-router-dom";
import {FormattedMessage, useIntl} from "react-intl";
import {AppBar, Box, Button, IconButton, Toolbar, useTheme} from "@mui/material";
import {alpha} from "@mui/material/styles";
import MenuIcon from '@mui/icons-material/Menu';
import KeyIcon from '@mui/icons-material/VpnKeyOutlined';
import Brightness7Icon from "@mui/icons-material/Brightness7";
import Brightness4Icon from "@mui/icons-material/Brightness4";

const navigation = ['needs', 'locations', 'organisations', 'contact', 'about'];

const NavLink: FC<{ id: string }> = ({ id }) => {
  const resolved = useResolvedPath(`/${id}`);
  // the page of a single location or organisation belongs to its list
  const match = useMatch({path: resolved.pathname, end: false});

  return (
    <Button
      component={RLink}
      to={`/${id}`}
      color="inherit"
      aria-current={match ? 'page' : undefined}
      sx={{
        px: 1.75,
        minHeight: 40,
        whiteSpace: 'nowrap',
        bgcolor: match ? (theme) => alpha(theme.palette.primary.main, 0.14) : 'transparent',
        '&:hover': { color: 'primary.main', bgcolor: (theme) => alpha(theme.palette.primary.main, match ? 0.2 : 0.08) },
      }}
    >
      <FormattedMessage id={`page.${id}`} />
    </Button>
  );
};

interface SiteHeaderProps {
  onMenuClick: () => void;
  onToggleMode: () => void;
  localeDropdown: ReactNode;
}

const SiteHeader: FC<SiteHeaderProps> = ({ onMenuClick, onToggleMode, localeDropdown }) => {
  const theme = useTheme();
  const intl = useIntl();
  const logo = theme.palette.mode === 'dark' ? 'logo-dark' : 'logo';

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="inherit"
      sx={{ bgcolor: 'background.paper', backgroundImage: 'none', boxShadow: `inset 0 -1px 0 ${theme.palette.divider}` }}
    >
      {/* as wide as the pages, so the logo and the buttons line up with their content */}
      <Toolbar disableGutters sx={{ gap: 1, width: '100%', maxWidth: 1280, mx: 'auto', boxSizing: 'border-box', px: { xs: 2, md: 8 } }}>
        <IconButton
          size="large"
          edge="start"
          color="inherit"
          aria-label="menu"
          sx={{ display: { lg: 'none' } }}
          onClick={onMenuClick}
        >
          <MenuIcon />
        </IconButton>
        <Box component={RLink} to="/" sx={{ display: 'flex', mr: { lg: 3 } }}>
          <Box
            component="img"
            src={`/static/images/logo/${logo}.svg`}
            alt="donatr"
            sx={{ height: { xs: 32, md: 40 } }}
          />
        </Box>
        <Box component="nav" sx={{ flexGrow: 1, display: 'flex', gap: 0.5 }}>
          <Box sx={{ display: { xs: 'none', lg: 'contents' } }}>
            {navigation.map((id) => <NavLink key={id} id={id} />)}
          </Box>
        </Box>
        {/* the display settings share one pill, so they read as a set next to the Edit action */}
        <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, gap: 0.25, height: 40, boxSizing: 'border-box', p: 0.375, border: 1, borderColor: 'divider', borderRadius: 999 }}>
          <IconButton
            size="small"
            onClick={onToggleMode}
            color="inherit"
            aria-label={intl.formatMessage({ id: 'theme.toggle' })}
            sx={{ display: { xs: 'none', lg: 'inline-flex' }, width: 32, height: 32 }}
          >
            {theme.palette.mode === 'dark' ? <Brightness7Icon fontSize="small" /> : <Brightness4Icon fontSize="small" />}
          </IconButton>
          {localeDropdown}
        </Box>
        <Button
          component={RLink}
          to="/edit"
          variant="contained"
          disableElevation
          startIcon={<KeyIcon />}
          sx={{ display: { xs: 'none', lg: 'inline-flex' }, height: 40, px: 2.5, ml: 0.5, whiteSpace: 'nowrap' }}
        >
          <FormattedMessage id="page.edit" />
        </Button>
      </Toolbar>
    </AppBar>
  );
};

export default SiteHeader;
