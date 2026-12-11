import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { getLocations } from '../api/locationApi';
import {
  DEFAULT_COUNTRY,
  DEFAULT_STATE,
  INDIA_LOCATIONS,
} from '../data/marketplaceData';

export const LocationContext = createContext(null);

const STORAGE_KEY = 'fixmate_location';

const readSavedLocation = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        country: parsed.country || DEFAULT_COUNTRY,
        state: parsed.state || DEFAULT_STATE,
        city: parsed.city || '',
        area: parsed.area || '',
      };
    }
  } catch {
    // ignore malformed storage
  }
  return {
    country: DEFAULT_COUNTRY,
    state: DEFAULT_STATE,
    city: '',
    area: '',
  };
};

export function LocationProvider({ children }) {
  const [locationsTree, setLocationsTree] = useState(INDIA_LOCATIONS);
  const [location, setLocationState] = useState(readSavedLocation);

  useEffect(() => {
    getLocations()
      .then((res) => {
        if (Array.isArray(res.data?.states) && res.data.states.length > 0) {
          setLocationsTree(res.data.states);
        }
      })
      .catch(() => {});
  }, []);

  const setLocation = useCallback((updater) => {
    setLocationState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const citiesForState = useMemo(() => {
    const found = locationsTree.find(
      (item) => item.state.toLowerCase() === (location.state || DEFAULT_STATE).toLowerCase()
    );
    return found?.cities || [];
  }, [locationsTree, location.state]);

  const areasForCity = useMemo(() => {
    if (!location.city) return [];
    const foundCity = citiesForState.find(
      (c) => c.name.toLowerCase() === location.city.toLowerCase()
    );
    return foundCity?.areas || [];
  }, [citiesForState, location.city]);

  const value = useMemo(
    () => ({
      locationsTree,
      location,
      setLocation,
      citiesForState,
      areasForCity,
    }),
    [locationsTree, location, setLocation, citiesForState, areasForCity]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}
