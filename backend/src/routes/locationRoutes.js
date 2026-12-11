import { Router } from 'express';
import {
  DEFAULT_COUNTRY,
  DEFAULT_STATE,
  INDIA_LOCATIONS,
  getAreasByCity,
  getCitiesByState,
} from '../config/locations.js';

const router = Router();

router.get('/', (req, res) => {
  const { state, city } = req.query;

  if (city) {
    return res.status(200).json({
      success: true,
      data: {
        country: DEFAULT_COUNTRY,
        state: state || DEFAULT_STATE,
        city,
        areas: getAreasByCity(city, state),
      },
    });
  }

  if (state) {
    return res.status(200).json({
      success: true,
      data: {
        country: DEFAULT_COUNTRY,
        state,
        cities: getCitiesByState(state),
      },
    });
  }

  return res.status(200).json({
    success: true,
    data: {
      defaultCountry: DEFAULT_COUNTRY,
      defaultState: DEFAULT_STATE,
      states: INDIA_LOCATIONS,
    },
  });
});

export default router;
