import type {FC} from "react";
import React, { useCallback, useMemo} from "react";
import {Box, Button, Checkbox, FormControlLabel, IconButton, TextField} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import type {Need, NeedInput} from "../../types";
import {isUrgent} from "../../utils/urgency";
import type {NeedCategory} from "../../utils/need-categories";
import NeedCategorySelect from "../need-category-select";
import NeedTile from "../need-tile";
import {useIntl} from "react-intl";
import debounce from "lodash.debounce";
import useApiClient from "../../hooks/useApiClient";

interface EditNeedProps {
  need: Need;
  onUpdate: () => void | Promise<void>;
  onRemove: () => void | Promise<void>;
  onError?: (error: unknown) => void;
}

const EditNeed: FC<EditNeedProps> = ({ need, onUpdate, onRemove, onError = console.error }) => {
  const intl = useIntl();
  const api = useApiClient<'needs'>('needs');
  const update = useCallback((data: NeedInput) => {
    api.update(data).then(() => onUpdate()).catch(onError);
  }, [api, onError, onUpdate]);
  const debouncedUpdate = useMemo(() => debounce(
    (data: NeedInput) => update(data),
    2000
  ), [update]);
  const setUrgent = (urgent: boolean) => update({ id: need.id, locationId: need.locationId, name: need.name, urgent });
  const urgent = isUrgent(need);
  const setCategory = (category?: NeedCategory) => update({
    id: need.id,
    locationId: need.locationId,
    name: need.name,
    // a missing value is not sent in JSON, so clearing the category is sent as null
    // oxlint-disable-next-line unicorn/no-null
    category: category ?? null,
  });
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, py: 1.25, borderBottom: 1, borderColor: 'divider' }}>
      <NeedTile category={need.category} urgent={urgent} />
      <Box sx={{ flex: '1 1 160px' }}>
        <TextField
          label={intl.formatMessage({ id: 'input.need.name' })}
          size="small"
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
      {/* on phones this and the urgency come after the delete button, which stays beside the name */}
      <Box sx={{ order: { xs: 1, sm: 0 } }}>
        <NeedCategorySelect value={need.category} onChange={setCategory} />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', order: { xs: 1, sm: 0 } }}>
        <FormControlLabel
          control={<Checkbox color="secondary" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />}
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
      <IconButton
        sx={{ order: { sm: 1 } }}
        aria-label={intl.formatMessage({ id: 'input.delete' }, { name: need.name })}
        onClick={() => {
          if (typeof window !== 'undefined' && !window.confirm(intl.formatMessage({ id: 'dialog.confirm.delete' }))) {return;}

          api.remove(need).then(() => onRemove()).catch(onError);
        }}
      >
        <DeleteIcon />
      </IconButton>
    </Box>
  );
};

export default EditNeed;
