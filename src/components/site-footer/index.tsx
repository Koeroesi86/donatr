import type {FC} from "react";
import React from "react";
import {Link as RLink} from "react-router-dom";
import {FormattedMessage, useIntl} from "react-intl";
import {Box, Link, Typography} from "@mui/material";
import {alpha} from "@mui/material/styles";
import GitHubIcon from '@mui/icons-material/GitHub';
import {brandColors} from "../../utils/brand-theme";

const columns = [
  ['needs', 'locations', 'organisations'],
  ['about', 'contact', 'edit'],
];

const linkSx = { color: brandColors.white, display: 'inline-flex', alignItems: 'center', minHeight: 36 };

const SiteFooter: FC = () => {
  const intl = useIntl();

  return (
    <Box component="footer" sx={{ mt: 2, bgcolor: brandColors.deep, color: brandColors.pale }}>
      <Box sx={{ maxWidth: 1280, mx: 'auto', boxSizing: 'border-box', px: { xs: 2, md: 8 }, pt: 5, pb: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', gap: 4, pb: 4 }}>
          <Box sx={{ maxWidth: 440, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1.5 }}>
            <Box component="img" src="/static/images/logo/logo-dark.svg" alt="donatr" sx={{ height: 40 }} />
            <Typography variant="h6" component="p" sx={{ color: brandColors.white }}>
              <FormattedMessage id="site.tagline" />
            </Typography>
            <Typography variant="body2">
              <FormattedMessage id="page.about.donations" />
            </Typography>
          </Box>
          <Box
            component="nav"
            aria-label={intl.formatMessage({ id: 'site.footer.navigation' })}
            sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', alignContent: 'start', columnGap: 6 }}
          >
            {columns.map((pages) => (
              <Box key={pages.join()} component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
                {pages.map((page) => (
                  <li key={page}>
                    <Link component={RLink} to={`/${page}`} underline="hover" sx={{ ...linkSx, fontWeight: 700 }}>
                      <FormattedMessage id={`page.${page}`} />
                    </Link>
                  </li>
                ))}
              </Box>
            ))}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, pt: 2, borderTop: 1, borderColor: alpha(brandColors.pale, 0.25) }}>
          <Link component={RLink} to="/style-guide" variant="body2" underline="hover" sx={linkSx}>
            <FormattedMessage id="page.style-guide" />
          </Link>
          <Link href="https://github.com/Koeroesi86/donatr" target="_blank" rel="noreferrer" title="Github" sx={linkSx}>
            <GitHubIcon />
          </Link>
        </Box>
      </Box>
    </Box>
  );
};

export default SiteFooter;
