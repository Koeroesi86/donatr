import React, {FC, useMemo, useRef, useState} from "react";
import {Box, Button, Card, CardContent, Dialog, DialogContent, IconButton, TextField, Typography} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import PlaceIcon from "@mui/icons-material/Place";
import {FormattedMessage, useIntl} from "react-intl";
import debounce from "lodash.debounce";
import {LocationResource} from "../../types";
import EditNeeds from "../edit-needs";
import LocationPicker from "../location-picker";
import useApiClient from "../../hooks/useApiClient";

interface EditLocationProps {
  initialState: LocationResource;
  /** called after it was saved or removed */
  onChange: () => unknown;
}

const EditLocation: FC<EditLocationProps> = ({ initialState, onChange }) => {
  const intl = useIntl();
  const api = useApiClient<'locations'>('locations');
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  // holds the edits of every field, so that one does not undo the other
  const draft = useRef(initialState);
  const save = useMemo(() => debounce(() => {
    api.update(draft.current).then(() => onChange()).catch(console.error);
  }, 2000), [api, onChange]);

  return (
    <Card variant="outlined">
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="h5" component="h2" sx={{ overflowWrap: 'anywhere' }}>
          <FormattedMessage id="page.edit.needs.title" values={{ name: initialState.name }} />
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TextField
            label={intl.formatMessage({ id: 'input.location.name' })}
            size="small"
            defaultValue={initialState.name}
            sx={{ flexGrow: 1, minWidth: 0 }}
            onChange={(e) => {
              draft.current = { ...draft.current, name: e.target.value };
              save();
            }}
          />
          <IconButton
            aria-label={intl.formatMessage({ id: 'input.delete' }, { name: initialState.name })}
            onClick={() => {
              if (typeof window !== 'undefined' && !window.confirm(intl.formatMessage({ id: 'dialog.confirm.delete' }))) return;

              api.remove(initialState).then(() => onChange()).catch(console.error);
            }}
          >
            <DeleteIcon />
          </IconButton>
        </Box>
        <Button startIcon={<PlaceIcon />} sx={{ alignSelf: 'flex-start', textAlign: 'left' }} onClick={() => setIsPickerOpen(true)}>
          {initialState.location?.text ?? <FormattedMessage id="input.location.pick.location.label" />}
        </Button>
        <Dialog open={isPickerOpen} onClose={() => setIsPickerOpen(false)} fullWidth maxWidth="sm">
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <LocationPicker
              picked={initialState.location}
              onSave={(picked) => {
                draft.current = { ...draft.current, location: picked };
                api.update(draft.current)
                  .then(() => {
                    setIsPickerOpen(false);
                    onChange();
                  })
                  .catch(console.error);
              }}
            />
          </DialogContent>
        </Dialog>
        <EditNeeds locationId={initialState.id} />
      </CardContent>
    </Card>
  );
};

export default EditLocation;
