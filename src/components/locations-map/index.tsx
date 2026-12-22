import type {FC} from "react";
import React from "react";
import {Link as RLink} from "react-router-dom";
import {Link} from "@mui/material";
import type {LatLngExpression} from "leaflet";
import type {GeoLocationResource} from "../../types";
import {SizedMapBlock} from "../map-block";

interface LocationsMapProps {
  center: LatLngExpression;
  locations: GeoLocationResource[];
}

const LocationsMap: FC<LocationsMapProps> = ({ center, locations }) => (
  <SizedMapBlock
    center={center}
    zoom={6}
    markers={locations.map((loc) => ({
      lat: loc.location.lat,
      lng: loc.location.lng,
      key: `${loc.id}-marker`,
      popup: (
        <>
          <Link
            to={`/locations/${loc.id}`}
            component={RLink}
            color="inherit"
            sx={{ display: 'block' }}
          >
            {loc.location.text}
          </Link>
          <Link
            href={`https://maps.google.com/maps?q=${loc.location.lat},${loc.location.lng}`}
            target="_blank"
            color="inherit"
            sx={{ display: 'block' }}
          >
            Google
          </Link>
        </>
      ),
    }))}
  />
);

export default LocationsMap;
