import type {FC} from "react";
import React from "react";
import {brandColors} from "../../utils/brand-theme";

const SsrIcons: FC<{ publicUrl: string }> = ({ publicUrl }) => (
  <>
    <meta name="theme-color" content={brandColors.teal}/>
    <link rel="icon" href={`${publicUrl}favicon.ico`} sizes="48x48"/>
    <link rel="icon" href={`${publicUrl}static/images/logo/icon.svg`} type="image/svg+xml"/>
    <link rel="apple-touch-icon" href={`${publicUrl}static/images/logo/apple-touch-icon.png`}/>
  </>
);

export default SsrIcons;
