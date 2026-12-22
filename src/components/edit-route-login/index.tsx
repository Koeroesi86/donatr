import type {FC, FormEvent} from "react";
import React, { useEffect, useState} from "react";
import {FormattedMessage, useIntl} from "react-intl";
import {useLocation, useNavigate} from "react-router-dom";
import {Box, Button, Card, CardContent, TextField} from "@mui/material";
import KeyIcon from "@mui/icons-material/Key";
import LoginIcon from '@mui/icons-material/Login';
import useResolveAccess from "../../hooks/useResolveAccess";
import useApiToken from "../../hooks/useApiToken";
import IconTile from "../icon-tile";

const EditRouteLogin: FC = () => {
  const resolveAccess = useResolveAccess();
  const {setToken} = useApiToken();
  const {state} = useLocation();
  const intl = useIntl();
  const navigate = useNavigate();
  const [code, setCode] = useState('');

  const signIn = (event: FormEvent) => {
    event.preventDefault();
    if (!code) {return;}

    resolveAccess(code)
      .then(() => navigate(`/edit/${code}`))
      .catch(console.error);
  };

  // signing out ends here, clearing the token earlier would have signed in again
  useEffect(() => {
    if (state?.signedOut) {setToken('');}
  }, [state, setToken]);

  return (
    <Card variant="outlined" sx={{ maxWidth: 480, mx: 'auto' }}>
      <CardContent component="form" onSubmit={signIn} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ alignSelf: 'center' }}>
          <IconTile>
            <KeyIcon />
          </IconTile>
        </Box>
        <TextField
          label={intl.formatMessage({ id: 'input.edit.login.code' })}
          fullWidth
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <Button type="submit" variant="contained" disabled={!code} startIcon={<LoginIcon />}>
          <FormattedMessage id="input.edit.login.submit" />
        </Button>
      </CardContent>
    </Card>
  );
}

export default EditRouteLogin;
