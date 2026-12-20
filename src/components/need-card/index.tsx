import React, {FC} from "react";
import {Link as RLink} from "react-router-dom";
import {FormattedMessage} from "react-intl";
import {Box, Card, CardActionArea, Chip, Typography} from "@mui/material";
import {alpha, Theme} from "@mui/material/styles";
import {brandColors} from "../../utils/brand-theme";
import {NeedCategory} from "../../utils/need-categories";
import NeedIcon from "../need-icon";
import IconTile from "../icon-tile";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

interface NeedCardProps {
  name: string;
  category?: NeedCategory;
  place: string;
  to: string;
  urgent?: boolean;
}

const coralTint = alpha(brandColors.coral, 0.16);
const coralText = (theme: Theme) => theme.palette.mode === 'dark' ? brandColors.coral : brandColors.coralText;

/** A need with the place asking for it */
const NeedCard: FC<NeedCardProps> = ({ name, category, place, to, urgent }) => (
  <Card variant="outlined">
    <CardActionArea component={RLink} to={to} sx={{ display: 'flex', justifyContent: 'flex-start', gap: 1.5, p: 1.75 }}>
      {urgent ? (
        <Box sx={{
          flexShrink: 0,
          width: 44,
          height: 44,
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: coralTint,
          color: coralText,
        }}>
          <NeedIcon category={category} />
        </Box>
      ) : (
        <IconTile>
          <NeedIcon category={category} />
        </IconTile>
      )}
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 800 }}>{name}</Typography>
        <Typography variant="body2" color="text.secondary">{place}</Typography>
      </Box>
      {urgent && (
        <Chip
          size="small"
          label={<FormattedMessage id="input.need.urgent" />}
          sx={{ fontWeight: 700, bgcolor: coralTint, color: coralText }}
        />
      )}
      <ArrowForwardIcon fontSize="small" color="action" />
    </CardActionArea>
  </Card>
);

export default NeedCard;
