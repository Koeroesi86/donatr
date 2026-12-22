import type {FC} from "react";
import React from "react";
import {FormattedMessage} from "react-intl";
import {Box, Button, Typography} from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import type {NeedCategory} from "../../utils/need-categories";
import { needCategories} from "../../utils/need-categories";
import type {NeedResource} from "../../types";
import {categoryIcons} from "../need-icon";

interface NeedsCategoryFilterProps {
  needs: NeedResource[];
  selected?: NeedCategory;
  onSelect: (category?: NeedCategory) => void;
}

/** The categories with their number of needs: a scrolling row on small screens, a sidebar on wider ones */
const NeedsCategoryFilter: FC<NeedsCategoryFilterProps> = ({ needs, selected, onSelect }) => (
  <Box component="section">
    <Typography variant="h6" component="h2" sx={{ mb: 1, display: { xs: 'none', md: 'block' } }}>
      <FormattedMessage id="page.needs.category.heading" />
    </Typography>
    <Box sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, overflowX: 'auto', gap: 0.5 }}>
      {[undefined, ...needCategories].map((category) => {
        const Icon = category ? categoryIcons[category] : FavoriteBorderIcon;

        return (
          <Button
            key={category ?? 'all'}
            variant={selected === category ? 'contained' : 'text'}
            color={selected === category ? 'primary' : 'inherit'}
            aria-pressed={selected === category}
            onClick={() => onSelect(category)}
            startIcon={<Icon />}
            sx={{ minHeight: 44, px: 1.75, borderRadius: { xs: 999, md: '12px' }, justifyContent: 'flex-start', flexShrink: 0, whiteSpace: 'nowrap' }}
          >
            <Box component="span" sx={{ flexGrow: 1, textAlign: 'left', mr: 1.5 }}>
              <FormattedMessage id={category ? `need.category.${category}` : 'input.needs.category.all'} />
            </Box>
            <span>{needs.filter((need) => !category || need.category === category).length}</span>
          </Button>
        );
      })}
    </Box>
  </Box>
);

export default NeedsCategoryFilter;
