import type {FC} from "react";
import React from "react";
import {MenuItem, TextField} from "@mui/material";
import {useIntl} from "react-intl";
import type {NeedCategory} from "../../utils/need-categories";
import { needCategories} from "../../utils/need-categories";

interface NeedCategorySelectProps {
  value?: NeedCategory;
  onChange: (category?: NeedCategory) => void;
}

const NeedCategorySelect: FC<NeedCategorySelectProps> = ({ value, onChange }) => {
  const intl = useIntl();

  return (
    <TextField
      select
      label={intl.formatMessage({ id: 'input.need.category' })}
      variant="standard"
      sx={{ minWidth: 140 }}
      value={value ?? ''}
      onChange={(e) => onChange(needCategories.find((category) => category === e.target.value))}
      slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
    >
      <MenuItem value="">{intl.formatMessage({ id: 'input.need.category.none' })}</MenuItem>
      {needCategories.map((category) => (
        <MenuItem key={category} value={category}>
          {intl.formatMessage({ id: `need.category.${category}` })}
        </MenuItem>
      ))}
    </TextField>
  );
};

export default NeedCategorySelect;
