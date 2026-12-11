import { useContext } from 'react';
import { LocationContext } from '../context/LocationContext';

export function useLocationSelection() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocationSelection must be used within a LocationProvider');
  }
  return context;
}
