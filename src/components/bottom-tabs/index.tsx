import type {FC} from "react";
import React from "react";
import {Link as RLink, useLocation} from "react-router-dom";
import {useIntl} from "react-intl";
import {BottomNavigation, BottomNavigationAction, Paper} from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import FavoriteIcon from "@mui/icons-material/Favorite";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CorporateFareIcon from "@mui/icons-material/CorporateFare";

export const bottomTabsHeight = 64;

const tabs = [
  { to: '/', label: 'page.home', Icon: HomeIcon },
  { to: '/needs', label: 'page.needs', Icon: FavoriteIcon },
  { to: '/locations', label: 'page.locations', Icon: LocationOnIcon },
  { to: '/organisations', label: 'page.organisations', Icon: CorporateFareIcon },
];

/** The main pages within reach of a thumb, on narrow screens only */
const BottomTabs: FC = () => {
  const intl = useIntl();
  const { pathname } = useLocation();
  // the page of a single location or organisation belongs to the tab of its list
  const section = `/${pathname.split('/')[1]}`;

  return (
    <Paper
      component="nav"
      square
      elevation={0}
      sx={{
        display: { md: 'none' },
        position: 'sticky',
        bottom: 0,
        // above the panes and controls of the map
        zIndex: 'appBar',
        borderTop: 1,
        borderColor: 'divider',
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      <BottomNavigation showLabels value={section} sx={{ height: bottomTabsHeight, bgcolor: 'transparent' }}>
        {tabs.map(({ to, label, Icon }) => (
          <BottomNavigationAction
            key={to}
            component={RLink}
            to={to}
            value={to}
            aria-current={section === to ? 'page' : undefined}
            label={intl.formatMessage({ id: label })}
            icon={<Icon />}
            sx={{ minWidth: 0, px: 0.5, fontWeight: 700, lineHeight: 1.15, textAlign: 'center' }}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
};

export default BottomTabs;
