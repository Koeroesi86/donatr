import type {FC} from 'react';
import React from 'react';
import {Box, Chip} from "@mui/material";
import {useIntl} from "react-intl";
import NearMeIcon from "@mui/icons-material/NearMe";
import SearchField from "../search-field";

export type SortOrder = 'distance' | 'name';

interface Props {
  term: string;
  onTermChange: (term: string) => void;
  order: SortOrder;
  onSortByNearest: () => void;
  onSortByName: () => void;
  urgentOnly: boolean;
  onToggleUrgent: () => void;
}

const LocationsFilters: FC<Props> = ({ term, onTermChange, order, onSortByNearest, onSortByName, urgentOnly, onToggleUrgent }) => {
  const intl = useIntl();

  return (
    <>
      <SearchField
        label={intl.formatMessage({ id: 'input.locations.search.label' })}
        placeholder={intl.formatMessage({ id: 'input.locations.search.placeholder' })}
        value={term}
        onChange={onTermChange}
      />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Box component="fieldset" aria-label={intl.formatMessage({ id: 'input.locations.sort.label' })} sx={{ display: 'contents', border: 0, m: 0, p: 0, minInlineSize: 0 }}>
          <Chip
            icon={<NearMeIcon />}
            label={intl.formatMessage({ id: 'input.locations.sort.distance' })}
            color={order === 'distance' ? 'primary' : 'default'}
            aria-pressed={order === 'distance'}
            onClick={onSortByNearest}
          />
          <Chip
            label={intl.formatMessage({ id: 'input.locations.sort.name' })}
            color={order === 'name' ? 'primary' : 'default'}
            aria-pressed={order === 'name'}
            onClick={onSortByName}
          />
        </Box>
        <Chip
          label={intl.formatMessage({ id: 'input.locations.filter.urgent' })}
          color={urgentOnly ? 'primary' : 'default'}
          aria-pressed={urgentOnly}
          onClick={onToggleUrgent}
        />
      </Box>
    </>
  );
};

export default LocationsFilters;
