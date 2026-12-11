import { MapPin } from 'lucide-react';
import { useLocationSelection } from '../../hooks/useLocationSelection';

function LocationSelector({
  stateValue,
  cityValue,
  areaValue,
  onChange,
  showCountry = false,
  showArea = true,
  allowAllCities = false,
  required = false,
}) {
  const { locationsTree } = useLocationSelection();

  const activeState = stateValue || 'Tamil Nadu';
  const stateObj =
    locationsTree.find((s) => s.state.toLowerCase() === activeState.toLowerCase()) ||
    locationsTree[0];
  const cities = stateObj?.cities || [];
  const cityObj = cities.find((c) => c.name.toLowerCase() === (cityValue || '').toLowerCase());
  const areas = cityObj?.areas || [];

  const handleStateChange = (nextState) => {
    onChange({ state: nextState, city: '', area: '' });
  };

  const handleCityChange = (nextCity) => {
    onChange({ state: activeState, city: nextCity, area: '' });
  };

  const handleAreaChange = (nextArea) => {
    onChange({ state: activeState, city: cityValue || '', area: nextArea });
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {showCountry && (
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 uppercase">
            Country
          </label>
          <input
            type="text"
            value="India"
            disabled
            className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700"
          />
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700 uppercase">
          State {required && <span className="text-rose-500">*</span>}
        </label>
        <select
          value={activeState}
          onChange={(e) => handleStateChange(e.target.value)}
          className="w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:outline-none"
        >
          {locationsTree.map((item) => (
            <option key={item.state} value={item.state}>
              {item.state}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700 uppercase">
          City / Town {required && <span className="text-rose-500">*</span>}
        </label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-accent-500" />
          <select
            value={cityValue || ''}
            required={required}
            onChange={(e) => handleCityChange(e.target.value)}
            className="w-full cursor-pointer rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-navy-900 focus:border-brand-500 focus:outline-none"
          >
            <option value="">{allowAllCities ? 'All Cities' : 'Select City'}</option>
            {cities.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showArea && (
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 uppercase">
            Area / Locality
          </label>
          <select
            value={areaValue || ''}
            disabled={!cityValue}
            onChange={(e) => handleAreaChange(e.target.value)}
            className="w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100"
          >
            <option value="">{cityValue ? 'All Areas / Select Area' : 'Select city first'}</option>
            {areas.map((areaName) => (
              <option key={areaName} value={areaName}>
                {areaName}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

export default LocationSelector;
