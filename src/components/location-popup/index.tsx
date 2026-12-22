import type {FC} from 'react';
import React from 'react';
import {Link} from "@mui/material";
import {Link as RLink} from "react-router-dom";
import type {PickedLocation} from "../../types";

interface Props {
  id: string;
  location: PickedLocation;
}

const LocationPopup: FC<Props> = ({ id, location }) => (
  <>
    <Link
      to={`/locations/${id}`}
      component={RLink}
      color="inherit"
      sx={{ display: 'block' }}
    >
      {location.text}
    </Link>
    <Link
      href={`https://maps.google.com/maps?q=${location.lat},${location.lng}`}
      target="_blank"
      color="inherit"
      sx={{ display: 'block' }}
    >
      Google
    </Link>
  </>
);

export default LocationPopup;
