import type {FC, FormEvent} from "react";
import React, { useCallback, useState} from "react";
import {Box, Button, TextField} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import {useIntl} from "react-intl";

interface AddByNameProps {
  label: string;
  onAdd: (name: string) => Promise<unknown>;
}

/** A dashed button which turns into a one field form */
const AddByName: FC<AddByNameProps> = ({ label, onAdd }) => {
  const intl = useIntl();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const focus = useCallback((input: HTMLInputElement | null) => input?.focus(), []);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name) {return;}

    onAdd(name)
      .then(() => {
        setName('');
        setIsOpen(false);
      })
      .catch(console.error);
  };

  if (!isOpen) {
    return (
      <Button variant="outlined" startIcon={<AddIcon />} sx={{ borderStyle: 'dashed' }} onClick={() => setIsOpen(true)}>
        {label}
      </Button>
    );
  }

  return (
    <Box component="form" onSubmit={submit} sx={{ display: 'flex', gap: 1 }}>
      <TextField
        label={label}
        size="small"
        inputRef={focus}
        value={name}
        onChange={(e) => setName(e.target.value)}
        sx={{ flexGrow: 1, minWidth: 0 }}
      />
      <Button type="submit" variant="contained" disabled={!name} aria-label={intl.formatMessage({ id: 'input.add' })} sx={{ minWidth: 44 }}>
        <AddIcon />
      </Button>
    </Box>
  );
};

export default AddByName;
