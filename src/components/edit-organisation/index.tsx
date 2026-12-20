import React, {FC, useMemo, useRef} from "react";
import {Box, Card, CardContent, IconButton, TextField, Typography} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import {useIntl} from "react-intl";
import debounce from "lodash.debounce";
import {OrganisationResource} from "../../types";
import useApiClient from "../../hooks/useApiClient";

interface EditOrganisationProps {
  initialState: OrganisationResource;
  /** called after it was saved or removed */
  onChange: () => unknown;
}

const EditOrganisation: FC<EditOrganisationProps> = ({ initialState, onChange }) => {
  const intl = useIntl();
  const api = useApiClient<'organisations'>('organisations');
  // holds the edits of every field, so that one does not undo the other
  const draft = useRef(initialState);
  const save = useMemo(() => debounce(() => {
    api.update(draft.current).then(() => onChange()).catch(console.error);
  }, 2000), [api, onChange]);
  const edit = (changes: Partial<OrganisationResource>) => {
    draft.current = { ...draft.current, ...changes };
    save();
  };

  return (
    <Card variant="outlined">
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="h5" component="h2" sx={{ flexGrow: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
            {initialState.name}
          </Typography>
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
        <TextField
          label={intl.formatMessage({ id: 'input.organisation.name' })}
          defaultValue={initialState.name}
          fullWidth
          onChange={(e) => edit({ name: e.target.value })}
        />
        <TextField
          label={intl.formatMessage({ id: 'input.organisation.description' })}
          defaultValue={initialState.description}
          fullWidth
          multiline
          minRows={4}
          onChange={(e) => edit({ description: e.target.value })}
        />
      </CardContent>
    </Card>
  );
};

export default EditOrganisation;
