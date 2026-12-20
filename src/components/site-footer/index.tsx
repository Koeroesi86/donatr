import React, {FC} from "react";
import {Link as RLink} from "react-router-dom";
import {FormattedMessage} from "react-intl";
import {Box, Link, Typography} from "@mui/material";
import GitHubIcon from '@mui/icons-material/GitHub';
import {brandColors} from "../../utils/brand-theme";

const SiteFooter: FC = () => (
  <Box
    component="footer"
    sx={{
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 3,
      px: { xs: 2, md: 8 },
      mt: 2,
      py: 4,
      bgcolor: brandColors.deep,
      color: brandColors.pale,
    }}
  >
    <Box component="img" src="/static/images/logo/logo-dark.svg" alt="donatr" sx={{ height: 40 }} />
    <Typography variant="body2" sx={{ maxWidth: 560 }}>
      <FormattedMessage id="page.about.donations" />
    </Typography>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Link component={RLink} to="/style-guide" sx={{ color: brandColors.white }}>
        <FormattedMessage id="page.style-guide" />
      </Link>
      <Link href="https://github.com/Koeroesi86/donatr" target="_blank" title="Github" sx={{ color: brandColors.white, display: 'flex' }}>
        <GitHubIcon />
      </Link>
    </Box>
  </Box>
);

export default SiteFooter;
