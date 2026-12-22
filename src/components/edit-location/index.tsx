import React, {FC, useState} from "react";
import {Box, Button, Card, CardContent, Dialog, DialogContent, TextField, Typography} from "@mui/material";
import PlaceIcon from "@mui/icons-material/Place";
import {FormattedMessage, useIntl} from "react-intl";
import {LocationResource} from "../../types";
import EditNeeds from "../edit-needs";
import LocationPicker from "../location-picker";
import useApiClient from "../../hooks/useApiClient";
import useDraft from "../../hooks/useDraft";
import DeleteButton from "../delete-button";

interface EditLocationProps {
  initialState: LocationResource;
  /** called after it was saved or removed */
  onChange: () => unknown;
}

const EditLocation: FC<EditLocationProps> = ({ initialState, onChange }) => {
  const intl = useIntl();
  const api = useApiClient<'locations'>('locations');
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const { draft, edit } = useDraft(initialState, api.update, onChange);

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
            onChange={(e) => edit({ name: e.target.value })}
          />
          <DeleteButton name={initialState.name} onDelete={() => api.remove(initialState)} onChange={onChange} />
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
