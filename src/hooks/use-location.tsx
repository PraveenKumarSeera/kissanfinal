"use client";

import { getLocationName } from '@/ai/flows/get-location-name';
import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';

type LocationState = {
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  state: string | null;
  error: string | null;
  loading: boolean;
};

const LocationContext = createContext<LocationState | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<LocationState>({
    latitude: null,
    longitude: null,
    city: null,
    state: null,
    error: null,
    loading: true,
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation(prev => ({ ...prev, error: 'Geolocation is not supported by your browser.', loading: false }));
      return;
    }

    const handleSuccess = async (position: GeolocationPosition) => {
      const { latitude, longitude } = position.coords;
      setLocation(prev => ({ ...prev, latitude, longitude, loading: true }));
      try {
        const locationName = await getLocationName({ latitude, longitude });
        setLocation(prev => ({ ...prev, city: locationName.city, state: locationName.state, loading: false }));
      } catch (e) {
        setLocation(prev => ({ ...prev, error: 'Could not fetch location name.', loading: false }));
      }
    };

    const handleError = (error: GeolocationPositionError) => {
      setLocation(prev => ({ ...prev, error: error.message, loading: false }));
    };

    navigator.geolocation.getCurrentPosition(handleSuccess, handleError);
  }, []);
  
  const value = useMemo(() => location, [location]);

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}
