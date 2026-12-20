import {useCallback, useEffect, useState} from "react";
import {GeoPoint} from "../../types";

// asks the browser for the visitor's position on mount, and again whenever `request` is called
const useGeoPosition = () => {
  const [position, setPosition] = useState<GeoPoint>();
  const [isUnavailable, setIsUnavailable] = useState(false);

  const request = useCallback(() => {
    if (!navigator.geolocation) {
      setIsUnavailable(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ lat: coords.latitude, lng: coords.longitude });
        setIsUnavailable(false);
      },
      () => setIsUnavailable(true),
      { timeout: 10_000, maximumAge: 60_000 },
    );
  }, []);

  useEffect(() => request(), [request]);

  return { position, isUnavailable, request };
};

export default useGeoPosition;
