import type {FC} from "react";
import React from "react";
import {Box} from "@mui/material";
import {brandColors} from "../../utils/brand-theme";

const boxes = [
  { x: 210, y: 190, scale: 2.3 },
  { x: 70, y: 250, scale: 0.9 },
  { x: 355, y: 240, scale: 1.1 },
];

/** The boxes and the heart of the logo */
const HeroArt: FC = () => (
  <Box component="svg" viewBox="0 0 420 340" aria-hidden sx={{ display: { xs: 'none', md: 'block' }, width: 420, flexShrink: 0 }}>
    {boxes.map(({ x, y, scale }) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
        <path fill={brandColors.pale} d="M0 -24 40 -4 0 16-40 -4z" />
        <path fill={brandColors.teal} d="M-40 -4 0 16V60L-40 40z" />
        <path fill={brandColors.deep} d="M40 -4 0 16V60L40 40z" />
      </g>
    ))}
    <path
      transform="translate(210 75) scale(4.2) translate(-32 -25.75)"
      fill={brandColors.coral}
      d="M32 37C24 31.5 19 27 19 21.5C19 17.5 22 14.5 25.8 14.5C28.5 14.5 30.8 16 32 18.5C33.2 16 35.5 14.5 38.2 14.5C42 14.5 45 17.5 45 21.5C45 27 40 31.5 32 37Z"
    />
  </Box>
);

export default HeroArt;
