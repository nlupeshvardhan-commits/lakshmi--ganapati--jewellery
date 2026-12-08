import React, { useState } from 'react';
import { Menu, Search, ShoppingBag, ShieldCheck, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppRoute } from '../types';
import { LakshmiGanapatiLogo } from './LakshmiGanapatiLogo';

const NAV_ITEMS: { route: AppRoute; label: string; mobileLabel: string }[] = [
  { route: 'home', label: 'Home', mobileLabel: 'Home' },
  { route: 'gold', label: 'Gold', mobileLabel: 'Gold Jewellery' },
  { route: 'silver', label: 'Silver', mobileLabel: 'Silver Jewellery' },
  { route: 'collections', label: 'Collections', mobileLabel: 'Collections' },
  { route: 'rates', label: 'Rates', mobileLabel: "Today's Rates" },
  { route: 'calculator', label: 'Calculator', mobileLabel: 'Price Calculator' },
  { route: 'prebook', label: 'Pre-Book', mobileLabel: 'Pre-Booking' },
  { route: 'about', label: 'About', mobileLabel: 'About Us' },
  { route: 'contact', label: 'Contact', mobileLabel: 'Contact Us' },
];

export const Navbar: React.FC = () => {
  const {
    route,
    navigate,
    enquiryList,
    setDrawerOpen,
    setSearchOpen,
    user,
    isAdmin,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (nextRoute: AppRoute) => {
    navigate(nextRoute);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-antique-gold/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-left focus-visible:outline-2 focus-visible:outline-antique-gold rounded-md cursor-pointer"
          aria-label="Lakshmi Ganapati Jewellery Home"
        >
          <LakshmiGanapatiLogo variant="compact" />
        </button>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-5 text-sm font-medium text-dark-text/85"
        >
          {NAV_ITEMS.map((item) => {
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-royal-maroon font-semibold'
                    : 'hover:text-royal-maroon'
                }`}
              >
                {item.route === 'gold' || item.route === 'silver' ? (
                  <>
                    {item.label}
                    <span className="hidden xl:inline"> Jewellery</span>
                  </>
                ) : (
                  item.label
                )}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-antique-gold rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search jewellery"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-dark-text/80 hover:text-royal-maroon hover:bg-warm-ivory transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Shopping enquiry list (${enquiryList.length} items)`}
            className="relative w-10 h-10 inline-flex items-center justify-center rounded-lg text-dark-text/80 hover:text-royal-maroon hover:bg-warm-ivory transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            {enquiryList.length > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-royal-maroon text-champagne-gold text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {enquiryList.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNav('account')}
            aria-label="Customer account and booking tracker"
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              route === 'account'
                ? 'bg-royal-maroon text-champagne-gold'
                : 'bg-warm-ivory text-deep-burgundy hover:bg-antique-gold/25'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>{user ? 'Account' : 'Track / Sign In'}</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              aria-label="Admin Dashboard"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route === 'admin'
                  ? 'bg-deep-burgundy text-champagne-gold'
                  : 'border border-royal-maroon/30 text-royal-maroon hover:bg-royal-maroon/10'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden w-11 h-11 inline-flex items-center justify-center rounded-lg text-royal-maroon hover:bg-warm-ivory transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden bg-cream border-t border-antique-gold/20 px-4 py-4 space-y-1 shadow-md"
        >
          {NAV_ITEMS.map((item) => {
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-royal-maroon text-champagne-gold'
                    : 'text-dark-text hover:bg-warm-ivory'
                }`}
              >
                {item.mobileLabel}
              </button>
            );
          })}
          <div className="pt-2 border-t border-antique-gold/20 flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleNav('account')}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-royal-maroon hover:bg-warm-ivory cursor-pointer"
            >
              Customer Account &amp; Booking Tracker
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-royal-maroon hover:bg-warm-ivory cursor-pointer"
              >
                Admin Dashboard
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};
