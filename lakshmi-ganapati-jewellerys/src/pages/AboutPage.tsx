import React from 'react';
import { LakshmiGanapatiLogo } from '../components/LakshmiGanapatiLogo';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { settings, navigate } = useApp();

  return (
    <div className="bg-cream min-h-screen py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-5">
          <LakshmiGanapatiLogo variant="transparent" />
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-deep-burgundy pt-2">
            {settings.aboutHeadline || 'Welcome to Lakshmi Ganapati Jewellery'}
          </h1>
          <p className="text-base text-dark-text/80 leading-relaxed">
            {settings.aboutStory}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-antique-gold/25 rounded-2xl p-7">
            <h2 className="font-serif text-2xl font-semibold text-deep-burgundy mb-2">
              Traditional Gold &amp; Pure Silver Collections
            </h2>
            <p className="text-sm text-dark-text/80 leading-relaxed">
              We curate classical Indian temple necklaces, bridal kadas, chains, rings, and earrings alongside pure silver pooja idols, deepams, coins, and payals suited for rituals and celebrations.
            </p>
          </div>

          <div className="bg-white border border-antique-gold/25 rounded-2xl p-7">
            <h2 className="font-serif text-2xl font-semibold text-deep-burgundy mb-2">
              Transparent Rate-Based Pricing
            </h2>
            <p className="text-sm text-dark-text/80 leading-relaxed">
              Our daily gold and silver board is updated directly by our shop administration. Customers can inspect itemized metal values, making charges, and applicable tax estimates before visiting.
            </p>
          </div>

          <div className="bg-white border border-antique-gold/25 rounded-2xl p-7">
            <h2 className="font-serif text-2xl font-semibold text-deep-burgundy mb-2">
              Personal Customer Service
            </h2>
            <p className="text-sm text-dark-text/80 leading-relaxed">
              Every pre-booking and direct enquiry is personally reviewed by the shop owner so weight requirements, sizing, and collection dates are confirmed directly with care.
            </p>
          </div>

          <div className="bg-white border border-antique-gold/25 rounded-2xl p-7">
            <h2 className="font-serif text-2xl font-semibold text-deep-burgundy mb-2">
              Customer Satisfaction First
            </h2>
            <p className="text-sm text-dark-text/80 leading-relaxed">
              Final billing takes place only after physical verification of ornament weight and purity in your presence at the showroom.
            </p>
          </div>
        </div>

        <div className="bg-royal-maroon text-champagne-gold rounded-2xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
              Plan Your Visit or Pre-Book a Design
            </h2>
            <p className="text-sm text-champagne-gold/80 mt-1">
              Explore our curated gold and silver pieces or reach out to the showroom directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('collections')}
              className="px-5 py-2.5 bg-antique-gold text-deep-burgundy text-sm font-semibold rounded-lg hover:bg-champagne-gold transition-colors cursor-pointer"
            >
              Browse Collections
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-5 py-2.5 border border-champagne-gold/40 text-champagne-gold text-sm font-medium rounded-lg hover:bg-deep-burgundy transition-colors cursor-pointer"
            >
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
