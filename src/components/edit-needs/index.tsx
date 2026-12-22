import type {FC} from "react";
import React, { useCallback, useEffect, useState} from "react";
import type {Need} from "../../types";
import {Box, Button, Checkbox, Chip, FormControlLabel, TextField, Typography} from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import {FormattedMessage, useIntl} from "react-intl";
import {sortByNames} from "../../utils";
import useApiClient from "../../hooks/useApiClient";
import EditNeed from "../edit-need";
import {categoryIcons} from "../need-icon";
import type {NeedCategory} from "../../utils/need-categories";
import { needCategories} from "../../utils/need-categories";

interface EditNeedsProps {
  locationId: string;
  initialState?: Need[];
}

const EditNeeds: FC<EditNeedsProps> = ({ locationId, initialState = [] }) => {
  const intl = useIntl();
  const [needs, setNeeds] = useState<Need[]>(initialState.toSorted(sortByNames));
  const [enteredText, setEnteredText] = useState('');
  const [category, setCategory] = useState<NeedCategory>();
  const [urgent, setUrgent] = useState(false);
  const [isSaved, setIsSaved] = useState<boolean>();
  const api = useApiClient<'needs'>('needs');
  const reportFailure = useCallback((error: unknown) => {
    console.error(error);
    setIsSaved(false);
  }, []);
  const refresh = useCallback(() => {
    api.all({ locationId })
      .then((l) => l.toSorted(sortByNames))
      .then(o => setNeeds(o))
      .catch(console.error);
  }, [api, locationId]);
  const refreshSaved = useCallback(() => {
    setIsSaved(true);
    refresh();
  }, [refresh]);
  const create = useCallback(() => {
    if (!enteredText) {return;}

    api.create({name: enteredText, locationId, category, urgent}).then(() => {
      setEnteredText('');
      setCategory(undefined);
      setUrgent(false);
      refreshSaved();
    }).catch(reportFailure);
  }, [api, category, enteredText, locationId, refreshSaved, reportFailure, urgent]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
        <TextField
          label={intl.formatMessage({ id: 'input.need.name.new' })}
          value={enteredText}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              create();
            }
          }}
          onChange={(e) => setEnteredText(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 200 }}
        />
        <FormControlLabel
          control={<Checkbox color="secondary" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />}
          label={intl.formatMessage({ id: 'input.need.urgent' })}
        />
        <Button
          variant="contained"
          disabled={!enteredText}
          aria-label={intl.formatMessage({ id: 'input.add' })}
          onClick={create}
        >
          <AddIcon />
        </Button>
      </Box>
      <Box component="fieldset" aria-label={intl.formatMessage({ id: 'input.need.category' })} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, border: 0, m: 0, p: 0, minInlineSize: 0 }}>
        {needCategories.map((option) => {
          const Icon = categoryIcons[option];
          return (
            <Chip
              key={option}
              icon={<Icon />}
              label={<FormattedMessage id={`need.category.${option}`} />}
              color={category === option ? 'primary' : 'default'}
              aria-pressed={category === option}
              onClick={() => setCategory(category === option ? undefined : option)}
            />
          );
        })}
      </Box>
      <Box>
        {needs.map((need) => (
          <EditNeed key={need.id} need={need} onRemove={refreshSaved} onUpdate={refreshSaved} onError={reportFailure} />
        ))}
      </Box>
      <Typography component="output" sx={{ fontWeight: 700 }} color={isSaved === false ? 'error' : 'primary'}>
        {isSaved !== undefined && <FormattedMessage id={isSaved ? 'page.edit.saved' : 'page.edit.save.failed'} />}
      </Typography>
    </Box>
  );
};

export default EditNeeds;
