import type {FC} from "react";
import React from "react";
import {FormattedMessage} from "react-intl";
import {Chip} from "@mui/material";
import {urgentSx} from "../../utils/brand-theme";

const UrgentChip: FC = () => (
  <Chip size="small" label={<FormattedMessage id="input.need.urgent" />} sx={{ fontWeight: 700, ...urgentSx }} />
);

export default UrgentChip;
