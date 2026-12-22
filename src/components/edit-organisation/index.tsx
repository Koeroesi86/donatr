import type {FC} from "react";
import React from "react";
import {Box, Card, CardContent, TextField, Typography} from "@mui/material";
import {useIntl} from "react-intl";
import type {OrganisationResource} from "../../types";
import useApiClient from "../../hooks/useApiClient";
import useDraft from "../../hooks/useDraft";
import DeleteButton from "../delete-button";

interface EditOrganisationProps {
  initialState: OrganisationResource;
  /** called after it was saved or removed */
  onChange: () => unknown;
}

const EditOrganisation: FC<EditOrganisationProps> = ({ initialState, onChange }) => {
  const intl = useIntl();
  const api = useApiClient<'organisations'>('organisations');
  const { edit } = useDraft(initialState, api.update, onChange);

  return (
    <Card variant="outlined">
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="h5" component="h2" sx={{ flexGrow: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
            {initialState.name}
          </Typography>
          <DeleteButton name={initialState.name} onDelete={() => api.remove(initialState)} onChange={onChange} />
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
