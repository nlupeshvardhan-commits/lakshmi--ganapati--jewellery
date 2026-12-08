import React, { useEffect, useState } from 'react';
import { LogOut, Search, ShieldCheck, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BookingStatusLookup } from '../types';
import { formatINR } from '../utils/pricing';
import { isValidCustomerMobile } from '../utils/validators';

export const CustomerAccountPage: React.FC = () => {
  const {
    user,
    isAdmin,
    signInWithGoogle,
    logout,
    customerProfile,
    myBookings,
    loadingAccount,
    loadCustomerAccount,
    saveCustomerProfile,
    cancelOwnPendingBooking,
    lookupBookingStatus,
    navigate,
  } = useApp();

  const [lookupCode, setLookupCode] = useState('');
  const [lookupResult, setLookupResult] = useState<BookingStatusLookup | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [searching, setSearching] = useState(false);

  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (user) {
      void loadCustomerAccount();
    }
  }, [user, loadCustomerAccount]);

  useEffect(() => {
    if (customerProfile) {
      setProfileName(customerProfile.name);
      setProfilePhone(customerProfile.phone);
      setProfileAddress(customerProfile.address);
    } else if (user) {
      setProfileName(user.displayName || '');
    }
  }, [customerProfile, user]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    const trimmed = lookupCode.trim().toUpperCase();
    if (!trimmed) {
      setLookupError('Please enter your Booking Reference ID (e.g., LGJ-20261208-AB12CD).');
      return;
    }
    setSearching(true);
    try {
      const found = await lookupBookingStatus(trimmed);
      if (!found) {
        setLookupError(`No booking found with reference "${trimmed}".`);
      } else {
        setLookupResult(found);
      }
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Unable to check status.');
    } finally {
      setSearching(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    if (!profileName.trim()) {
      setProfileMsg('Name cannot be empty.');
      return;
    }
    if (profilePhone.trim() && !isValidCustomerMobile(profilePhone)) {
      setProfileMsg('Please enter a valid 10 to 15 digit phone number.');
      return;
    }
    setSavingProfile(true);
    try {
      await saveCustomerProfile({
        name: profileName,
        phone: profilePhone,
        address: profileAddress,
      });
      setProfileMsg('Contact details saved successfully.');
    } catch (err) {
      setProfileMsg(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCustomerGoogleSignIn = async () => {
    if (signingIn) return;
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err || '');
      if (msg.includes('auth/popup-blocked')) {
        setAuthError(
          'Your browser blocked the sign-in popup. Please allow popups or open this store link in Chrome / Safari, or track any booking above using your LGJ- booking code.',
        );
      } else if (msg.includes('auth/popup-closed-by-user')) {
        setAuthError('Sign-in was cancelled before completing.');
      } else {
        setAuthError(
          'Could not complete Google Sign-In here. If you opened this from WhatsApp or a QR scanner app, tap "Open in Browser" (Chrome / Safari), or track your booking above with your LGJ- code.',
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="bg-cream min-h-screen py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-royal-maroon font-semibold">
              Reservations &amp; Profile
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-deep-burgundy mt-1">
              Customer Account &amp; Booking Tracker
            </h1>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-deep-burgundy text-champagne-gold text-xs font-semibold rounded-lg hover:bg-royal-maroon transition-colors self-start cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-antique-gold" />
              <span>Open Owner Admin Dashboard</span>
            </button>
          )}
        </div>

        {/* PUBLIC REFERENCE LOOKUP (WORKS FOR GUESTS TOO) */}
        <section className="bg-white border border-antique-gold/25 rounded-2xl p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-semibold text-deep-burgundy mb-1">
            Track Any Booking by Reference ID
          </h2>
          <p className="text-xs text-dark-text/70 mb-4">
            Guests and signed-in customers can check reservation status anytime using the <span className="font-mono">LGJ-</span> booking code.
          </p>

          <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={lookupCode}
              onChange={(e) => setLookupCode(e.target.value)}
              placeholder="Enter Booking Reference (e.g. LGJ-20261208-AB12CD)"
              aria-label="Booking Reference ID"
              className="flex-1 px-4 py-2.5 text-sm font-mono uppercase border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
            />
            <button
              type="submit"
              disabled={searching}
              className="px-5 py-2.5 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{searching ? 'Checking...' : 'Check Status'}</span>
            </button>
          </form>

          {lookupError && (
            <p className="mt-3 text-xs text-rose-700">{lookupError}</p>
          )}

          {lookupResult && (
            <div className="mt-5 p-4 rounded-xl bg-cream border border-antique-gold/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
              <div>
                <p className="font-mono text-xs text-royal-maroon font-semibold">
                  {lookupResult.bookingCode}
                </p>
                <p className="font-serif text-lg font-semibold text-deep-burgundy">
                  {lookupResult.productName}
                </p>
                <p className="text-xs text-dark-text/70">
                  Preferred Collection Date: {lookupResult.preferredDate}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-dark-text/60">Current Status</p>
                <p className="text-sm font-semibold text-royal-maroon">{lookupResult.status}</p>
              </div>
            </div>
          )}
        </section>

        {/* OPTIONAL CUSTOMER ACCOUNT SIGN IN */}
        {!user ? (
          <section className="bg-white border border-antique-gold/25 rounded-2xl p-8 text-center">
            <UserCheck className="w-8 h-8 text-royal-maroon mx-auto mb-3" />
            <h2 className="font-serif text-2xl font-semibold text-deep-burgundy">
              Sign In to Manage Your Bookings
            </h2>
            <p className="text-sm text-dark-text/75 max-w-md mx-auto mt-2 mb-6">
              Sign in with Google to view all past pre-bookings, save your contact information, and track updates in one place. Account registration is optional for browsing and enquiries.
            </p>
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void handleCustomerGoogleSignIn()}
              className="px-6 py-3 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy disabled:opacity-60 transition-colors cursor-pointer"
            >
              {signingIn ? 'Opening Google Sign-In...' : 'Sign In / Register with Google'}
            </button>
            {authError && (
              <p className="mt-4 text-xs text-rose-700 max-w-md mx-auto">{authError}</p>
            )}
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* PROFILE */}
            <section className="lg:col-span-5 bg-white border border-antique-gold/25 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-antique-gold/20 pb-3">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-deep-burgundy">
                    Contact Information
                  </h2>
                  <p className="text-xs text-dark-text/65">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-royal-maroon hover:underline cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-dark-text mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-text mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-text mb-1">
                    Address
                  </label>
                  <textarea
                    rows={2}
                    value={profileAddress}
                    onChange={(e) => setProfileAddress(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
                {profileMsg && <p className="text-xs text-royal-maroon">{profileMsg}</p>}
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full py-2.5 bg-royal-maroon text-champagne-gold text-xs font-semibold rounded-lg hover:bg-deep-burgundy cursor-pointer"
                >
                  {savingProfile ? 'Saving...' : 'Update Contact Details'}
                </button>
              </form>
            </section>

            {/* BOOKING HISTORY */}
            <section className="lg:col-span-7 bg-white border border-antique-gold/25 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-antique-gold/20 pb-3">
                <h2 className="font-serif text-xl font-semibold text-deep-burgundy">
                  Your Pre-Bookings ({myBookings.length})
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('prebook')}
                  className="text-xs font-semibold text-royal-maroon underline underline-offset-4 cursor-pointer"
                >
                  New Pre-Booking
                </button>
              </div>

              {loadingAccount ? (
                <p className="text-sm text-dark-text/65 py-6">Loading bookings...</p>
              ) : myBookings.length === 0 ? (
                <p className="text-sm text-dark-text/70 py-6">
                  You have not submitted any pre-bookings while signed in yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {myBookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl bg-cream/60 border border-antique-gold/20 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-royal-maroon">
                          {b.bookingCode}
                        </span>
                        <span className="text-xs font-semibold text-deep-burgundy">
                          Status: {b.status}
                        </span>
                      </div>
                      <p className="font-serif text-lg font-semibold text-deep-burgundy">
                        {b.productName}
                      </p>
                      <p className="text-xs text-dark-text/75 tabular-nums">
                        Weight: {b.requiredWeightGrams} g · Collection: {b.preferredDate}
                        {b.estimatedPriceInr > 0
                          ? ` · Est: ${formatINR(b.estimatedPriceInr)}`
                          : ''}
                      </p>
                      {b.adminNote && (
                        <p className="text-xs text-royal-maroon">
                          Shop Note: {b.adminNote}
                        </p>
                      )}
                      {b.status === 'Pending' && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => void cancelOwnPendingBooking(b.bookingCode)}
                            className="text-xs text-rose-700 underline underline-offset-4 cursor-pointer"
                          >
                            Cancel Pending Request
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
