import { useState, useEffect } from "react";

export type LocationCoordinates = {
  lat: number;
  lon: number;
};

export type LocationState = 
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'success', coords: LocationCoordinates }
  | { type: 'error', message: string };

export function useBrowserLocation() {
  const [locationState, setLocationState] = useState<LocationState>({ type: 'idle' });

  const fetchLocation = () => {
    setLocationState({ type: 'loading' });
    
    if (!navigator.geolocation) {
      setLocationState({ type: 'error', message: 'Geolocation is not supported by your browser' });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationState({
          type: 'success',
          coords: {
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          }
        });
      },
      (error) => {
        let errorMessage = 'Unable to retrieve your location';
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage = 'Location access denied. Please search for a city.';
        }
        setLocationState({ type: 'error', message: errorMessage });
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  useEffect(() => {
    fetchLocation();
  }, []);

  return { locationState, refreshLocation: fetchLocation };
}
