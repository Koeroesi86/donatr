import type {FC} from "react";
import React from "react";
import {Avatar, Box, Button, Card, CardContent, Chip, Link, Typography} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import {FormattedMessage} from "react-intl";
import {Link as RLink} from "react-router-dom";
import type {Organisation} from "../../types";
import {brandColors, urgentSx} from "../../utils/brand-theme";
import toMetaDescription from "../../utils/toMetaDescription";

const avatarColors = [brandColors.teal, brandColors.deep];

const capitalLetters = (value: string) =>
  value
    .split('')
    .filter((a) => a.toUpperCase() === a && a.trim() === a)
    .join('')

interface OrganisationCardProps {
  organisation: Organisation;
  colorIndex: number;
  locationCount: number;
  /** left out while it is not known */
  urgentCount?: number;
}

const OrganisationCard: FC<OrganisationCardProps> = ({ organisation, colorIndex, locationCount, urgentCount }) => (
  <Card variant="outlined" sx={{ display: 'flex' }}>
    <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, flexGrow: 1, minWidth: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar
          aria-hidden="true"
          variant="rounded"
          sx={{ width: 56, height: 56, borderRadius: 4, fontWeight: 800, color: '#fff', bgcolor: avatarColors[colorIndex % avatarColors.length] }}
        >
          {capitalLetters(organisation.name).substring(0, 2)}
        </Avatar>
        <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <Typography variant="h6" component="h2">
            <Link component={RLink} to={`/organisations/${organisation.id}`} color="inherit" underline="hover">
              {organisation.name}
            </Link>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <FormattedMessage id="page.organisations.locations.count" values={{ count: locationCount }} />
          </Typography>
        </Box>
      </Box>
      {organisation.description && (
        <Typography color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
          {toMetaDescription(organisation.description)}
        </Typography>
      )}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: 'auto' }}>
        {urgentCount !== undefined && (
          <Chip
            size="small"
            sx={{ fontWeight: 700, ...(urgentCount > 0 && urgentSx) }}
            label={urgentCount > 0
              ? <FormattedMessage id="page.organisations.urgent.count" values={{ count: urgentCount }} />
              : <FormattedMessage id="page.organisations.urgent.none" />}
          />
        )}
        <Button component={RLink} to={`/organisations/${organisation.id}`} endIcon={<ArrowForwardIcon />} sx={{ ml: 'auto' }}>
          <FormattedMessage id="page.organisations.locations.see" />
        </Button>
      </Box>
    </CardContent>
  </Card>
);

export default OrganisationCard;
