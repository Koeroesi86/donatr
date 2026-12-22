import type {FC, ReactNode} from "react";
import React, { useEffect, useRef, useState} from "react";
import {createRoot} from "react-dom/client";
import {MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents} from "react-leaflet";
import type {LatLngExpression} from "leaflet";
import { DomUtil, Control, Icon} from "leaflet";
import {Box} from "@mui/material";
import {styled} from "@mui/material/styles";
import LocationIcon from '@mui/icons-material/GpsFixed';
import type {GeoPoint} from "../../types";

interface MapBlockProps {
  center?: LatLngExpression;
  className?: string;
  zoom?: number;
  markers: { lat: number; lng: number; popup?: ReactNode, key: string, highlighted?: boolean, onClick?: () => void }[];
  // replaces the map's own locating, when the parent tracks the position itself
  onLocate?: () => void;
  focus?: { position: GeoPoint; nearby: GeoPoint[] };
}

const defaultIcon = new Icon.Default();
const highlightedIcon = new Icon.Default({ className: 'marker-highlighted' });

const LocationMarker: FC<Pick<MapBlockProps, 'onLocate'>> = ({ onLocate }) => {
  // the control is rendered once, outside of this tree, so it reads the latest callback from here
  const onLocateRef = useRef(onLocate);
  useEffect(() => {
    onLocateRef.current = onLocate;
  });

  const map = useMapEvents({
    locationfound(e) {
      const zoom = map.getZoom();
      map.flyTo(e.latlng, zoom < 9 ? zoom * 2 : 18);
    }
  });

  useEffect(() => {
    const centerControl = new Control({ position: 'topleft' });

    centerControl.onAdd = () => {
      const div = DomUtil.create('div', '');
      createRoot(div).render(
        <Box
          onClick={() => onLocateRef.current ? onLocateRef.current() : map.locate()}
          sx={{
            width: '34px',
            height: '34px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#fff',
            border: '2px solid rgba(0, 0, 0, 0.2)',
            color: '#000',
            borderRadius: '4px',
            boxSizing: 'border-box',
            cursor: 'pointer',
            '&:hover': {
              backgroundColor: '#f4f4f4',
            },
        }}
        >
          <LocationIcon width={20} height={20} />
        </Box>
      );
      return div;
    };

    map.addControl(centerControl);
  }, [map]);
  return undefined;
};

// zooms to the visitor and the places near them, once for each new position
const FocusArea: FC<Pick<MapBlockProps, 'focus'>> = ({ focus }) => {
  const map = useMap();
  const focused = useRef<GeoPoint>(undefined);

  useEffect(() => {
    if (!focus || focused.current === focus.position) {return;}

    focused.current = focus.position;
    map.fitBounds(
      [focus.position, ...focus.nearby].map(({ lat, lng }): [number, number] => [lat, lng]),
      { padding: [32, 32], maxZoom: 14 },
    );
  }, [focus, map]);

  return undefined;
};

// leaflet does not notice on its own that the block around it changed size
const FollowSize: FC = () => {
  const map = useMap();

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') {return;}

    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());

    return () => observer.disconnect();
  }, [map]);

  return undefined;
};

const MapBlock: FC<MapBlockProps> = ({ markers, className, center: initialCenter, zoom = 6, onLocate, focus }) => {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [center] = useState(initialCenter);

  useEffect(() => {
    if (timer.current) {clearTimeout(timer.current);}
    // the markers are the trigger, not a value that is read
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [markers]);

  return (
    <MapContainer center={center} zoom={zoom} className={className}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <LocationMarker onLocate={onLocate} />
      <FocusArea focus={focus} />
      <FollowSize />
      {markers.map((marker) => (
        <Marker
          key={marker.key}
          position={{lat: marker.lat, lng: marker.lng}}
          icon={marker.highlighted ? highlightedIcon : defaultIcon}
          zIndexOffset={marker.highlighted ? 1000 : 0}
          eventHandlers={marker.onClick && { click: marker.onClick }}
          ref={m => {
            if (markers.length === 1 && m && m.openPopup) {
              timer.current = setTimeout(() => m.openPopup(), 10);
            }
          }}
        >
          {marker.popup && (
            <Popup>
              {marker.popup}
            </Popup>
          )}
        </Marker>
      ))}
    </MapContainer>
  );
};

export const SizedMapBlock = styled(MapBlock)({
  height: '400px',
  width: '100%',
  minWidth: '200px',
  boxSizing: 'border-box',
});

// fills its parent, and recolours the highlighted pin
export const FillMapBlock = styled(MapBlock)({
  height: '100%',
  width: '100%',
  '& .leaflet-marker-icon.marker-highlighted': {
    filter: 'hue-rotate(140deg) saturate(2)',
  },
});
