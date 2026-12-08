import React, { useEffect, useMemo, useState } from 'react';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import {
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { LakshmiGanapatiLogo } from '../components/LakshmiGanapatiLogo';
import { ShareStoreQR } from '../components/ShareStoreQR';
import { useApp } from '../context/AppContext';
import { GOLD_CATEGORIES, SILVER_CATEGORIES } from '../data/seedCatalogue';
import { BOOTSTRAPPED_ADMIN_EMAIL, storage } from '../firebase';
import {
  AvailabilityStatus,
  BookingRecord,
  BookingStatus,
  EnquiryStatus,
  JewelleryProduct,
  ShopSettings,
} from '../types';
import {
  formatFirebaseAuthError,
  isValidAdminEmail,
  validateAdminPasswordPair,
} from '../utils/authValidation';
import { formatINR, MetalType, Purity } from '../utils/pricing';
import { buildWhatsAppEnquiryUrl, isValidEmailOptional } from '../utils/validators';

type AdminTab = 'overview' | 'products' | 'rates' | 'bookings' | 'enquiries' | 'settings' | 'reports';

const PRESET_STUDIO_IMAGES = [
  { label: 'Temple Bridal Necklace', url: '/src/assets/images/gold_necklace_bridal_1796721436764.jpg' },
  { label: 'Heritage Kasu Set', url: '/src/assets/images/hero_temple_gold_1796721436288.jpg' },
  { label: 'Gold Bangles Stack', url: '/src/assets/images/gold_bangles_stack_1796721435594.jpg' },
  { label: 'Gold Ring & Pendant', url: '/src/assets/images/gold_ring_pendant_1796721436999.jpg' },
  { label: 'Silver Lakshmi & Ganesha Idols', url: '/src/assets/images/silver_pooja_idols_1796721437188.jpg' },
  { label: 'Silver Payal & Coin', url: '/src/assets/images/silver_anklets_coins_1796721437217.jpg' },
];

export const AdminDashboardPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    hasPasswordProvider,
    navigate,
    signInWithGoogle,
    signInAdminWithPassword,
    setOrUpdateAdminPassword,
    sendAdminPasswordReset,
    resendVerificationEmail,
    reloadAuthUser,
    logout,
    products,
    usingStarterPreview,
    rates,
    rateHistory,
    settings,
    adminBookings,
    adminEnquiries,
    loadingAdminData,
    loadAdminData,
    publishStarterCatalogue,
    saveProduct,
    deleteProduct,
    saveMetalRates,
    saveShopSettings,
    updateBookingStatus,
    updateEnquiryStatus,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [statusNotice, setStatusNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [savingRates, setSavingRates] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Admin Portal Password Login State
  const [loginEmail, setLoginEmail] = useState(BOOTSTRAPPED_ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginInfo, setLoginInfo] = useState('');
  const [loginNeedsConsoleProvider, setLoginNeedsConsoleProvider] = useState(false);

  // Admin Password Creation / Update State
  const [currentAdminPw, setCurrentAdminPw] = useState('');
  const [newAdminPw, setNewAdminPw] = useState('');
  const [confirmAdminPw, setConfirmAdminPw] = useState('');
  const [showNewAdminPw, setShowNewAdminPw] = useState(false);
  const [savingAdminPw, setSavingAdminPw] = useState(false);
  const [pwNotice, setPwNotice] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwNeedsConsoleProvider, setPwNeedsConsoleProvider] = useState(false);

  const extractErrorMessage = (err: unknown, fallback: string): string => {
    if (err instanceof Error) {
      try {
        const parsed = JSON.parse(err.message);
        if (parsed?.error) return String(parsed.error);
      } catch {
        // Not JSON
      }
      return err.message || fallback;
    }
    return fallback;
  };

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pCode, setPCode] = useState('');
  const [pName, setPName] = useState('');
  const [pMetal, setPMetal] = useState<MetalType>('gold');
  const [pCategory, setPCategory] = useState<string>(GOLD_CATEGORIES[0]);
  const [pPurity, setPPurity] = useState<Purity>('22K');
  const [pWeight, setPWeight] = useState('15');
  const [pMaking, setPMaking] = useState(String(settings.defaultGoldMakingPerGram));
  const [pAvailability, setPAvailability] = useState<AvailabilityStatus>('Available');
  const [pFeatured, setPFeatured] = useState(false);
  const [pBestSeller, setPBestSeller] = useState(false);
  const [pDesc, setPDesc] = useState('');
  const [pImages, setPImages] = useState<string[]>([PRESET_STUDIO_IMAGES[0].url]);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Rates Form State
  const [r24, setR24] = useState(rates ? String(rates.gold24K) : '');
  const [r22, setR22] = useState(rates ? String(rates.gold22K) : '');
  const [r18, setR18] = useState(rates ? String(rates.gold18K) : '');
  const [rs1, setRs1] = useState(rates ? String(rates.silverPerGram) : '');
  const [rs10, setRs10] = useState(rates ? String(rates.silverPer10g) : '');
  const [rsKg, setRsKg] = useState(rates ? String(rates.silverPerKg) : '');
  const [rNote, setRNote] = useState('');

  // Bookings search & reserve state
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingNotes, setBookingNotes] = useState<Record<string, string>>({});

  // Settings Form State
  const [shopForm, setShopForm] = useState<Omit<ShopSettings, 'updatedAt' | 'updatedBy'>>({
    shopName: settings.shopName,
    tagline: settings.tagline,
    address: settings.address,
    phone: settings.phone,
    whatsappNumber: settings.whatsappNumber,
    email: settings.email,
    openingHours: settings.openingHours,
    googleMapsUrl: settings.googleMapsUrl,
    googleMapsEmbedUrl: settings.googleMapsEmbedUrl,
    instagramUrl: settings.instagramUrl,
    facebookUrl: settings.facebookUrl,
    youtubeUrl: settings.youtubeUrl,
    defaultGoldMakingPerGram: settings.defaultGoldMakingPerGram,
    defaultSilverMakingPerGram: settings.defaultSilverMakingPerGram,
    gstPercent: settings.gstPercent,
    aboutHeadline: settings.aboutHeadline,
    aboutStory: settings.aboutStory,
  });

  useEffect(() => {
    if (isAdmin) {
      void loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  useEffect(() => {
    if (rates) {
      setR24(String(rates.gold24K));
      setR22(String(rates.gold22K));
      setR18(String(rates.gold18K));
      setRs1(String(rates.silverPerGram));
      setRs10(String(rates.silverPer10g));
      setRsKg(String(rates.silverPerKg));
    }
  }, [rates]);

  useEffect(() => {
    setShopForm({
      shopName: settings.shopName,
      tagline: settings.tagline,
      address: settings.address,
      phone: settings.phone,
      whatsappNumber: settings.whatsappNumber,
      email: settings.email,
      openingHours: settings.openingHours,
      googleMapsUrl: settings.googleMapsUrl,
      googleMapsEmbedUrl: settings.googleMapsEmbedUrl,
      instagramUrl: settings.instagramUrl,
      facebookUrl: settings.facebookUrl,
      youtubeUrl: settings.youtubeUrl,
      defaultGoldMakingPerGram: settings.defaultGoldMakingPerGram,
      defaultSilverMakingPerGram: settings.defaultSilverMakingPerGram,
      gstPercent: settings.gstPercent,
      aboutHeadline: settings.aboutHeadline,
      aboutStory: settings.aboutStory,
    });
  }, [settings]);

  const kpis = useMemo(() => {
    const goldCount = products.filter((p) => p.metalType === 'gold').length;
    const silverCount = products.filter((p) => p.metalType === 'silver').length;
    const availableCount = products.filter((p) => p.availability === 'Available').length;
    const outCount = products.filter((p) => p.availability === 'Out of Stock').length;
    const pendingBookings = adminBookings.filter((b) => b.status === 'Pending').length;
    const confirmedBookings = adminBookings.filter((b) => b.status === 'Confirmed').length;
    const completedBookings = adminBookings.filter((b) => b.status === 'Completed').length;
    return {
      totalProducts: products.length,
      goldCount,
      silverCount,
      availableCount,
      outCount,
      totalBookings: adminBookings.length,
      pendingBookings,
      confirmedBookings,
      completedBookings,
    };
  }, [products, adminBookings]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    if (!q) return adminBookings;
    return adminBookings.filter(
      (b) =>
        b.bookingCode.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.mobile.toLowerCase().includes(q) ||
        b.productName.toLowerCase().includes(q),
    );
  }, [adminBookings, bookingSearch]);

  const bookingSummaryByDay = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of adminBookings) {
      const day = b.createdAt ? b.createdAt.slice(0, 10) : b.preferredDate;
      counts[day] = (counts[day] || 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => b[0].localeCompare(a[0]));
  }, [adminBookings]);

  const bookingSummaryByMonth = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of adminBookings) {
      const month = b.createdAt ? b.createdAt.slice(0, 7) : b.preferredDate.slice(0, 7);
      counts[month] = (counts[month] || 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => b[0].localeCompare(a[0]));
  }, [adminBookings]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loginLoading) return;
    setLoginError('');
    setLoginInfo('');
    setLoginNeedsConsoleProvider(false);

    if (!isValidAdminEmail(loginEmail)) {
      setLoginError('Please enter a valid administrator email address.');
      return;
    }
    if (!loginPassword) {
      setLoginError('Please enter your administrator password.');
      return;
    }

    setLoginLoading(true);
    try {
      await signInAdminWithPassword(loginEmail, loginPassword);
      setLoginPassword('');
    } catch (err) {
      const formatted = formatFirebaseAuthError(err);
      setLoginError(formatted.message);
      setLoginNeedsConsoleProvider(formatted.needsConsoleEmailProvider);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setLoginError('');
    setLoginInfo('');
    setLoginNeedsConsoleProvider(false);
    if (!isValidAdminEmail(loginEmail)) {
      setLoginError('Enter your administrator email address above to receive a password reset link.');
      return;
    }
    setLoginLoading(true);
    try {
      await sendAdminPasswordReset(loginEmail);
      setLoginInfo(`Password reset link sent to ${loginEmail.trim()}. Check your inbox.`);
    } catch (err) {
      const formatted = formatFirebaseAuthError(err);
      setLoginError(formatted.message);
      setLoginNeedsConsoleProvider(formatted.needsConsoleEmailProvider);
    } finally {
      setLoginLoading(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6">
        <p className="text-sm text-deep-burgundy">Checking administrator credentials...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    const isUnverifiedBootstrappedAdmin =
      Boolean(user) &&
      !user!.emailVerified &&
      (user!.email || '').toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

    return (
      <div className="min-h-screen bg-deep-burgundy flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-cream rounded-2xl border border-antique-gold/40 p-8 space-y-5 shadow-xl">
          <div className="text-center">
            <LakshmiGanapatiLogo variant="transparent" />
            <h1 className="font-serif text-2xl font-semibold text-deep-burgundy mt-3">
              Shop Administrator Portal
            </h1>
            <p className="text-sm text-dark-text/75 mt-1.5">
              {!user
                ? 'Sign in with your administrator email and password—or Google shop owner account—to update products, rates, and bookings.'
                : isUnverifiedBootstrappedAdmin
                  ? `Signed in as ${user.email}, but this email address is not verified yet.`
                  : `Signed in as ${user.email}. This account does not have administrator privileges.`}
            </p>
          </div>

          {!user ? (
            <div className="space-y-4">
              <form noValidate onSubmit={handlePasswordLogin} className="space-y-3">
                <div>
                  <label htmlFor="admin-login-email" className="block text-xs font-semibold text-dark-text mb-1">
                    Admin Email
                  </label>
                  <input
                    id="admin-login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder={BOOTSTRAPPED_ADMIN_EMAIL}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="admin-login-password" className="block text-xs font-semibold text-dark-text">
                      Admin Password
                    </label>
                    <button
                      type="button"
                      onClick={() => void handleForgotPassword()}
                      disabled={loginLoading}
                      className="text-[11px] font-medium text-royal-maroon hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="admin-login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white border border-antique-gold/35 rounded-lg focus:outline-none focus:border-royal-maroon"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-dark-text/60 hover:text-royal-maroon cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1.5">
                    <p>{loginError}</p>
                    {loginNeedsConsoleProvider && (
                      <a
                        href="https://console.firebase.google.com/project/sigma-drake-96t0w/authentication/providers"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block font-semibold underline text-royal-maroon"
                      >
                        Open Firebase Console Authentication Providers
                      </a>
                    )}
                  </div>
                )}

                {loginInfo && (
                  <p className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    {loginInfo}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full py-3 px-5 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>{loginLoading ? 'Signing In...' : 'Sign In with Password'}</span>
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-antique-gold/30" />
                <span className="shrink mx-3 text-[11px] uppercase tracking-wider text-dark-text/55">
                  or
                </span>
                <div className="flex-grow border-t border-antique-gold/30" />
              </div>

              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="w-full py-2.5 px-5 border border-royal-maroon/35 text-royal-maroon text-sm font-semibold rounded-lg hover:bg-warm-ivory transition-colors cursor-pointer"
              >
                Sign In as Shop Owner (Google)
              </button>

              <p className="text-[11px] text-center text-dark-text/65 leading-relaxed">
                First time setting up password login? Sign in with Google above, then create your admin password inside Shop Settings.
              </p>
            </div>
          ) : isUnverifiedBootstrappedAdmin ? (
            <div className="flex flex-col gap-2.5">
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 text-left">
                Email verification is required before modifying products or settings. Click below to send a verification email, or sign in with your verified Google shop owner account.
              </div>
              {loginInfo && (
                <p className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  {loginInfo}
                </p>
              )}
              <button
                type="button"
                onClick={() =>
                  void resendVerificationEmail().then(() =>
                    setLoginInfo(`Verification link sent to ${user.email}.`),
                  )
                }
                className="w-full py-2.5 px-4 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy cursor-pointer"
              >
                Send Verification Email
              </button>
              <button
                type="button"
                onClick={() => void reloadAuthUser()}
                className="w-full py-2.5 px-4 border border-antique-gold/40 text-deep-burgundy text-sm font-medium rounded-lg hover:bg-warm-ivory cursor-pointer"
              >
                I Verified — Reload Status
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full py-2.5 px-4 border border-royal-maroon/35 text-royal-maroon text-sm font-medium rounded-lg hover:bg-warm-ivory cursor-pointer"
              >
                Sign Out / Switch Account
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 inline-flex items-center gap-2 text-left">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>
                  Customer accounts cannot access the Shop Owner Dashboard. Only verified shop administrators are permitted.
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="w-full py-2.5 px-4 bg-royal-maroon text-champagne-gold text-sm font-medium rounded-lg hover:bg-deep-burgundy cursor-pointer"
              >
                Return to Storefront
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full py-2.5 px-4 border border-royal-maroon/35 text-royal-maroon text-sm font-medium rounded-lg hover:bg-warm-ivory cursor-pointer"
              >
                Sign Out / Switch Account
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const resetProductForm = () => {
    setEditingProductId(null);
    setPCode('');
    setPName('');
    setPMetal('gold');
    setPCategory(GOLD_CATEGORIES[0]);
    setPPurity('22K');
    setPWeight('15');
    setPMaking(String(settings.defaultGoldMakingPerGram));
    setPAvailability('Available');
    setPFeatured(false);
    setPBestSeller(false);
    setPDesc('');
    setPImages([PRESET_STUDIO_IMAGES[0].url]);
  };

  const startEditProduct = (p: JewelleryProduct) => {
    setEditingProductId(p.id);
    setPCode(p.productCode);
    setPName(p.name);
    setPMetal(p.metalType);
    setPCategory(p.category);
    setPPurity(p.purity);
    setPWeight(String(p.weightGrams));
    setPMaking(String(p.makingChargesPerGram));
    setPAvailability(p.availability);
    setPFeatured(p.featured);
    setPBestSeller(p.bestSeller);
    setPDesc(p.description);
    setPImages(p.images.length > 0 ? p.images : [PRESET_STUDIO_IMAGES[0].url]);
    setTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingImage(true);
    setStatusNotice('');
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files).slice(0, 4)) {
        const storageRef = ref(storage, `products/${Date.now()}-${file.name}`);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        uploadedUrls.push(url);
      }
      setPImages((prev) => [...prev.filter(Boolean), ...uploadedUrls].slice(0, 5));
      setStatusNotice('Product image(s) uploaded.');
    } catch (err) {
      setStatusNotice(
        err instanceof Error
          ? `Image upload failed: ${err.message}. You can also select a studio image preset or paste an image URL.`
          : 'Image upload failed.',
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProduct) return;
    setStatusNotice('');
    setErrorNotice('');
    setSavingProduct(true);
    try {
      await saveProduct(
        {
          productCode: pCode,
          name: pName,
          metalType: pMetal,
          category: pCategory,
          purity: pPurity,
          weightGrams: Number(pWeight),
          makingChargesPerGram: Number(pMaking),
          description: pDesc,
          images: pImages,
          availability: pAvailability,
          featured: pFeatured,
          bestSeller: pBestSeller,
        },
        editingProductId || undefined,
      );
      resetProductForm();
      setStatusNotice('Product saved to Firestore.');
    } catch (err) {
      setErrorNotice(extractErrorMessage(err, 'Could not save product. Please check your entries.'));
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSaveRates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingRates) return;
    setStatusNotice('');
    setErrorNotice('');
    setSavingRates(true);
    try {
      await saveMetalRates({
        gold24K: Number(r24) || 0,
        gold22K: Number(r22) || 0,
        gold18K: Number(r18) || 0,
        silverPerGram: Number(rs1) || 0,
        silverPer10g: Number(rs10) || 0,
        silverPerKg: Number(rsKg) || 0,
        note: rNote,
      });
      setRNote('');
      setStatusNotice('Gold and silver rates updated across the store and logged to rate history.');
    } catch (err) {
      setErrorNotice(extractErrorMessage(err, 'Could not publish metal rates. Please try again.'));
    } finally {
      setSavingRates(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingSettings) return;
    setStatusNotice('');
    setErrorNotice('');

    if (shopForm.shopName.trim().length < 2) {
      setErrorNotice('Shop Name must be at least 2 characters long.');
      return;
    }
    if (shopForm.tagline.trim().length < 2) {
      setErrorNotice('Tagline must be at least 2 characters long.');
      return;
    }
    if (!isValidEmailOptional(shopForm.email)) {
      setErrorNotice('Please enter a valid contact email address or leave it blank.');
      return;
    }
    if (
      !Number.isFinite(Number(shopForm.gstPercent)) ||
      Number(shopForm.gstPercent) < 0 ||
      Number(shopForm.gstPercent) > 50
    ) {
      setErrorNotice('Applicable Tax / GST (%) must be between 0 and 50.');
      return;
    }

    setSavingSettings(true);
    try {
      await saveShopSettings(shopForm);
      setStatusNotice('Shop settings saved successfully.');
    } catch (err) {
      setErrorNotice(
        extractErrorMessage(err, 'Could not save shop settings. Please verify your entries and try again.'),
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingAdminPw) return;
    setPwNotice('');
    setPwError('');
    setPwNeedsConsoleProvider(false);

    const validationError = validateAdminPasswordPair(newAdminPw, confirmAdminPw);
    if (validationError) {
      setPwError(validationError);
      return;
    }

    setSavingAdminPw(true);
    try {
      await setOrUpdateAdminPassword(newAdminPw, currentAdminPw);
      setCurrentAdminPw('');
      setNewAdminPw('');
      setConfirmAdminPw('');
      setPwNotice(
        `Admin password saved! You can now sign in on the Admin portal using ${user.email} and this password to update products, rates, and bookings.`,
      );
    } catch (err) {
      const formatted = formatFirebaseAuthError(err);
      setPwError(formatted.message);
      setPwNeedsConsoleProvider(formatted.needsConsoleEmailProvider);
    } finally {
      setSavingAdminPw(false);
    }
  };

  const exportExcel = (
    filename: string,
    sheetName: string,
    rows: Record<string, string | number | boolean>[],
  ) => {
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  const exportPdf = (title: string, lines: string[], filename: string) => {
    const docPdf = new jsPDF();
    docPdf.setFontSize(16);
    docPdf.text(`Lakshmi Ganapati Jewellery - ${title}`, 14, 18);
    docPdf.setFontSize(10);
    docPdf.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 14, 25);
    let y = 34;
    for (const line of lines) {
      if (y > 280) {
        docPdf.addPage();
        y = 18;
      }
      docPdf.text(line.slice(0, 95), 14, y);
      y += 6.5;
    }
    docPdf.save(`${filename}.pdf`);
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* ADMIN HEADER */}
      <div className="bg-deep-burgundy text-champagne-gold border-b border-antique-gold/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <LakshmiGanapatiLogo variant="admin" />
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="text-champagne-gold/80">{user.email}</span>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-3 py-1.5 rounded-lg border border-antique-gold/40 text-champagne-gold hover:bg-royal-maroon inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* TABS */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto">
          {(
            [
              ['overview', 'Overview'],
              ['products', 'Products'],
              ['rates', 'Gold & Silver Rates'],
              ['bookings', `Bookings (${adminBookings.length})`],
              ['enquiries', `Enquiries (${adminEnquiries.length})`],
              ['settings', 'Shop Settings'],
              ['reports', 'Reports & Export'],
            ] as [AdminTab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-4 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                tab === key
                  ? 'border-antique-gold text-white bg-royal-maroon/50'
                  : 'border-transparent text-champagne-gold/75 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {statusNotice && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-sm">
            {statusNotice}
          </div>
        )}

        {errorNotice && (
          <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-4 py-3 text-sm">
            {errorNotice}
          </div>
        )}

        {usingStarterPreview && (
          <div className="bg-white border border-antique-gold/40 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-serif text-lg font-semibold text-deep-burgundy">
                Catalogue Database is Empty
              </p>
              <p className="text-xs text-dark-text/75 mt-0.5">
                The storefront is currently displaying the starter jewellery showcase. Publish the starter items into Firestore so you can edit, reserve, or remove them.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setStatusNotice('');
                setErrorNotice('');
                void publishStarterCatalogue()
                  .then(() => setStatusNotice('Starter catalogue published to Firestore.'))
                  .catch((err) =>
                    setErrorNotice(extractErrorMessage(err, 'Could not publish starter catalogue.')),
                  );
              }}
              className="px-4 py-2.5 bg-royal-maroon text-champagne-gold text-xs font-semibold rounded-lg hover:bg-deep-burgundy whitespace-nowrap cursor-pointer"
            >
              Publish Starter Catalogue to Database
            </button>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {!hasPasswordProvider && (
              <div className="bg-white border border-antique-gold/40 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <KeyRound className="w-5 h-5 text-royal-maroon shrink-0 mt-0.5" />
                  <div>
                    <p className="font-serif text-lg font-semibold text-deep-burgundy">
                      Create Your Admin Login Password
                    </p>
                    <p className="text-xs text-dark-text/75 mt-0.5">
                      Set a password for {user.email} so you can log in directly with your email &amp; password anytime to update product details.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('settings')}
                  className="px-4 py-2 bg-royal-maroon text-champagne-gold text-xs font-semibold rounded-lg hover:bg-deep-burgundy whitespace-nowrap cursor-pointer"
                >
                  Set Admin Password
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                ['Total Products', kpis.totalProducts],
                ['Gold Products', kpis.goldCount],
                ['Silver Products', kpis.silverCount],
                ['Available Products', kpis.availableCount],
                ['Out-of-Stock', kpis.outCount],
                ['Total Bookings', kpis.totalBookings],
                ['Pending Bookings', kpis.pendingBookings],
                ['Confirmed Bookings', kpis.confirmedBookings],
                ['Completed Bookings', kpis.completedBookings],
                ['Contact Enquiries', adminEnquiries.length],
              ].map(([label, val]) => (
                <div key={String(label)} className="bg-white border border-antique-gold/25 rounded-xl p-5">
                  <p className="text-xs text-dark-text/65">{label}</p>
                  <p className="font-serif text-3xl font-bold text-deep-burgundy mt-1 tabular-nums">
                    {val}
                  </p>
                </div>
              ))}
            </div>

            <ShareStoreQR allowCustomUrl />
          </div>
        )}

        {/* PRODUCTS TAB */}
        {tab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveProduct}
              className="lg:col-span-5 bg-white border border-antique-gold/25 rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-deep-burgundy">
                  {editingProductId ? 'Edit Product' : 'Add New Jewellery'}
                </h2>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="text-xs text-royal-maroon underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Product ID *</label>
                  <input
                    type="text"
                    required
                    value={pCode}
                    onChange={(e) => setPCode(e.target.value)}
                    placeholder="LGJ-G106"
                    className="w-full px-3 py-2 text-sm font-mono border border-antique-gold/35 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Metal Type *</label>
                  <select
                    value={pMetal}
                    onChange={(e) => {
                      const next = e.target.value as MetalType;
                      setPMetal(next);
                      setPCategory(next === 'gold' ? GOLD_CATEGORIES[0] : SILVER_CATEGORIES[0]);
                      setPPurity(next === 'gold' ? '22K' : '999 Silver');
                      setPMaking(
                        String(
                          next === 'gold'
                            ? settings.defaultGoldMakingPerGram
                            : settings.defaultSilverMakingPerGram,
                        ),
                      );
                    }}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg bg-white"
                  >
                    <option value="gold">Gold</option>
                    <option value="silver">Silver</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg bg-white"
                  >
                    {(pMetal === 'gold' ? GOLD_CATEGORIES : SILVER_CATEGORIES).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Purity *</label>
                  <select
                    value={pPurity}
                    onChange={(e) => setPPurity(e.target.value as Purity)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg bg-white"
                  >
                    {pMetal === 'gold' ? (
                      <>
                        <option value="24K">24K</option>
                        <option value="22K">22K</option>
                        <option value="18K">18K</option>
                      </>
                    ) : (
                      <>
                        <option value="999 Silver">999 Silver</option>
                        <option value="925 Sterling">925 Sterling</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Weight (g) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    required
                    value={pWeight}
                    onChange={(e) => setPWeight(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Making (₹/g) *</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={pMaking}
                    onChange={(e) => setPMaking(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Status *</label>
                  <select
                    value={pAvailability}
                    onChange={(e) => setPAvailability(e.target.value as AvailabilityStatus)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg bg-white"
                  >
                    <option value="Available">Available</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                />
              </div>

              {/* IMAGES */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold">Product Images (Max 5)</label>
                <div className="flex flex-wrap gap-2">
                  <label className="px-3 py-2 border border-royal-maroon/35 rounded-lg text-xs font-medium text-royal-maroon hover:bg-warm-ivory inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Images'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => void handleImageUpload(e)}
                      className="hidden"
                    />
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (!e.target.value) return;
                      setPImages((prev) =>
                        prev.includes(e.target.value) ? prev : [...prev, e.target.value].slice(0, 5),
                      );
                    }}
                    className="px-3 py-2 text-xs border border-antique-gold/35 rounded-lg bg-white"
                  >
                    <option value="">+ Add Studio Photo</option>
                    {PRESET_STUDIO_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  {pImages.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={url}
                        onChange={(e) =>
                          setPImages((prev) => prev.map((u, i) => (i === idx ? e.target.value : u)))
                        }
                        className="flex-1 px-2.5 py-1.5 text-xs border border-antique-gold/30 rounded-lg"
                      />
                      {pImages.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setPImages((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 text-rose-700 cursor-pointer"
                          aria-label="Remove image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-5 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                  />
                  <span>Featured on Homepage</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pBestSeller}
                    onChange={(e) => setPBestSeller(e.target.checked)}
                  />
                  <span>Best Seller</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProduct}
                className="w-full py-2.5 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {savingProduct ? 'Saving...' : editingProductId ? 'Update Product' : 'Save Product'}
                </span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-antique-gold/25 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-antique-gold/20 flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-deep-burgundy">
                  Catalogue Items ({products.length})
                </h2>
              </div>
              <div className="divide-y divide-antique-gold/15">
                {products.map((p) => (
                  <div key={p.id} className="p-4 flex items-center gap-4">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-16 h-12 object-cover rounded-lg bg-warm-ivory shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-base font-semibold text-deep-burgundy truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-dark-text/70 tabular-nums">
                        {p.productCode} · {p.purity} · {p.weightGrams} g · {p.availability}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditProduct(p)}
                        className="px-3 py-1.5 text-xs font-medium border border-antique-gold/40 rounded-lg hover:bg-warm-ivory cursor-pointer"
                      >
                        Edit
                      </button>
                      {!p.isStarterPreview && (
                        <button
                          type="button"
                          onClick={() => {
                            setStatusNotice('');
                            setErrorNotice('');
                            void deleteProduct(p.id)
                              .then(() => setStatusNotice(`Removed ${p.name}.`))
                              .catch((err) =>
                                setErrorNotice(extractErrorMessage(err, 'Could not remove product.')),
                              );
                          }}
                          aria-label={`Delete ${p.name}`}
                          className="p-2 text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* RATES TAB */}
        {tab === 'rates' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveRates}
              className="lg:col-span-5 bg-white border border-antique-gold/25 rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-serif text-2xl font-semibold text-deep-burgundy">
                Update Gold &amp; Silver Rates (₹)
              </h2>
              <p className="text-xs text-dark-text/70">
                Updating rates refreshes estimated product prices across the storefront immediately and records an entry in Rate History.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">24K Gold / g *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={r24}
                    onChange={(e) => setR24(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">22K Gold / g *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={r22}
                    onChange={(e) => setR22(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">18K Gold / g *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={r18}
                    onChange={(e) => setR18(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Silver / 1 g *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={rs1}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRs1(val);
                      const num = Number(val);
                      if (Number.isFinite(num) && num >= 0) {
                        setRs10(String(Math.round(num * 10)));
                        setRsKg(String(Math.round(num * 1000)));
                      }
                    }}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Silver / 10 g *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={rs10}
                    onChange={(e) => setRs10(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Silver / 1 kg *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={rsKg}
                    onChange={(e) => setRsKg(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Update Note / Correction Reason</label>
                <input
                  type="text"
                  value={rNote}
                  onChange={(e) => setRNote(e.target.value)}
                  placeholder="e.g., Morning shop rate update"
                  className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                />
              </div>

              <button
                type="submit"
                disabled={savingRates}
                className="w-full py-2.5 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy disabled:opacity-60 cursor-pointer"
              >
                {savingRates ? 'Publishing Rates...' : 'Publish Metal Rates'}
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-antique-gold/25 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-antique-gold/20">
                <h2 className="font-serif text-xl font-semibold text-deep-burgundy">
                  Rate Update History ({rateHistory.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="bg-warm-ivory/60 border-b border-antique-gold/20">
                    <tr>
                      <th className="py-3 px-4">Date &amp; Time</th>
                      <th className="py-3 px-3">24K</th>
                      <th className="py-3 px-3">22K</th>
                      <th className="py-3 px-3">18K</th>
                      <th className="py-3 px-3">Silver/g</th>
                      <th className="py-3 px-4">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-antique-gold/15">
                    {rateHistory.map((h, i) => (
                      <tr key={`${h.updatedAt}-${i}`}>
                        <td className="py-3 px-4">
                          {h.updatedAt ? new Date(h.updatedAt).toLocaleString('en-IN') : '—'}
                        </td>
                        <td className="py-3 px-3">{formatINR(h.gold24K)}</td>
                        <td className="py-3 px-3">{formatINR(h.gold22K)}</td>
                        <td className="py-3 px-3">{formatINR(h.gold18K)}</td>
                        <td className="py-3 px-3">{formatINR(h.silverPerGram)}</td>
                        <td className="py-3 px-4">{h.note || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {tab === 'bookings' && (
          <div className="bg-white border border-antique-gold/25 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-semibold text-deep-burgundy">
                Customer Pre-Bookings
              </h2>
              <div className="flex gap-2">
                <input
                  type="search"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Search reference, name, mobile..."
                  className="px-3.5 py-2 text-sm border border-antique-gold/35 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() =>
                    exportExcel(
                      'lgj-bookings',
                      'Bookings',
                      adminBookings.map((b) => ({
                        BookingCode: b.bookingCode,
                        Customer: b.customerName,
                        Mobile: b.mobile,
                        Email: b.email,
                        Product: b.productName,
                        ProductCode: b.productCode,
                        WeightGrams: b.requiredWeightGrams,
                        PreferredDate: b.preferredDate,
                        Status: b.status,
                        EstimatedINR: b.estimatedPriceInr,
                      })),
                    )
                  }
                  className="px-3.5 py-2 border border-royal-maroon/35 text-royal-maroon text-xs font-semibold rounded-lg hover:bg-warm-ivory cursor-pointer"
                >
                  Export Excel
                </button>
              </div>
            </div>

            {loadingAdminData ? (
              <p className="text-sm text-dark-text/65">Loading bookings...</p>
            ) : filteredBookings.length === 0 ? (
              <p className="text-sm text-dark-text/70 py-6">No bookings match your search.</p>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((b: BookingRecord) => {
                  const noteVal = bookingNotes[b.bookingCode] ?? b.adminNote;
                  const waLink = buildWhatsAppEnquiryUrl({
                    whatsappNumber: b.mobile,
                    productName: b.productName,
                    productCode: b.productCode,
                    weightGrams: b.requiredWeightGrams,
                    customerMessage: `Regarding your booking ${b.bookingCode} (${b.status}).`,
                  });
                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl bg-cream/60 border border-antique-gold/25 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-bold text-royal-maroon">
                            {b.bookingCode}
                          </span>
                          <span className="mx-2 text-dark-text/30">·</span>
                          <span className="font-semibold text-sm text-deep-burgundy">
                            {b.customerName}
                          </span>
                          <span className="mx-2 text-dark-text/30">·</span>
                          <span className="text-xs font-mono">{b.mobile}</span>
                          {b.email && (
                            <>
                              <span className="mx-2 text-dark-text/30">·</span>
                              <span className="text-xs">{b.email}</span>
                            </>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-royal-maroon">
                          Current: {b.status}
                        </span>
                      </div>

                      <p className="text-sm text-dark-text/85 tabular-nums">
                        {b.productName} ({b.productCode}) · {b.requiredWeightGrams} g · Collection:{' '}
                        {b.preferredDate}
                        {b.estimatedPriceInr > 0 ? ` · Est: ${formatINR(b.estimatedPriceInr)}` : ''}
                      </p>
                      {b.message && (
                        <p className="text-xs text-dark-text/70">Customer Note: {b.message}</p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={noteVal}
                          onChange={(e) =>
                            setBookingNotes((prev) => ({
                              ...prev,
                              [b.bookingCode]: e.target.value,
                            }))
                          }
                          placeholder="Optional owner note..."
                          className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-white border border-antique-gold/35 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setStatusNotice('');
                            setErrorNotice('');
                            void updateBookingStatus(b.bookingCode, 'Confirmed', noteVal, {
                              productId: b.productId,
                              availability: 'Reserved',
                            })
                              .then(() => setStatusNotice(`Booking ${b.bookingCode} confirmed.`))
                              .catch((err) =>
                                setErrorNotice(extractErrorMessage(err, 'Could not update booking.')),
                              );
                          }}
                          className="px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          Confirm &amp; Reserve
                        </button>
                        <select
                          value={b.status}
                          onChange={(e) => {
                            setStatusNotice('');
                            setErrorNotice('');
                            void updateBookingStatus(
                              b.bookingCode,
                              e.target.value as BookingStatus,
                              noteVal,
                            )
                              .then(() => setStatusNotice(`Updated ${b.bookingCode} status.`))
                              .catch((err) =>
                                setErrorNotice(extractErrorMessage(err, 'Could not update booking.')),
                              );
                          }}
                          aria-label={`Change status for ${b.bookingCode}`}
                          className="px-2.5 py-1.5 text-xs bg-white border border-antique-gold/35 rounded-lg"
                        >
                          {(
                            [
                              'Pending',
                              'Confirmed',
                              'Processing',
                              'Ready for Collection',
                              'Completed',
                              'Cancelled',
                            ] as BookingStatus[]
                          ).map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        {waLink && (
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 border border-royal-maroon/35 text-royal-maroon text-xs font-medium rounded-lg hover:bg-white"
                          >
                            WhatsApp Customer
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ENQUIRIES TAB */}
        {tab === 'enquiries' && (
          <div className="bg-white border border-antique-gold/25 rounded-2xl p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-deep-burgundy">
              Direct Purchase &amp; Contact Enquiries
            </h2>
            {adminEnquiries.length === 0 ? (
              <p className="text-sm text-dark-text/70 py-6">No customer enquiries submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {adminEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="p-4 rounded-xl bg-cream/60 border border-antique-gold/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-royal-maroon uppercase tracking-wider">
                        {enq.type === 'purchase_enquiry' ? 'Purchase Enquiry' : 'Contact Message'}
                        {enq.productCode ? ` · ${enq.productName} (${enq.productCode})` : ''}
                      </p>
                      <p className="font-semibold text-sm text-deep-burgundy">
                        {enq.name} · <span className="font-mono">{enq.mobile}</span>
                        {enq.email ? ` · ${enq.email}` : ''}
                      </p>
                      {enq.subject && <p className="text-xs font-medium">{enq.subject}</p>}
                      <p className="text-sm text-dark-text/80">{enq.message}</p>
                    </div>
                    <select
                      value={enq.status}
                      onChange={(e) =>
                        void updateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                      }
                      aria-label={`Status for enquiry from ${enq.name}`}
                      className="px-3 py-2 text-xs bg-white border border-antique-gold/35 rounded-lg shrink-0"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SHOP SETTINGS TAB */}
        {tab === 'settings' && (
          <div className="space-y-8">
            <form
              noValidate
              onSubmit={handleSaveAdminPassword}
              className="bg-white border border-antique-gold/25 rounded-2xl p-6 sm:p-8 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-deep-burgundy">
                    Admin Password &amp; Login Security
                  </h2>
                  <p className="text-xs text-dark-text/70 mt-1">
                    {hasPasswordProvider
                      ? `Password login is active for ${user.email}. You can update your admin password below.`
                      : `Create a password for ${user.email} so you can log in directly with Email & Password to manage products, rates, and bookings.`}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold self-start ${
                    hasPasswordProvider
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{hasPasswordProvider ? 'Password Active' : 'Password Not Set'}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {hasPasswordProvider && (
                  <div>
                    <label htmlFor="admin-current-pw" className="block text-xs font-semibold mb-1">
                      Current Password (if prompted)
                    </label>
                    <input
                      id="admin-current-pw"
                      type="password"
                      value={currentAdminPw}
                      onChange={(e) => setCurrentAdminPw(e.target.value)}
                      placeholder="Current admin password"
                      className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="admin-new-pw" className="block text-xs font-semibold mb-1">
                    {hasPasswordProvider ? 'New Admin Password *' : 'Create Admin Password *'}
                  </label>
                  <div className="relative">
                    <input
                      id="admin-new-pw"
                      type={showNewAdminPw ? 'text' : 'password'}
                      value={newAdminPw}
                      onChange={(e) => setNewAdminPw(e.target.value)}
                      placeholder="Min 8 chars, letters & numbers"
                      className="w-full pl-3 pr-9 py-2 text-sm border border-antique-gold/35 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewAdminPw((prev) => !prev)}
                      aria-label={showNewAdminPw ? 'Hide new password' : 'Show new password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-dark-text/60 hover:text-royal-maroon cursor-pointer"
                    >
                      {showNewAdminPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-confirm-pw" className="block text-xs font-semibold mb-1">
                    Confirm Admin Password *
                  </label>
                  <input
                    id="admin-confirm-pw"
                    type={showNewAdminPw ? 'text' : 'password'}
                    value={confirmAdminPw}
                    onChange={(e) => setConfirmAdminPw(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
              </div>

              {pwNotice && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-sm">
                  {pwNotice}
                </div>
              )}

              {pwError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-4 py-3 text-sm space-y-1.5">
                  <p>{pwError}</p>
                  {pwNeedsConsoleProvider && (
                    <a
                      href="https://console.firebase.google.com/project/sigma-drake-96t0w/authentication/providers"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block font-semibold underline text-royal-maroon"
                    >
                      Enable Email/Password in Firebase Console
                    </a>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={savingAdminPw}
                className="px-6 py-2.5 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>
                  {savingAdminPw
                    ? 'Saving Password...'
                    : hasPasswordProvider
                      ? 'Update Admin Password'
                      : 'Create Admin Password'}
                </span>
              </button>
            </form>

            <form
              noValidate
              onSubmit={handleSaveSettings}
              className="bg-white border border-antique-gold/25 rounded-2xl p-6 sm:p-8 space-y-6"
            >
              <h2 className="font-serif text-2xl font-semibold text-deep-burgundy">
                Shop Profile, Location, Tax &amp; Contact Settings
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Shop Name *</label>
                  <input
                    type="text"
                    value={shopForm.shopName}
                    onChange={(e) => setShopForm({ ...shopForm, shopName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Tagline *</label>
                  <input
                    type="text"
                    value={shopForm.tagline}
                    onChange={(e) => setShopForm({ ...shopForm, tagline: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={shopForm.phone}
                    onChange={(e) => setShopForm({ ...shopForm, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    value={shopForm.whatsappNumber}
                    onChange={(e) => setShopForm({ ...shopForm, whatsappNumber: e.target.value })}
                    placeholder="919876543210"
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Contact Email</label>
                  <input
                    type="text"
                    value={shopForm.email}
                    onChange={(e) => setShopForm({ ...shopForm, email: e.target.value })}
                    placeholder="shop@example.com"
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Opening Hours</label>
                  <input
                    type="text"
                    value={shopForm.openingHours}
                    onChange={(e) => setShopForm({ ...shopForm, openingHours: e.target.value })}
                    placeholder="Mon–Sat: 10:00 AM – 8:30 PM"
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Complete Shop Address</label>
                <textarea
                  rows={2}
                  value={shopForm.address}
                  onChange={(e) => setShopForm({ ...shopForm, address: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Google Maps Directions URL</label>
                  <input
                    type="text"
                    value={shopForm.googleMapsUrl}
                    onChange={(e) => setShopForm({ ...shopForm, googleMapsUrl: e.target.value })}
                    placeholder="https://maps.google.com/?q=..."
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Google Maps Embed URL (or iframe snippet)
                  </label>
                  <input
                    type="text"
                    value={shopForm.googleMapsEmbedUrl}
                    onChange={(e) => setShopForm({ ...shopForm, googleMapsEmbedUrl: e.target.value })}
                    placeholder="https://www.google.com/maps/embed?pb=... or paste <iframe>"
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Default Gold Making (₹/g)</label>
                  <input
                    type="number"
                    min="0"
                    value={shopForm.defaultGoldMakingPerGram}
                    onChange={(e) =>
                      setShopForm({
                        ...shopForm,
                        defaultGoldMakingPerGram: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Default Silver Making (₹/g)</label>
                  <input
                    type="number"
                    min="0"
                    value={shopForm.defaultSilverMakingPerGram}
                    onChange={(e) =>
                      setShopForm({
                        ...shopForm,
                        defaultSilverMakingPerGram: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Applicable Tax / GST (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="50"
                    value={shopForm.gstPercent}
                    onChange={(e) =>
                      setShopForm({ ...shopForm, gstPercent: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Instagram URL</label>
                  <input
                    type="text"
                    value={shopForm.instagramUrl}
                    onChange={(e) => setShopForm({ ...shopForm, instagramUrl: e.target.value })}
                    placeholder="https://instagram.com/..."
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Facebook URL</label>
                  <input
                    type="text"
                    value={shopForm.facebookUrl}
                    onChange={(e) => setShopForm({ ...shopForm, facebookUrl: e.target.value })}
                    placeholder="https://facebook.com/..."
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">YouTube URL</label>
                  <input
                    type="text"
                    value={shopForm.youtubeUrl}
                    onChange={(e) => setShopForm({ ...shopForm, youtubeUrl: e.target.value })}
                    placeholder="https://youtube.com/..."
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">About Us Headline</label>
                  <input
                    type="text"
                    value={shopForm.aboutHeadline}
                    onChange={(e) => setShopForm({ ...shopForm, aboutHeadline: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">About Us Brand Story</label>
                  <textarea
                    rows={3}
                    value={shopForm.aboutStory}
                    onChange={(e) => setShopForm({ ...shopForm, aboutStory: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-antique-gold/35 rounded-lg"
                  />
                </div>
              </div>

              {statusNotice && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-sm">
                  {statusNotice}
                </div>
              )}

              {errorNotice && (
                <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-4 py-3 text-sm">
                  {errorNotice}
                </div>
              )}

              <button
                type="submit"
                disabled={savingSettings}
                className="px-6 py-2.5 bg-royal-maroon text-champagne-gold text-sm font-semibold rounded-lg hover:bg-deep-burgundy disabled:opacity-60 cursor-pointer"
              >
                {savingSettings ? 'Saving Shop Settings...' : 'Save Shop Settings'}
              </button>
            </form>
          </div>
        )}

        {/* REPORTS & EXPORTS TAB */}
        {tab === 'reports' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-antique-gold/25 rounded-2xl p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-deep-burgundy">
                  Product Inventory Report
                </h2>
                <p className="text-xs text-dark-text/70">
                  Export all {products.length} products with weight, purity, making charges, and availability.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      exportExcel(
                        'lgj-products-report',
                        'Products',
                        products.map((p) => ({
                          Code: p.productCode,
                          Name: p.name,
                          Metal: p.metalType,
                          Category: p.category,
                          Purity: p.purity,
                          WeightGrams: p.weightGrams,
                          MakingPerGram: p.makingChargesPerGram,
                          Status: p.availability,
                        })),
                      )
                    }
                    className="px-3.5 py-2 bg-royal-maroon text-champagne-gold text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportPdf(
                        'Product Report',
                        products.map(
                          (p) =>
                            `${p.productCode} | ${p.name} | ${p.purity} | ${p.weightGrams}g | ${p.availability}`,
                        ),
                        'lgj-products-report',
                      )
                    }
                    className="px-3.5 py-2 border border-royal-maroon/35 text-royal-maroon text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-antique-gold/25 rounded-2xl p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-deep-burgundy">
                  Pre-Booking Report
                </h2>
                <p className="text-xs text-dark-text/70">
                  Export all {adminBookings.length} booking requests with status, preferred dates, and customer contacts.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      exportExcel(
                        'lgj-bookings-report',
                        'Bookings',
                        adminBookings.map((b) => ({
                          Reference: b.bookingCode,
                          Customer: b.customerName,
                          Mobile: b.mobile,
                          Product: b.productName,
                          WeightGrams: b.requiredWeightGrams,
                          PreferredDate: b.preferredDate,
                          Status: b.status,
                        })),
                      )
                    }
                    className="px-3.5 py-2 bg-royal-maroon text-champagne-gold text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportPdf(
                        'Bookings Report',
                        adminBookings.map(
                          (b) =>
                            `${b.bookingCode} | ${b.customerName} (${b.mobile}) | ${b.productName} | ${b.status}`,
                        ),
                        'lgj-bookings-report',
                      )
                    }
                    className="px-3.5 py-2 border border-royal-maroon/35 text-royal-maroon text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-antique-gold/25 rounded-2xl p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-deep-burgundy">
                  Gold &amp; Silver Rate History
                </h2>
                <p className="text-xs text-dark-text/70">
                  Export all {rateHistory.length} recorded rate changes with dates and notes.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      exportExcel(
                        'lgj-rate-history',
                        'RateHistory',
                        rateHistory.map((r) => ({
                          UpdatedAt: r.updatedAt,
                          Gold24K: r.gold24K,
                          Gold22K: r.gold22K,
                          Gold18K: r.gold18K,
                          SilverPerGram: r.silverPerGram,
                          SilverPer10g: r.silverPer10g,
                          SilverPerKg: r.silverPerKg,
                          Note: r.note || '',
                        })),
                      )
                    }
                    className="px-3.5 py-2 bg-royal-maroon text-champagne-gold text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportPdf(
                        'Gold & Silver Rate History',
                        rateHistory.map(
                          (r) =>
                            `${r.updatedAt} | 24K:${r.gold24K} | 22K:${r.gold22K} | 18K:${r.gold18K} | Ag/g:${r.silverPerGram}`,
                        ),
                        'lgj-rate-history',
                      )
                    }
                    className="px-3.5 py-2 border border-royal-maroon/35 text-royal-maroon text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-antique-gold/25 rounded-2xl p-6">
                <h3 className="font-serif text-xl font-semibold text-deep-burgundy mb-3">
                  Daily Booking Summary
                </h3>
                {bookingSummaryByDay.length === 0 ? (
                  <p className="text-xs text-dark-text/65">No daily bookings recorded yet.</p>
                ) : (
                  <ul className="divide-y divide-antique-gold/15 text-sm tabular-nums">
                    {bookingSummaryByDay.map(([day, count]) => (
                      <li key={day} className="py-2 flex justify-between">
                        <span>{day}</span>
                        <span className="font-semibold text-royal-maroon">{count} bookings</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="bg-white border border-antique-gold/25 rounded-2xl p-6">
                <h3 className="font-serif text-xl font-semibold text-deep-burgundy mb-3">
                  Monthly Booking Summary
                </h3>
                {bookingSummaryByMonth.length === 0 ? (
                  <p className="text-xs text-dark-text/65">No monthly bookings recorded yet.</p>
                ) : (
                  <ul className="divide-y divide-antique-gold/15 text-sm tabular-nums">
                    {bookingSummaryByMonth.map(([month, count]) => (
                      <li key={month} className="py-2 flex justify-between">
                        <span>{month}</span>
                        <span className="font-semibold text-royal-maroon">{count} bookings</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
