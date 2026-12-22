import type {FC} from "react";
import React from "react";
import {Link as RLink} from "react-router-dom";
import {Box, Card, CardActionArea, Typography} from "@mui/material";
import type {NeedCategory} from "../../utils/need-categories";
import NeedTile from "../need-tile";
import UrgentChip from "../urgent-chip";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

interface NeedCardProps {
  name: string;
  category?: NeedCategory;
  place: string;
  to: string;
  urgent?: boolean;
}

/** A need with the place asking for it */
const NeedCard: FC<NeedCardProps> = ({ name, category, place, to, urgent }) => (
  <Card variant="outlined">
    <CardActionArea component={RLink} to={to} sx={{ display: 'flex', justifyContent: 'flex-start', gap: 1.5, p: 1.75 }}>
      <NeedTile category={category} urgent={urgent} />
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 800 }}>{name}</Typography>
        <Typography variant="body2" color="text.secondary">{place}</Typography>
      </Box>
      {urgent && <UrgentChip />}
      <ArrowForwardIcon fontSize="small" color="action" />
    </CardActionArea>
  </Card>
);

export default NeedCard;
