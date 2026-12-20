import React, {FC, PropsWithChildren} from "react";
import {useIntl} from "react-intl";
import {Box, Divider, IconButton, List, ListItemButton, ListItemIcon, ListItemText, useTheme} from "@mui/material";
import {Link, useMatch, useResolvedPath} from "react-router-dom";
import HomeIcon from '@mui/icons-material/Home';
import CorporateFareIcon from '@mui/icons-material/CorporateFare';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ListIcon from '@mui/icons-material/List';
import EditIcon from '@mui/icons-material/Edit';
import ContactPageIcon from '@mui/icons-material/EmailOutlined';
import InfoIcon from '@mui/icons-material/InfoOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Brightness7Icon from "@mui/icons-material/Brightness7";
import Brightness4Icon from "@mui/icons-material/Brightness4";

interface RouteLinkProps {
  to: string;
  translation: string;
  onClick: () => void | Promise<void>;
}
const RouteLink: FC<PropsWithChildren<RouteLinkProps>> = ({ children, onClick, to, translation }) => {
  const intl = useIntl();
  const resolved = useResolvedPath(to);
  // the home page would otherwise be marked everywhere
  const match = useMatch({ path: resolved.pathname, end: to === '/' });

  return (
    <ListItemButton component={Link} to={to} selected={!!match} aria-current={match ? 'page' : undefined}
      sx={{ mx: 1, pr: 4, borderRadius: 999, '& .MuiListItemText-primary': { fontWeight: 700 }, '&.Mui-selected, &.Mui-selected .MuiListItemIcon-root': { color: 'primary.main' } }}
      onClick={onClick}>
      <ListItemIcon>
        {children}
      </ListItemIcon>
      <ListItemText primary={intl.formatMessage({ id: translation })} />
    </ListItemButton>
  )
}

interface SidebarContentsProps {
  onClose: () => void;
  toggleThemeMode: () => void;
}

const SidebarContents: FC<SidebarContentsProps> = ({ onClose, toggleThemeMode }) => {
  const theme = useTheme();
  const intl = useIntl();
  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          padding: theme.spacing(0, 1),
          ...theme.mixins.toolbar,
          justifyContent: 'space-between',
        }}
      >
        <Box
          component="img"
          src={`/static/images/logo/${theme.palette.mode === 'dark' ? 'logo-dark' : 'logo'}.svg`}
          alt="donatr"
          sx={{ height: 32, ml: 1, mr: 'auto' }}
        />
        <IconButton
          onClick={toggleThemeMode}
          color="inherit"
          aria-label={intl.formatMessage({ id: 'theme.toggle' })}
        >
          {theme.palette.mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
        </IconButton>
        <IconButton onClick={onClose} aria-label={intl.formatMessage({ id: 'input.close' })}>
          {theme.direction === 'ltr' ? <ChevronLeftIcon /> : <ChevronRightIcon />}
        </IconButton>
      </Box>
      <Divider />
      <List component="nav" aria-label="main public">
        <RouteLink to="/" translation="page.home" onClick={onClose}>
          <HomeIcon />
        </RouteLink>
        <RouteLink to="/organisations" translation="page.organisations" onClick={onClose}>
          <CorporateFareIcon />
        </RouteLink>
        <RouteLink to="/locations" translation="page.locations" onClick={onClose}>
          <LocationOnIcon />
        </RouteLink>
        <RouteLink to="/needs" translation="page.needs" onClick={onClose}>
          <ListIcon />
        </RouteLink>
        <RouteLink to="/contact" translation="page.contact" onClick={onClose}>
          <ContactPageIcon />
        </RouteLink>
        <RouteLink to="/about" translation="page.about" onClick={onClose}>
          <InfoIcon />
        </RouteLink>
      </List>
      <Divider />
      <List component="nav" aria-label="secondary protected">
        <RouteLink to="/edit" translation="page.edit" onClick={onClose}>
          <EditIcon />
        </RouteLink>
      </List>
    </Box>
  );
};

export default SidebarContents;
