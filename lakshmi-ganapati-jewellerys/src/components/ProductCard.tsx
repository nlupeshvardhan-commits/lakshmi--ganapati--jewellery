import React, { useState } from 'react';
import { BookmarkPlus, Check, Gem } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { JewelleryProduct } from '../types';
import { formatINR, formatWeight } from '../utils/pricing';

interface ProductCardProps {
  product: JewelleryProduct;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    navigate,
    getProductEstimatedPrice,
    addToEnquiryList,
    removeFromEnquiryList,
    isInEnquiryList,
  } = useApp();
  const [imgError, setImgError] = useState(false);

  const estimatedPrice = getProductEstimatedPrice(product);
  const shortlisted = isInEnquiryList(product.id);
  const primaryImage = product.images[0];

  const handleToggleShortlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (shortlisted) {
      removeFromEnquiryList(product.id);
    } else {
      addToEnquiryList(product);
    }
  };

  return (
    <article className="group bg-white border border-antique-gold/25 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => navigate('product', product.id)}
        className="relative aspect-[4/3] w-full bg-warm-ivory overflow-hidden text-left cursor-pointer"
        aria-label={`View details for ${product.name}`}
      >
        {!imgError && primaryImage ? (
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-warm-ivory to-champagne-gold/30 p-6 text-center">
            <Gem className="w-8 h-8 text-royal-maroon/50 mb-2" />
            <span className="font-serif text-sm text-deep-burgundy/80">{product.name}</span>
          </div>
        )}
      </button>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-dark-text/65 mb-1.5">
          <span className="truncate">{product.category}</span>
          <span className="font-mono tabular-nums shrink-0">{product.productCode}</span>
        </div>

        <button
          type="button"
          onClick={() => navigate('product', product.id)}
          className="text-left cursor-pointer"
        >
          <h3 className="font-serif text-lg font-semibold text-deep-burgundy group-hover:text-royal-maroon transition-colors line-clamp-1">
            {product.name}
          </h3>
        </button>

        <div className="mt-1.5 flex items-center gap-2 text-xs text-dark-text/75 tabular-nums">
          <span>{product.purity}</span>
          <span aria-hidden="true">·</span>
          <span>{formatWeight(product.weightGrams)}</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              product.availability === 'Available'
                ? 'text-emerald-800 font-medium'
                : product.availability === 'Reserved'
                  ? 'text-amber-800 font-medium'
                  : 'text-rose-800 font-medium'
            }
          >
            {product.availability}
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-antique-gold/15">
          <div>
            <p className="text-[11px] text-dark-text/60">Est. Price</p>
            <p className="text-base font-semibold text-royal-maroon tabular-nums">
              {estimatedPrice !== null ? formatINR(estimatedPrice) : 'Awaiting Shop Rate'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleShortlist}
              aria-label={
                shortlisted
                  ? `Remove ${product.name} from enquiry list`
                  : `Add ${product.name} to enquiry list`
              }
              className={`w-9 h-9 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                shortlisted
                  ? 'bg-royal-maroon border-royal-maroon text-champagne-gold'
                  : 'border-antique-gold/35 text-royal-maroon hover:bg-warm-ivory'
              }`}
            >
              {shortlisted ? <Check className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => navigate('product', product.id)}
              className="px-3.5 py-2 rounded-lg bg-royal-maroon text-champagne-gold text-xs font-medium hover:bg-deep-burgundy transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Details
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
