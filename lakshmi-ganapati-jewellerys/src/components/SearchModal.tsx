import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR, formatWeight } from '../utils/pricing';

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, products, navigate, getProductEstimatedPrice } = useApp();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.productCode.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.purity.toLowerCase().includes(q) ||
        p.metalType.toLowerCase().includes(q),
    );
  }, [products, query]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-deep-burgundy/55 backdrop-blur-xs flex items-start justify-center pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search jewellery catalogue"
    >
      <div className="bg-cream border border-antique-gold/35 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
        <div className="p-4 bg-white border-b border-antique-gold/20 flex items-center gap-3">
          <Search className="w-5 h-5 text-royal-maroon shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by jewellery name, Product ID (e.g. LGJ-G101), category, or purity..."
            aria-label="Search jewellery products"
            className="w-full text-sm text-dark-text placeholder:text-dark-text/45 focus:outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-2 rounded-lg hover:bg-warm-ivory text-dark-text cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
          {results.length === 0 ? (
            <p className="text-center text-sm text-dark-text/65 py-8">
              No jewellery pieces match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            results.map((item) => {
              const est = getProductEstimatedPrice(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate('product', item.id);
                  }}
                  className="w-full flex items-center gap-4 p-3 rounded-xl bg-white hover:bg-warm-ivory/60 border border-antique-gold/20 text-left transition-colors cursor-pointer"
                >
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-12 object-cover rounded-lg bg-warm-ivory shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-base font-semibold text-deep-burgundy truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-dark-text/65 tabular-nums">
                      {item.productCode} · {item.category} · {item.purity} · {formatWeight(item.weightGrams)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-royal-maroon tabular-nums">
                      {est !== null ? formatINR(est) : 'Rate pending'}
                    </p>
                    <p className="text-[11px] text-dark-text/60">{item.availability}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
