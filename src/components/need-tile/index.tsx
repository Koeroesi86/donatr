import type {FC} from "react";
import React from "react";
import {Box} from "@mui/material";
import {urgentSx} from "../../utils/brand-theme";
import type {NeedCategory} from "../../utils/need-categories";
import IconTile from "../icon-tile";
import NeedIcon from "../need-icon";

/** The category icon of a need, in coral while it is urgent */
const NeedTile: FC<{ category?: NeedCategory; urgent?: boolean }> = ({ category, urgent }) => urgent ? (
  <Box sx={{
    flexShrink: 0,
    width: 44,
    height: 44,
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    ...urgentSx,
  }}>
    <NeedIcon category={category} />
  </Box>
) : (
  <IconTile>
    <NeedIcon category={category} />
  </IconTile>
);

export default NeedTile;
