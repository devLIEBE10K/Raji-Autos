import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, List, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { VehicleCard } from '../components/VehicleCard';
import { fetchVehicles } from '../lib/api';
import { Vehicle } from '../types';

export function InventoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allVehicles, setAllVehicles] = useState<Vehicle[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [brand, setBrand] = useState(searchParams.get('brand') || 'All');
  const [model, setModel] = useState(searchParams.get('model') || 'All');
  const [bodyType, setBodyType] = useState(searchParams.get('bodyType') || 'All');
  const [transmission, setTransmission] = useState(searchParams.get('transmission') || 'All');
  const [status, setStatus] = useState(searchParams.get('status') || 'All');
  const [minYear, setMinYear] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  // Sync URL query param if navigated from Footer category links
  useEffect(() => {
    const paramBody = searchParams.get('bodyType');
    const paramSort = searchParams.get('sort');
    if (paramBody && paramBody !== bodyType) setBodyType(paramBody);
    if (paramSort && paramSort !== sort) setSort(paramSort);
  }, [searchParams]);

  // Fetch unfiltered list once for filter dropdown options
  useEffect(() => {
    fetchVehicles()
      .then((data) => setAllVehicles(data))
      .catch(() => {});
  }, []);

  // Fetch filtered catalogue live from backend SQLite database
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchVehicles({
      search,
      brand,
      model,
      bodyType,
      transmission,
      status,
      minYear,
      maxPrice,
      sort,
    })
      .then((list) => {
        if (active) setVehicles(list);
      })
      .catch((err: any) => {
        if (active) setError(err.message || 'Unable to load vehicle inventory.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, brand, model, bodyType, transmission, status, minYear, maxPrice, sort]);

  const brands = useMemo(
    () => ['All', ...Array.from(new Set(allVehicles.map((v) => v.brand))).sort()],
    [allVehicles]
  );

  const models = useMemo(() => {
    const filtered = brand === 'All' ? allVehicles : allVehicles.filter((v) => v.brand === brand);
    return ['All', ...Array.from(new Set(filtered.map((v) => v.model))).sort()];
  }, [allVehicles, brand]);

  const bodyTypes = ['All', 'Sports Car', 'SUV', 'Coupe', 'Sedan', 'Exotic'];

  const transmissions = useMemo(
    () => ['All', ...Array.from(new Set(allVehicles.map((v) => v.transmission))).sort()],
    [allVehicles]
  );

  function resetAllFilters() {
    setSearch('');
    setBrand('All');
    setModel('All');
    setBodyType('All');
    setTransmission('All');
    setStatus('All');
    setMinYear('');
    setMaxPrice('');
    setSort('newest');
    setSearchParams({});
  }

  return (
    <div className="bg-white min-h-screen">
      {/* Page Header */}
      <section className="bg-[#09090B] text-white py-16 md:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B6FF2E] mb-3">
            Live Gallery Catalogue
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <h1 className="font-display text-4xl md:text-6xl font-semibold tracking-tight">
              Our Inventory
            </h1>
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
              Every vehicle listed below is physically verified and ready for private gallery
              inspection or insured global transport.
            </p>
          </div>
        </div>
      </section>

      {/* Search, Quick Body Filters & Controls */}
      <section className="border-b border-zinc-200 bg-[#F8F8F7] sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 space-y-4">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search make, model, color, or specification..."
                aria-label="Search vehicles"
                className="w-full bg-white border border-zinc-300 pl-10 pr-4 py-2.5 text-sm text-[#09090B] placeholder:text-zinc-400 focus:border-[#09090B] focus:outline-none"
              />
            </div>

            {/* Segmented Body Type Filter Tabs + View/Sort */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                className={`px-4 py-2.5 text-xs font-semibold border inline-flex items-center gap-2 transition-colors ${
                  showFilters
                    ? 'bg-[#09090B] text-white border-[#09090B]'
                    : 'bg-white text-[#09090B] border-zinc-300 hover:border-[#09090B]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
              </button>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort inventory"
                className="bg-white border border-zinc-300 px-3.5 py-2.5 text-xs font-medium text-[#09090B] focus:border-[#09090B] focus:outline-none"
              >
                <option value="newest">Sort: Newest Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="popular">Most Popular</option>
                <option value="year_desc">Model Year: Newest</option>
              </select>

              <div className="flex items-center border border-zinc-300 bg-white">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-2.5 transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-[#09090B] text-white'
                      : 'text-zinc-500 hover:text-[#09090B]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`p-2.5 transition-colors ${
                    viewMode === 'list'
                      ? 'bg-[#09090B] text-white'
                      : 'text-zinc-500 hover:text-[#09090B]'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Body Type Quick Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {bodyTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setBodyType(type)}
                className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  bodyType === type
                    ? 'bg-[#09090B] text-[#B6FF2E]'
                    : 'bg-white border border-zinc-200 text-zinc-700 hover:border-zinc-400'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Expandable Advanced Filters */}
          {showFilters && (
            <div className="pt-3 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">Brand</label>
                <select
                  value={brand}
                  onChange={(e) => {
                    setBrand(e.target.value);
                    setModel('All');
                  }}
                  className="w-full bg-white border border-zinc-300 px-3 py-2 text-xs text-[#09090B]"
                >
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">Model</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full bg-white border border-zinc-300 px-3 py-2 text-xs text-[#09090B]"
                >
                  {models.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                  Transmission
                </label>
                <select
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                  className="w-full bg-white border border-zinc-300 px-3 py-2 text-xs text-[#09090B]"
                >
                  {transmissions.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                  Min Year
                </label>
                <select
                  value={minYear}
                  onChange={(e) => setMinYear(e.target.value)}
                  className="w-full bg-white border border-zinc-300 px-3 py-2 text-xs text-[#09090B]"
                >
                  <option value="">Any Year</option>
                  <option value="2025">2025+</option>
                  <option value="2024">2024+</option>
                  <option value="2022">2022+</option>
                  <option value="2020">2020+</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                  Max Price
                </label>
                <select
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full bg-white border border-zinc-300 px-3 py-2 text-xs text-[#09090B]"
                >
                  <option value="">No Limit</option>
                  <option value="200000000">Up to ₦200,000,000</option>
                  <option value="350000000">Up to ₦350,000,000</option>
                  <option value="500000000">Up to ₦500,000,000</option>
                  <option value="750000000">Up to ₦750,000,000</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                  Availability
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-white border border-zinc-300 px-3 py-2 text-xs text-[#09090B]"
                >
                  <option value="All">All Statuses</option>
                  <option value="available">Available Now</option>
                  <option value="reserved">Reserved</option>
                  <option value="sold">Archive (Sold)</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Results Area */}
      <section className="max-w-7xl mx-auto px-6 py-12 md:py-16">
        <div className="flex items-center justify-between mb-8 text-xs text-zinc-500">
          <span className="font-mono tabular-nums">
            {loading ? 'Updating catalogue...' : `${vehicles.length} vehicle(s) found`}
          </span>
          {(search ||
            brand !== 'All' ||
            model !== 'All' ||
            bodyType !== 'All' ||
            transmission !== 'All' ||
            status !== 'All' ||
            minYear ||
            maxPrice) && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1.5 font-semibold text-[#09090B] hover:text-[#3F6212]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          )}
        </div>

        {error ? (
          <div className="border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="border border-zinc-200 bg-zinc-50 animate-pulse">
                <div className="aspect-[4/3] bg-zinc-200" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-20 bg-zinc-200" />
                  <div className="h-5 w-44 bg-zinc-200" />
                  <div className="h-4 w-28 bg-zinc-200" />
                </div>
              </div>
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <div className="border border-zinc-200 py-16 px-6 text-center space-y-4">
            <h2 className="font-display text-3xl font-semibold text-[#09090B]">
              No matching vehicles in current showroom
            </h2>
            <p className="text-sm text-zinc-600 max-w-md mx-auto">
              Adjust your search parameters or engage our bespoke sourcing desk to locate an
              off-market specification.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-5 py-2.5 bg-[#09090B] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} layout="grid" />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} layout="list" />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
