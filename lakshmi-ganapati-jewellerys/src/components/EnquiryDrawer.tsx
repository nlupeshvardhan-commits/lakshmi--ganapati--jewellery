import React from 'react';
import { MessageCircle, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR, formatWeight } from '../utils/pricing';
import { buildWhatsAppEnquiryUrl } from '../utils/validators';

export const EnquiryDrawer: React.FC = () => {
  const {
    drawerOpen,
    setDrawerOpen,
    enquiryList,
    removeFromEnquiryList,
    getProductEstimatedPrice,
    navigate,
    settings,
  } = useApp();

  if (!drawerOpen) return null;

  const combinedNames = enquiryList.map((p) => `${p.name} (${p.productCode})`).join(', ');
  const whatsappUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: enquiryList.length === 1 ? enquiryList[0].name : `${enquiryList.length} Shortlisted Items`,
    productCode: enquiryList.length === 1 ? enquiryList[0].productCode : undefined,
    weightGrams: enquiryList.length === 1 ? enquiryList[0].weightGrams : undefined,
    customerMessage:
      enquiryList.length > 1 ? `Shortlisted items: ${combinedNames}` : undefined,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-deep-burgundy/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Enquiry List"
    >
      <div className="w-full max-w-md bg-cream h-full flex flex-col shadow-2xl border-l border-antique-gold/30">
        <div className="px-6 py-5 border-b border-antique-gold/25 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-royal-maroon" />
            <h2 className="font-serif text-xl font-semibold text-deep-burgundy">
              Enquiry Shortlist ({enquiryList.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close enquiry drawer"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-warm-ivory text-dark-text cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {enquiryList.length === 0 ? (
            <div className="text-center py-14 px-4">
              <p className="font-serif text-xl text-deep-burgundy mb-2">
                Your enquiry list is empty
              </p>
              <p className="text-sm text-dark-text/70 mb-6">
                Save gold or silver pieces while browsing to compare weights, estimated prices, or send a direct enquiry to the shop owner.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('collections');
                }}
                className="px-5 py-2.5 bg-royal-maroon text-champagne-gold text-sm font-medium rounded-lg hover:bg-deep-burgundy transition-colors cursor-pointer"
              >
                Explore Collections
              </button>
            </div>
          ) : (
            enquiryList.map((item) => {
              const est = getProductEstimatedPrice(item);
              return (
                <div
                  key={item.id}
                  className="bg-white border border-antique-gold/25 rounded-xl p-3.5 flex gap-3.5 items-start"
                >
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-16 object-cover rounded-lg bg-warm-ivory shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        navigate('product', item.id);
                      }}
                      className="font-serif text-base font-semibold text-deep-burgundy hover:text-royal-maroon text-left line-clamp-1 cursor-pointer"
                    >
                      {item.name}
                    </button>
                    <p className="text-xs text-dark-text/70 mt-0.5 tabular-nums">
                      {item.productCode} · {item.purity} · {formatWeight(item.weightGrams)}
                    </p>
                    <p className="text-sm font-semibold text-royal-maroon mt-1 tabular-nums">
                      {est !== null ? formatINR(est) : 'Rate pending update'}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setDrawerOpen(false);
                          navigate('prebook', item.id);
                        }}
                        className="text-xs font-medium text-royal-maroon underline underline-offset-4 hover:text-deep-burgundy cursor-pointer"
                      >
                        Pre-Book Item
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromEnquiryList(item.id)}
                    aria-label={`Remove ${item.name} from enquiry list`}
                    className="p-2 text-dark-text/50 hover:text-royal-maroon rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {enquiryList.length > 0 && (
          <div className="p-6 bg-white border-t border-antique-gold/25 space-y-3">
            <p className="text-[11px] text-dark-text/65 leading-relaxed">
              Displayed prices are estimates. Final prices are subject to weight verification, purity, making charges and confirmation by the shop.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('prebook', enquiryList[0].id);
                }}
                className="w-full py-2.5 px-4 bg-royal-maroon text-champagne-gold text-sm font-medium rounded-lg hover:bg-deep-burgundy transition-colors cursor-pointer"
              >
                Proceed to Pre-Booking
              </button>
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 border border-royal-maroon/30 text-royal-maroon text-sm font-medium rounded-lg hover:bg-warm-ivory transition-colors inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire via WhatsApp</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate('contact');
                  }}
                  className="w-full py-2.5 px-4 border border-royal-maroon/30 text-royal-maroon text-sm font-medium rounded-lg hover:bg-warm-ivory transition-colors cursor-pointer"
                >
                  Send Direct Shop Enquiry
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
