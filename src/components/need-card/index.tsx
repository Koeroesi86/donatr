import React, {FC} from "react";
import {Link as RLink} from "react-router-dom";
import {FormattedMessage} from "react-intl";
import {Box, Card, CardActionArea, Chip, Typography} from "@mui/material";
import {alpha} from "@mui/material/styles";
import {brandColors} from "../../utils/brand-theme";
import {NeedCategory} from "../../utils/need-categories";
import NeedIcon from "../need-icon";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

interface NeedCardProps {
  name: string;
  category?: NeedCategory;
  place: string;
  to: string;
}

/** An urgent need with the place asking for it */
const NeedCard: FC<NeedCardProps> = ({ name, category, place, to }) => (
  <Card variant="outlined">
    <CardActionArea component={RLink} to={to} sx={{ display: 'flex', justifyContent: 'flex-start', gap: 1.5, p: 1.75 }}>
      <Box sx={{
        flexShrink: 0,
        width: 44,
        height: 44,
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: alpha(brandColors.coral, 0.16),
        color: (theme) => theme.palette.mode === 'dark' ? brandColors.coral : brandColors.coralText,
      }}>
        <NeedIcon category={category} />
      </Box>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 800 }}>{name}</Typography>
        <Typography variant="body2" color="text.secondary">{place}</Typography>
      </Box>
      <Chip
        size="small"
        label={<FormattedMessage id="input.need.urgent" />}
        sx={{
          fontWeight: 700,
          bgcolor: alpha(brandColors.coral, 0.16),
          color: (theme) => theme.palette.mode === 'dark' ? brandColors.coral : brandColors.coralText,
        }}
      />
      <ArrowForwardIcon fontSize="small" color="action" />
    </CardActionArea>
  </Card>
);

export default NeedCard;
