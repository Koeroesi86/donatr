import type {FC, PropsWithChildren} from "react";
import React from "react";
import {Box} from "@mui/material";
import {alpha} from "@mui/material/styles";

/** The rounded square an icon sits in */
const IconTile: FC<PropsWithChildren> = ({ children }) => (
  <Box sx={{
    flexShrink: 0,
    width: 44,
    height: 44,
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'primary.main',
    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
  }}>
    {children}
  </Box>
);

export default IconTile;
