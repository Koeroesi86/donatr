import type {FC} from "react";
import React, { useId} from "react";
import type { SvgIconProps} from "@mui/material";
import {Box, SvgIcon, useTheme} from "@mui/material";

const rayAngles = [0, 45, 90, 135, 180, 225, 270, 315];

const morph = {
  transformOrigin: '12px 12px',
  transition: 'transform .45s cubic-bezier(.34, 1.56, .64, 1), opacity .3s',
  '@media (prefers-reduced-motion: reduce)': {transition: 'none'},
};

/**
 * Shows the mode a theme toggle switches to: a crescent moon on light pages, a sun on dark ones.
 * Both are one drawing, so switching turns one into the other.
 */
const ThemeModeIcon: FC<SvgIconProps> = (props) => {
  const {palette} = useTheme();
  // the header and the menu each draw one, and their masks must not share an id
  const maskId = useId();
  const sun = palette.mode === 'dark';
  const color = sun ? palette.secondary.main : palette.primary.main;

  return (
    <SvgIcon {...props} data-icon={sun ? 'sun' : 'moon'}>
      <mask id={maskId}>
        <rect width="24" height="24" fill="white" />
        {/* bites the crescent out of the disc, and moves out of the way of the sun */}
        <Box component="circle" cx="17" cy="7" r="7" fill="black" sx={{...morph, transform: sun ? 'translate(9px, -9px)' : 'none'}} />
      </mask>
      <g mask={`url(#${maskId})`}>
        <Box component="circle" cx="12" cy="12" r="9.5" fill={color} sx={{...morph, transform: sun ? 'scale(.55)' : 'none'}} />
      </g>
      <Box
        component="g"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        sx={{...morph, opacity: sun ? 1 : 0, transform: sun ? 'none' : 'rotate(-90deg) scale(.4)'}}
      >
        {rayAngles.map((angle) => <line key={angle} x1="12" y1="1.5" x2="12" y2="3.5" transform={`rotate(${angle} 12 12)`} />)}
      </Box>
      {/* a twinkle in the coral of the logo's heart */}
      <Box
        component="path"
        d="M18 2.5c.4 2.5 1 3.1 3.5 3.5-2.5.4-3.1 1-3.5 3.5-.4-2.5-1-3.1-3.5-3.5 2.5-.4 3.1-1 3.5-3.5z"
        fill={palette.secondary.main}
        sx={{...morph, transformOrigin: '18px 6px', opacity: sun ? 0 : 1, transform: sun ? 'scale(0)' : 'none'}}
      />
    </SvgIcon>
  );
};

export default ThemeModeIcon;
