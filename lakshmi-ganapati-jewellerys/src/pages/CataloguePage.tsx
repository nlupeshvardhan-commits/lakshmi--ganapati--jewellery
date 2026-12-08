import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useApp } from '../context/AppContext';
import { GOLD_CATEGORIES, SILVER_CATEGORIES } from '../data/seedCatalogue';

interface CataloguePageProps {
  mode: 'gold' | 'silver' | 'all';
}

export const CataloguePage: React.FC<CataloguePageProps> = ({ mode }) => {
  const { products, getProductEstimatedPrice } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPurity, setSelectedPurity] = useState('All');
  const [weightFilter, setWeightFilter] = useState<'all' | 'under15' | '15to50' | 'over50'>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'weight-asc'>('featured');

  const categories = useMemo(() => {
    if (mode === 'gold') return ['All', ...GOLD_CATEGORIES];
    if (mode === 'silver') return ['All', ...SILVER_CATEGORIES];
    return ['All', ...GOLD_CATEGORIES, ...SILVER_CATEGORIES];
  }, [mode]);

  const purityOptions = useMemo(() => {
    if (mode === 'gold') return ['All', '24K', '22K', '18K'];
    if (mode === 'silver') return ['All', '999 Silver', '925 Sterling'];
    return ['All', '24K', '22K', '18K', '999 Silver', '925 Sterling'];
  }, [mode]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        if (mode !== 'all' && p.metalType !== mode) return false;
        if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
        if (selectedPurity !== 'All' && p.purity !== selectedPurity) return false;
        if (availabilityFilter !== 'All' && p.availability !== availabilityFilter) return false;
        if (weightFilter === 'under15' && p.weightGrams >= 15) return false;
        if (weightFilter === '15to50' && (p.weightGrams < 15 || p.weightGrams > 50)) return false;
        if (weightFilter === 'over50' && p.weightGrams <= 50) return false;
        if (q) {
          return (
            p.name.toLowerCase().includes(q) ||
            p.productCode.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'weight-asc') return a.weightGrams - b.weightGrams;
        if (sortBy === 'price-asc' || sortBy === 'price-desc') {
          const pa = getProductEstimatedPrice(a) ?? 0;
          const pb = getProductEstimatedPrice(b) ?? 0;
          return sortBy === 'price-asc' ? pa - pb : pb - pa;
        }
        return Number(b.featured) - Number(a.featured);
      });
  }, [
    products,
    mode,
    selectedCategory,
    selectedPurity,
    availabilityFilter,
    weightFilter,
    searchQuery,
    sortBy,
    getProductEstimatedPrice,
  ]);

  const title =
    mode === 'gold'
      ? 'Gold Jewellery Collection'
      : mode === 'silver'
        ? 'Silver Jewellery & Pooja Collection'
        : 'Gold & Silver Jewellery Collections';

  const subtitle =
    mode === 'gold'
      ? 'Explore 24K, 22K, and 18K gold chains, bridal necklaces, rings, bangles, jhumkas, and coins.'
      : mode === 'silver'
        ? 'Discover 999 pure silver idols, pooja items, utensils, coins, and 925 sterling anklets & gifts.'
        : 'Browse our complete selection of traditional gold ornaments and pure silver creations.';

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
            Lakshmi Ganapati Jewellery
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-deep-burgundy mt-1">
            {title}
          </h1>
          <p className="text-sm text-dark-text/75 mt-2 max-w-2xl">{subtitle}</p>
        </div>

        {/* FILTER & SEARCH BAR */}
        <div className="bg-white border border-antique-gold/25 rounded-2xl p-4 sm:p-5 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 text-dark-text/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search product name or ID..."
                aria-label="Search products"
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-antique-gold/30 rounded-lg bg-cream/40 focus:outline-none focus:border-royal-maroon"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedPurity}
                onChange={(e) => setSelectedPurity(e.target.value)}
                aria-label="Filter by purity"
                className="w-full px-3 py-2.5 text-sm border border-antique-gold/30 rounded-lg bg-white focus:outline-none focus:border-royal-maroon"
              >
                {purityOptions.map((p) => (
                  <option key={p} value={p}>
                    {p === 'All' ? 'All Purities' : p}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={weightFilter}
                onChange={(e) => setWeightFilter(e.target.value as typeof weightFilter)}
                aria-label="Filter by weight"
                className="w-full px-3 py-2.5 text-sm border border-antique-gold/30 rounded-lg bg-white focus:outline-none focus:border-royal-maroon"
              >
                <option value="all">All Weights</option>
                <option value="under15">Under 15 g</option>
                <option value="15to50">15 g – 50 g</option>
                <option value="over50">Over 50 g</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                aria-label="Filter by availability"
                className="w-full px-3 py-2.5 text-sm border border-antique-gold/30 rounded-lg bg-white focus:outline-none focus:border-royal-maroon"
              >
                <option value="All">All Statuses</option>
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort products"
                className="w-full px-3 py-2.5 text-sm border border-antique-gold/30 rounded-lg bg-white focus:outline-none focus:border-royal-maroon"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="weight-asc">Weight: Low to High</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-antique-gold/15">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-royal-maroon text-champagne-gold'
                      : 'bg-warm-ivory/60 text-dark-text/80 hover:bg-warm-ivory'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* RESULTS COUNT & GRID */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5 text-xs text-dark-text/70">
          <span className="tabular-nums">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
          </span>
          <span>
            Displayed prices are estimates. Final prices are subject to weight verification, purity, making charges and confirmation by the shop.
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-antique-gold/25 rounded-2xl p-12 text-center">
            <h2 className="font-serif text-2xl font-semibold text-deep-burgundy mb-2">
              No matching jewellery found
            </h2>
            <p className="text-sm text-dark-text/70 mb-5">
              Try clearing one of your category, purity, or weight filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedPurity('All');
                setWeightFilter('all');
                setAvailabilityFilter('All');
              }}
              className="px-5 py-2.5 bg-royal-maroon text-champagne-gold text-sm font-medium rounded-lg hover:bg-deep-burgundy transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
