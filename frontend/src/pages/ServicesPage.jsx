import { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { getCategories } from '../api/categoryApi';
import { getProviders } from '../api/providerApi';
import { getServices } from '../api/serviceApi';
import Alert from '../components/common/Alert';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import SafeImage from '../components/common/SafeImage';
import BookingModal from '../components/services/BookingModal';
import ProviderCard from '../components/services/ProviderCard';
import ServiceCard from '../components/services/ServiceCard';
import { useLocationSelection } from '../hooks/useLocationSelection';
import { formatINR } from '../utils/formatters';

function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { location, setLocation, locationsTree, citiesForState, areasForCity } =
    useLocationSelection();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [maxPrice, setMaxPrice] = useState(5000);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState('all');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 6, totalPages: 1 });
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingService, setBookingService] = useState(null);

  useEffect(() => {
    const paramState = searchParams.get('state');
    const paramCity = searchParams.get('city');
    const paramArea = searchParams.get('area');
    if (paramState || paramCity || paramArea) {
      setLocation((prev) => ({
        ...prev,
        ...(paramState ? { state: paramState } : {}),
        ...(paramCity !== null ? { city: paramCity } : {}),
        ...(paramArea !== null ? { area: paramArea } : {}),
      }));
    }
  }, []);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data?.categories || []))
      .catch(() => {});
  }, []);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const serviceParams = {
        page,
        limit: 6,
        sort: sortBy,
      };
      if (searchQuery.trim()) serviceParams.search = searchQuery.trim();
      if (selectedCategory) serviceParams.category = selectedCategory;
      if (location.state) serviceParams.state = location.state;
      if (location.city) serviceParams.city = location.city;
      if (location.area) serviceParams.area = location.area;
      if (maxPrice < 5000) serviceParams.maxPrice = maxPrice;
      if (minRating > 0) serviceParams.minRating = minRating;

      const providerParams = { limit: 6 };
      if (searchQuery.trim()) providerParams.search = searchQuery.trim();
      if (selectedCategory) providerParams.category = selectedCategory;
      if (location.state) providerParams.state = location.state;
      if (location.city) providerParams.city = location.city;
      if (location.area) providerParams.area = location.area;
      if (minRating > 0) providerParams.minRating = minRating;

      const [srvRes, proRes] = await Promise.all([
        getServices(serviceParams),
        getProviders(providerParams),
      ]);

      setServices(srvRes.data?.services || []);
      setPagination(
        srvRes.data?.pagination || { total: 0, page: 1, limit: 6, totalPages: 1 }
      );
      setProviders(proRes.data?.providers || []);
    } catch (err) {
      setError(err.message || 'Unable to load services from server.');
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, searchQuery, selectedCategory, location, maxPrice, minRating]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCatalog();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchCatalog]);

  const handleCategoryChange = (catId) => {
    const next = selectedCategory === catId ? '' : catId;
    setSelectedCategory(next);
    setPage(1);
    const params = new URLSearchParams(searchParams);
    if (next) params.set('category', next);
    else params.delete('category');
    setSearchParams(params);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setLocation({ state: 'Tamil Nadu', city: '', area: '' });
    setMaxPrice(5000);
    setMinRating(0);
    setSortBy('newest');
    setPage(1);
    setSearchParams({});
  };

  const filterSidebarContent = (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
          <SlidersHorizontal className="h-4 w-4 text-brand-600" />
          Refine Results
        </div>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      <div>
        <label
          htmlFor="catalog-search"
          className="mb-1.5 block text-xs font-bold text-navy-900 uppercase"
        >
          Keyword Search
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="catalog-search"
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Plumber, Fan, AC, RO..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="catalog-state"
          className="mb-1.5 block text-xs font-bold text-navy-900 uppercase"
        >
          State (India)
        </label>
        <select
          id="catalog-state"
          value={location.state}
          onChange={(e) => {
            setLocation({ state: e.target.value, city: '', area: '' });
            setPage(1);
          }}
          className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none"
        >
          {locationsTree.map((s) => (
            <option key={s.state} value={s.state}>
              {s.state}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="catalog-city"
          className="mb-1.5 block text-xs font-bold text-navy-900 uppercase"
        >
          City / Town
        </label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-accent-500" />
          <select
            id="catalog-city"
            value={location.city}
            onChange={(e) => {
              setLocation({ city: e.target.value, area: '' });
              setPage(1);
            }}
            className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none"
          >
            <option value="">All {location.state} Cities</option>
            {citiesForState.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {location.city && areasForCity.length > 0 && (
        <div>
          <label
            htmlFor="catalog-area"
            className="mb-1.5 block text-xs font-bold text-navy-900 uppercase"
          >
            Area in {location.city}
          </label>
          <select
            id="catalog-area"
            value={location.area}
            onChange={(e) => {
              setLocation({ area: e.target.value });
              setPage(1);
            }}
            className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none"
          >
            <option value="">All Areas</option>
            {areasForCity.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <span className="mb-2 block text-xs font-bold text-navy-900 uppercase">Category</span>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => handleCategoryChange('')}
            className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
              !selectedCategory
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat._id;
            return (
              <button
                key={cat._id}
                type="button"
                onClick={() => handleCategoryChange(cat._id)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                  active
                    ? 'border border-accent-200 bg-accent-50 text-accent-600'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="truncate">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-navy-900 uppercase">Max Price</span>
          <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
            {maxPrice >= 5000 ? 'Any price' : `Up to ${formatINR(maxPrice)}`}
          </span>
        </div>
        <input
          type="range"
          min="200"
          max="5000"
          step="100"
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setPage(1);
          }}
          className="w-full cursor-pointer accent-brand-600"
        />
        <div className="mt-1 flex justify-between text-[11px] text-slate-400">
          <span>₹200</span>
          <span>₹2,500</span>
          <span>₹5,000+</span>
        </div>
      </div>

      <div>
        <span className="mb-2 block text-xs font-bold text-navy-900 uppercase">Minimum Rating</span>
        <div className="grid grid-cols-3 gap-2">
          {[0, 4.0, 4.5].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                setMinRating(val);
                setPage(1);
              }}
              className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg border py-1.5 text-xs font-semibold transition ${
                minRating === val
                  ? 'border-accent-500 bg-accent-50 text-accent-600'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {val === 0 ? (
                'Any'
              ) : (
                <>
                  <Star className="h-3 w-3 fill-accent-500 text-accent-500" />
                  {val}+
                </>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-50 pb-16">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Badge variant="blue">
                {location.city ? `${location.city}, ${location.state}` : `${location.state}, India`}
              </Badge>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
                Home Maintenance Services &amp; Verified Pros
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Compare verified local specialists, transparent ₹ pricing, and open arrival slots.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 lg:hidden"
              >
                <Filter className="h-4 w-4 text-brand-600" />
                Filters
              </button>

              <select
                aria-label="Sort results"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-navy-900 focus:border-brand-500 focus:outline-none"
              >
                <option value="newest">Sort: Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {categories.length > 0 && (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat._id;
                return (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => handleCategoryChange(cat._id)}
                    className={`group flex cursor-pointer flex-col overflow-hidden rounded-xl border text-left transition ${
                      isSelected
                        ? 'border-accent-500 bg-accent-50/70 ring-1 ring-accent-500'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden">
                      <SafeImage
                        src={cat.image}
                        alt={cat.name}
                        className="h-full w-full transition duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-2">
                      <p
                        className={`truncate text-xs font-bold ${
                          isSelected ? 'text-accent-600' : 'text-navy-900'
                        }`}
                      >
                        {cat.name}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-22 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              {filterSidebarContent}
            </div>
          </aside>

          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <div
                className="fixed inset-0 bg-navy-950/50 backdrop-blur-xs"
                onClick={() => setMobileFiltersOpen(false)}
              />
              <div className="relative z-10 h-full w-80 max-w-full overflow-y-auto bg-white p-5 shadow-xl">
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-display text-base font-bold text-navy-900">Filters</span>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                {filterSidebarContent}
                <Button className="mt-6 w-full" onClick={() => setMobileFiltersOpen(false)}>
                  Apply Filters
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-8 lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex items-center gap-2">
                {[
                  { id: 'all', label: `All (${pagination.total + providers.length})` },
                  { id: 'services', label: `Services (${pagination.total})` },
                  { id: 'providers', label: `Professionals (${providers.length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                      activeTab === tab.id
                        ? 'bg-navy-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {(selectedCategory ||
                location.city ||
                location.area ||
                searchQuery ||
                minRating > 0 ||
                maxPrice < 5000) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cursor-pointer text-xs font-semibold text-accent-600 hover:underline"
                >
                  Clear active filters
                </button>
              )}
            </div>

            {error && <Alert variant="error" message={error} />}

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
                  />
                ))}
              </div>
            ) : services.length === 0 && providers.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No matching services or professionals"
                description="Try clearing your area/city filter, expanding the ₹ price slider, or searching another service."
                actionLabel="Reset All Filters"
                onAction={resetFilters}
              />
            ) : (
              <>
                {(activeTab === 'all' || activeTab === 'services') && (
                  <section>
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-lg font-bold text-navy-900">
                        Available Home Services
                      </h2>
                      <span className="text-xs font-medium text-slate-500">
                        {pagination.total} found
                      </span>
                    </div>

                    {services.length === 0 ? (
                      <EmptyState
                        icon={Search}
                        title="No services match your current filters"
                        description="Adjust city, category, price, or search terms to see more services."
                        actionLabel="Clear Filters"
                        onAction={resetFilters}
                      />
                    ) : (
                      <>
                        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                          {services.map((service) => (
                            <ServiceCard
                              key={service._id}
                              service={service}
                              onBook={setBookingService}
                            />
                          ))}
                        </div>

                        {pagination.totalPages > 1 && (
                          <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
                            <span className="text-xs text-slate-500">
                              Page {pagination.page} of {pagination.totalPages}
                            </span>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                              >
                                <ChevronLeft className="h-4 w-4" />
                                Prev
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={page >= pagination.totalPages}
                                onClick={() =>
                                  setPage((p) => Math.min(p + 1, pagination.totalPages))
                                }
                              >
                                Next
                                <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </section>
                )}

                {(activeTab === 'all' || activeTab === 'providers') && providers.length > 0 && (
                  <section>
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-lg font-bold text-navy-900">
                        Verified Service Professionals
                      </h2>
                      <span className="text-xs font-medium text-slate-500">
                        {providers.length} specialists
                      </span>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      {providers.map((provider) => (
                        <ProviderCard key={provider._id} provider={provider} />
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <BookingModal
        isOpen={Boolean(bookingService)}
        onClose={() => setBookingService(null)}
        service={bookingService}
      />
    </div>
  );
}

export default ServicesPage;
