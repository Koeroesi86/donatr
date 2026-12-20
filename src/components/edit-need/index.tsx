import React, {FC, useCallback, useMemo} from "react";
import {Box, Button, Checkbox, FormControlLabel, MenuItem, TextField} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import {Need, NeedInput} from "../../types";
import {isUrgent} from "../../utils/urgency";
import {needCategories} from "../../utils/need-categories";
import {useIntl} from "react-intl";
import debounce from "lodash.debounce";
import useApiClient from "../../hooks/useApiClient";

interface EditNeedProps {
  need: Need;
  onUpdate: () => void | Promise<void>;
  onRemove: () => void | Promise<void>;
}

const EditNeed: FC<EditNeedProps> = ({ need, onUpdate, onRemove }) => {
  const intl = useIntl();
  const api = useApiClient<'needs'>('needs');
  const update = useCallback((data: NeedInput) => {
    api.update(data).then(() => onUpdate());
  }, [api, onUpdate]);
  const debouncedUpdate = useMemo(() => debounce(
    (data: NeedInput) => update(data),
    2000
  ), [update]);
  const setUrgent = (urgent: boolean) => update({ id: need.id, locationId: need.locationId, name: need.name, urgent });
  const urgent = isUrgent(need);
  const setCategory = (value: string) => update({
    id: need.id,
    locationId: need.locationId,
    name: need.name,
    category: needCategories.find((category) => category === value) ?? null,
  });
  return (
    <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', py: 1 }}>
      <Box sx={{ flexGrow: 1, px: 1 }}>
        <TextField
          label={intl.formatMessage({ id: 'input.need.name' })}
          variant="standard"
          defaultValue={need.name}
          fullWidth
          onChange={(e) => debouncedUpdate({
            id: need.id,
            locationId: need.locationId,
            name: e.target.value,
          })}
          onKeyPress={(e) => {
            if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
              update({
                id: need.id,
                locationId: need.locationId,
                name: e.target.value,
              });
            }
          }}
        />
      </Box>
      <Box sx={{ px: 1 }}>
        <TextField
          select
          label={intl.formatMessage({ id: 'input.need.category' })}
          variant="standard"
          sx={{ minWidth: 140 }}
          value={need.category ?? ''}
          onChange={(e) => setCategory(e.target.value)}
          slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
        >
          <MenuItem value="">{intl.formatMessage({ id: 'input.need.category.none' })}</MenuItem>
          {needCategories.map((category) => (
            <MenuItem key={category} value={category}>
              {intl.formatMessage({ id: `need.category.${category}` })}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', px: 1 }}>
        <FormControlLabel
          control={<Checkbox checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />}
          label={urgent
            ? intl.formatMessage({ id: 'input.need.urgent.until' }, { date: intl.formatDate(need.urgentUntil) })
            : intl.formatMessage({ id: 'input.need.urgent' })}
        />
        {urgent && (
          <Button onClick={() => setUrgent(true)}>
            {intl.formatMessage({ id: 'input.need.urgent.renew' })}
          </Button>
        )}
      </Box>
      <Box>
        <Button
          variant="contained"
          onClick={() => {
            if (typeof window !== 'undefined' && !window.confirm(intl.formatMessage({ id: 'dialog.confirm.delete' }))) return;

            api.remove(need).then(() => onRemove());
          }}
        >
          <DeleteIcon />
        </Button>
      </Box>
    </Box>
  );
};

export default EditNeed;
