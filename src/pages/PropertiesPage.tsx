import { RotateCcw, Search } from 'lucide-react';
import { GoldRule, Reveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives';
import { PropertyCard } from '../components/PropertyCard';
import { PRICE_RANGES } from '../lib/constants';
import type { PropertyListing, PropertySearchFilter, SiteSettings } from '../lib/types';

interface PropertiesPageProps {
  settings: SiteSettings;
  properties: PropertyListing[];
  loading: boolean;
  usingSampleListings: boolean;
  filter: PropertySearchFilter;
  onFilterChange: (next: PropertySearchFilter) => void;
  onViewProperty: (property: PropertyListing) => void;
  onEnquireProperty: (property: PropertyListing) => void;
}

export function PropertiesPage({
  settings,
  properties,
  loading,
  usingSampleListings,
  filter,
  onFilterChange,
  onViewProperty,
  onEnquireProperty,
}: PropertiesPageProps) {
  const uniqueLocations = Array.from(new Set(properties.map((p) => p.location))).sort();

  const filtered = properties.filter((p) => {
    if (filter.propertyType !== 'all' && p.propertyType !== filter.propertyType) return false;
    if (filter.transactionType !== 'all' && p.transactionType !== filter.transactionType) return false;
    if (filter.availability !== 'all' && p.availability !== filter.availability) return false;
    if (
      filter.location.trim() &&
      !p.location.toLowerCase().includes(filter.location.trim().toLowerCase())
    ) {
      return false;
    }
    if (filter.priceRange !== 'all') {
      const [minStr, maxStr] = filter.priceRange.split('-');
      const min = Number(minStr);
      const max = Number(maxStr);
      if (p.priceGhs < min || p.priceGhs > max) return false;
    }
    if (filter.query.trim()) {
      const q = filter.query.trim().toLowerCase();
      const hay = `${p.title} ${p.location} ${p.description} ${p.propertyType}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const resetFilters = () =>
    onFilterChange({
      propertyType: 'all',
      location: '',
      priceRange: 'all',
      transactionType: 'all',
      availability: 'all',
      query: '',
    });

  return (
    <div>
      <section className="bg-[#061B55] text-white py-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal immediate delay={0.04} y={12}>
            <p className="text-xs font-semibold text-[#F5B900] flex items-center gap-2.5">
              <GoldRule immediate />
              <span>Property Marketplace</span>
            </p>
          </Reveal>
          <Reveal immediate delay={0.12} y={18}>
            <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight">
              Available Properties &amp; Land
            </h1>
          </Reveal>
          <Reveal immediate delay={0.2} y={14}>
            <p className="mt-4 text-base text-slate-200 leading-relaxed max-w-2xl">
              Browse land parcels, residential homes, and commercial spaces. Filter by category, transaction type, price range in Ghana Cedis (GH₵), location, or availability.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12">
        {/* Filter bar */}
        <div className="bg-[#F5F7FA] border border-slate-200 p-5 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="lg:col-span-2">
              <label htmlFor="prop-query" className="block text-xs font-semibold text-[#061B55] mb-1.5">
                Keyword
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="prop-query"
                  type="text"
                  value={filter.query}
                  onChange={(e) => onFilterChange({ ...filter, query: e.target.value })}
                  placeholder="Title, area, or description..."
                  className="w-full border border-slate-300 pl-9 pr-3 py-2 text-sm bg-white text-[#061B55] focus:border-[#063B9E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prop-loc" className="block text-xs font-semibold text-[#061B55] mb-1.5">
                Location
              </label>
              <input
                id="prop-loc"
                list="property-locations"
                type="text"
                value={filter.location}
                onChange={(e) => onFilterChange({ ...filter, location: e.target.value })}
                placeholder="Any location"
                className="w-full border border-slate-300 px-3 py-2 text-sm bg-white text-[#061B55] focus:border-[#063B9E] focus:outline-none"
              />
              <datalist id="property-locations">
                {uniqueLocations.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="prop-cat" className="block text-xs font-semibold text-[#061B55] mb-1.5">
                Category
              </label>
              <select
                id="prop-cat"
                value={filter.propertyType}
                onChange={(e) => onFilterChange({ ...filter, propertyType: e.target.value })}
                className="w-full border border-slate-300 px-3 py-2 text-sm bg-white text-[#061B55] focus:border-[#063B9E] focus:outline-none"
              >
                <option value="all">All Categories</option>
                <option value="Land">Land</option>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Mixed-Use">Mixed-Use</option>
              </select>
            </div>

            <div>
              <label htmlFor="prop-tx" className="block text-xs font-semibold text-[#061B55] mb-1.5">
                Buy or Rent
              </label>
              <select
                id="prop-tx"
                value={filter.transactionType}
                onChange={(e) => onFilterChange({ ...filter, transactionType: e.target.value })}
                className="w-full border border-slate-300 px-3 py-2 text-sm bg-white text-[#061B55] focus:border-[#063B9E] focus:outline-none"
              >
                <option value="all">Buy &amp; Rent</option>
                <option value="Buy">Buy</option>
                <option value="Rent">Rent</option>
              </select>
            </div>

            <div>
              <label htmlFor="prop-price" className="block text-xs font-semibold text-[#061B55] mb-1.5">
                Price Range
              </label>
              <select
                id="prop-price"
                value={filter.priceRange}
                onChange={(e) => onFilterChange({ ...filter, priceRange: e.target.value })}
                className="w-full border border-slate-300 px-3 py-2 text-sm bg-white text-[#061B55] focus:border-[#063B9E] focus:outline-none"
              >
                {PRICE_RANGES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'Available', 'Under Offer', 'Sold', 'Rented'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => onFilterChange({ ...filter, availability: status })}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    filter.availability === status
                      ? 'bg-[#061B55] text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-[#063B9E]'
                  }`}
                >
                  {status === 'all' ? 'All Statuses' : status}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="tabular-nums font-medium">
                {filtered.length} {filtered.length === 1 ? 'listing' : 'listings'}
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-[#063B9E] font-semibold hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>
        </div>

        {usingSampleListings && (
          <div className="mt-6 bg-[#F5B900]/15 border border-[#F5B900]/50 px-5 py-3 text-xs text-[#061B55] leading-relaxed">
            <strong>Sample Preview Notice:</strong> No verified listings have been published to the live database yet. The entries shown below are clearly marked sample listings illustrating layout and pricing format—contact AB RESOURCES directly on {settings.phone} for current real-world availability.
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-slate-100 h-[380px] animate-pulse border border-slate-200" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 bg-white border border-slate-200 p-12 text-center">
            <h2 className="text-lg font-bold text-[#061B55]">No matching properties found</h2>
            <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
              Try adjusting your price range, category, or location filters, or send us your exact requirements and we will source suitable options.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 bg-[#063B9E] text-white text-sm font-semibold px-5 py-2.5 hover:bg-[#061B55] transition-colors cursor-pointer"
            >
              Show All Listings
            </button>
          </div>
        ) : (
          <StaggerGroup className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" stagger={0.06}>
            {filtered.map((property) => (
              <StaggerItem key={property.id} className="h-full">
                <PropertyCard
                  property={property}
                  whatsappNumber={settings.whatsappNumber}
                  onView={onViewProperty}
                  onEnquire={onEnquireProperty}
                />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </section>
    </div>
  );
}
