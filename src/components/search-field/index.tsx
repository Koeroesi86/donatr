import type {FC} from "react";
import React from "react";
import {useIntl} from "react-intl";
import {IconButton, InputBase, Paper} from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";

interface SearchFieldProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
}

/** The pill shaped search of the listing pages */
const SearchField: FC<SearchFieldProps> = ({ label, placeholder = label, value, onChange }) => {
  const intl = useIntl();

  return (
    <Paper
      variant="outlined"
      sx={{ display: 'flex', alignItems: 'center', gap: 1, borderRadius: 999, borderWidth: 2, p: 0.5, pl: 2 }}
    >
      <SearchIcon color="action" />
      <InputBase
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        slotProps={{ input: { 'aria-label': label } }}
        // the clear button below replaces the browser's own
        sx={{ flexGrow: 1, minWidth: 0, minHeight: 44, '& input::-webkit-search-cancel-button': { display: 'none' } }}
      />
      <IconButton aria-label={intl.formatMessage({ id: 'input.search.clear' })} onClick={() => onChange('')}>
        <ClearIcon />
      </IconButton>
    </Paper>
  );
};

export default SearchField;
