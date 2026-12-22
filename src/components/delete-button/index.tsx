import type {FC} from "react";
import React from "react";
import {IconButton} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import {useIntl} from "react-intl";

interface DeleteButtonProps {
  name: string;
  onDelete: () => Promise<unknown>;
  /** called after it was removed */
  onChange: () => unknown;
}

const DeleteButton: FC<DeleteButtonProps> = ({ name, onDelete, onChange }) => {
  const intl = useIntl();

  return (
    <IconButton
      aria-label={intl.formatMessage({ id: 'input.delete' }, { name })}
      onClick={() => {
        if (typeof window !== 'undefined' && !window.confirm(intl.formatMessage({ id: 'dialog.confirm.delete' }))) {return;}

        onDelete().then(() => onChange()).catch(console.error);
      }}
    >
      <DeleteIcon />
    </IconButton>
  );
};

export default DeleteButton;
