import type {FC} from "react";
import React from "react";
import {FormattedMessage} from "react-intl";
import {Box, Chip} from "@mui/material";
import type {Need} from "../../types";
import {urgentSx} from "../../utils/brand-theme";
import {isUrgent} from "../../utils/urgency";

/** How many needs a place has, and how many of them are urgent */
const NeedCounts: FC<{ needs: Need[] }> = ({ needs }) => {
  const urgentCount = needs.filter(isUrgent).length;

  if (!needs.length) {
    return undefined;
  }

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.75 }}>
      <Chip size="small" label={<FormattedMessage id="page.locations.needs.count" values={{ count: needs.length }} />} />
      {urgentCount > 0 && (
        <Chip
          size="small"
          label={<FormattedMessage id="page.locations.urgent.count" values={{ count: urgentCount }} />}
          sx={{ fontWeight: 700, ...urgentSx }}
        />
      )}
    </Box>
  );
};

export default NeedCounts;
