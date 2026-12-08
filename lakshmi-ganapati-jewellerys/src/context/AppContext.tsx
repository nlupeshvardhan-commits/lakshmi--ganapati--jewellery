import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  EmailAuthProvider,
  linkWithCredential,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { DEFAULT_SHOP_SETTINGS, STARTER_PRODUCTS } from '../data/seedCatalogue';
import {
  AppRoute,
  BookingRecord,
  BookingStatus,
  BookingStatusLookup,
  CustomerProfile,
  EnquiryRecord,
  EnquiryStatus,
  JewelleryProduct,
  ShopSettings,
} from '../types';
import {
  calculateJewelleryPrice,
  getRatePerGramForPurity,
  MetalRatesData,
} from '../utils/pricing';
import { generateBookingCode, sanitizeShopSettingsPayload } from '../utils/validators';

interface AppContextValue {
  route: AppRoute;
  selectedProductId: string | null;
  navigate: (route: AppRoute, productId?: string | null) => void;

  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  hasPasswordProvider: boolean;
  signInWithGoogle: () => Promise<void>;
  signInAdminWithPassword: (email: string, password: string) => Promise<void>;
  setOrUpdateAdminPassword: (newPassword: string, currentPassword?: string) => Promise<void>;
  sendAdminPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  reloadAuthUser: () => Promise<void>;
  logout: () => Promise<void>;

  settings: ShopSettings;
  rates: MetalRatesData | null;
  rateHistory: MetalRatesData[];
  products: JewelleryProduct[];
  usingStarterPreview: boolean;
  loadingStorefront: boolean;
  refreshStorefront: () => Promise<void>;

  enquiryList: JewelleryProduct[];
  addToEnquiryList: (product: JewelleryProduct) => void;
  removeFromEnquiryList: (productId: string) => void;
  isInEnquiryList: (productId: string) => boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  getProductEstimatedPrice: (product: JewelleryProduct) => number | null;

  submitPreBooking: (input: {
    product: JewelleryProduct;
    requiredWeightGrams: number;
    customerName: string;
    mobile: string;
    email: string;
    preferredDate: string;
    message: string;
  }) => Promise<BookingRecord>;
  lookupBookingStatus: (bookingCode: string) => Promise<BookingStatusLookup | null>;
  submitEnquiry: (input: {
    type: 'purchase_enquiry' | 'contact';
    product?: JewelleryProduct | null;
    name: string;
    mobile: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<void>;

  customerProfile: CustomerProfile | null;
  myBookings: BookingRecord[];
  loadingAccount: boolean;
  loadCustomerAccount: () => Promise<void>;
  saveCustomerProfile: (data: { name: string; phone: string; address: string }) => Promise<void>;
  cancelOwnPendingBooking: (bookingCode: string) => Promise<void>;

  // Admin operations
  adminBookings: BookingRecord[];
  adminEnquiries: EnquiryRecord[];
  loadingAdminData: boolean;
  loadAdminData: () => Promise<void>;
  publishStarterCatalogue: () => Promise<void>;
  saveProduct: (
    product: Omit<JewelleryProduct, 'id' | 'createdAt' | 'updatedAt' | 'isStarterPreview'>,
    existingId?: string,
  ) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  saveMetalRates: (input: {
    gold24K: number;
    gold22K: number;
    gold18K: number;
    silverPerGram: number;
    silverPer10g: number;
    silverPerKg: number;
    note: string;
  }) => Promise<void>;
  saveShopSettings: (next: Omit<ShopSettings, 'updatedAt' | 'updatedBy'>) => Promise<void>;
  updateBookingStatus: (
    bookingCode: string,
    status: BookingStatus,
    adminNote: string,
    alsoReserveProduct?: { productId: string; availability: JewelleryProduct['availability'] },
  ) => Promise<void>;
  updateEnquiryStatus: (enquiryId: string, status: EnquiryStatus) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function toIsoString(value: unknown): string {
  if (!value) return '';
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    const secs = (value as { seconds: number }).seconds;
    return new Date(secs * 1000).toISOString();
  }
  return '';
}

function parseRouteFromHash(): { route: AppRoute; productId: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'home', productId: null };
  const [segment, param] = raw.split('/');
  const validRoutes: AppRoute[] = [
    'home',
    'gold',
    'silver',
    'collections',
    'rates',
    'calculator',
    'prebook',
    'about',
    'contact',
    'account',
    'admin',
    'product',
  ];
  if (validRoutes.includes(segment as AppRoute)) {
    return { route: segment as AppRoute, productId: param || null };
  }
  return { route: 'home', productId: null };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = parseRouteFromHash();
  const [route, setRoute] = useState<AppRoute>(initial.route);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(initial.productId);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [providerTick, setProviderTick] = useState(0);

  const [settings, setSettings] = useState<ShopSettings>(DEFAULT_SHOP_SETTINGS);
  const [rates, setRates] = useState<MetalRatesData | null>(null);
  const [rateHistory, setRateHistory] = useState<MetalRatesData[]>([]);
  const [products, setProducts] = useState<JewelleryProduct[]>(STARTER_PRODUCTS);
  const [usingStarterPreview, setUsingStarterPreview] = useState(true);
  const [loadingStorefront, setLoadingStorefront] = useState(true);

  const [enquiryList, setEnquiryList] = useState<JewelleryProduct[]>(() => {
    try {
      const saved = localStorage.getItem('lgj_enquiry_list');
      return saved ? (JSON.parse(saved) as JewelleryProduct[]) : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [myBookings, setMyBookings] = useState<BookingRecord[]>([]);
  const [loadingAccount, setLoadingAccount] = useState(false);

  const [adminBookings, setAdminBookings] = useState<BookingRecord[]>([]);
  const [adminEnquiries, setAdminEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return (
      (user.email || '').toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() ||
      isAdminDoc
    );
  }, [user, isAdminDoc]);

  const hasPasswordProvider = useMemo(
    () => Boolean(user?.providerData?.some((p) => p.providerId === 'password')),
    [user, providerTick],
  );

  const navigate = useCallback((nextRoute: AppRoute, productId: string | null = null) => {
    setRoute(nextRoute);
    setSelectedProductId(productId);
    const hash = productId ? `#/${nextRoute}/${productId}` : `#/${nextRoute}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseRouteFromHash();
      setRoute(parsed.route);
      setSelectedProductId(parsed.productId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('lgj_enquiry_list', JSON.stringify(enquiryList));
    } catch {
      // Ignore storage quota errors
    }
  }, [enquiryList]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdminDoc(adminSnap.exists());
        } catch {
          setIsAdminDoc(false);
        }
      } else {
        setIsAdminDoc(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshStorefront = useCallback(async () => {
    setLoadingStorefront(true);
    try {
      const [settingsSnap, ratesSnap, historySnap, productsSnap] = await Promise.all([
        getDoc(doc(db, 'settings', 'shop')).catch(() => null),
        getDoc(doc(db, 'rates', 'current')).catch(() => null),
        getDocs(query(collection(db, 'rateHistory'), orderBy('updatedAt', 'desc'), limit(20))).catch(
          () => null,
        ),
        getDocs(query(collection(db, 'products'), limit(100))).catch(() => null),
      ]);

      if (settingsSnap && settingsSnap.exists()) {
        const d = settingsSnap.data();
        setSettings({
          ...DEFAULT_SHOP_SETTINGS,
          ...d,
          updatedAt: toIsoString(d.updatedAt),
        } as ShopSettings);
      } else {
        setSettings(DEFAULT_SHOP_SETTINGS);
      }

      if (ratesSnap && ratesSnap.exists()) {
        const d = ratesSnap.data();
        setRates({
          gold24K: Number(d.gold24K) || 0,
          gold22K: Number(d.gold22K) || 0,
          gold18K: Number(d.gold18K) || 0,
          silverPerGram: Number(d.silverPerGram) || 0,
          silverPer10g: Number(d.silverPer10g) || 0,
          silverPerKg: Number(d.silverPerKg) || 0,
          note: String(d.note || ''),
          updatedAt: toIsoString(d.updatedAt),
          updatedBy: String(d.updatedBy || ''),
          updatedByEmail: String(d.updatedByEmail || ''),
        });
      } else {
        setRates(null);
      }

      if (historySnap) {
        const historyList: MetalRatesData[] = historySnap.docs.map((docItem) => {
          const d = docItem.data();
          return {
            gold24K: Number(d.gold24K) || 0,
            gold22K: Number(d.gold22K) || 0,
            gold18K: Number(d.gold18K) || 0,
            silverPerGram: Number(d.silverPerGram) || 0,
            silverPer10g: Number(d.silverPer10g) || 0,
            silverPerKg: Number(d.silverPerKg) || 0,
            note: String(d.note || ''),
            updatedAt: toIsoString(d.updatedAt),
            updatedBy: String(d.updatedBy || ''),
            updatedByEmail: String(d.updatedByEmail || ''),
          };
        });
        setRateHistory(historyList);
      }

      if (productsSnap && !productsSnap.empty) {
        const loaded: JewelleryProduct[] = productsSnap.docs.map((docItem) => {
          const d = docItem.data();
          return {
            id: docItem.id,
            productCode: String(d.productCode || ''),
            name: String(d.name || ''),
            metalType: d.metalType === 'silver' ? 'silver' : 'gold',
            category: String(d.category || ''),
            purity: d.purity,
            weightGrams: Number(d.weightGrams) || 0,
            makingChargesPerGram: Number(d.makingChargesPerGram) || 0,
            description: String(d.description || ''),
            images: Array.isArray(d.images) ? d.images.map(String) : [],
            availability: d.availability || 'Available',
            featured: Boolean(d.featured),
            bestSeller: Boolean(d.bestSeller),
            createdAt: toIsoString(d.createdAt),
            updatedAt: toIsoString(d.updatedAt),
          };
        });
        setProducts(loaded);
        setUsingStarterPreview(false);
      } else {
        setProducts(STARTER_PRODUCTS);
        setUsingStarterPreview(true);
      }
    } finally {
      setLoadingStorefront(false);
    }
  }, []);

  useEffect(() => {
    void refreshStorefront();
  }, [refreshStorefront]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInAdminWithPassword = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const setOrUpdateAdminPassword = useCallback(
    async (newPassword: string, currentPassword?: string) => {
      const current = auth.currentUser;
      if (!current || !current.email || !isAdmin) {
        throw new Error('Verified administrator sign-in is required.');
      }
      const alreadyHasPassword = current.providerData.some((p) => p.providerId === 'password');
      const attemptChange = async () => {
        if (alreadyHasPassword) {
          await updatePassword(current, newPassword);
        } else {
          const cred = EmailAuthProvider.credential(current.email!, newPassword);
          await linkWithCredential(current, cred);
        }
      };
      try {
        await attemptChange();
      } catch (err) {
        const raw = err instanceof Error ? err.message : String(err || '');
        if (raw.includes('auth/requires-recent-login')) {
          if (alreadyHasPassword && currentPassword && currentPassword.trim()) {
            const reauthCred = EmailAuthProvider.credential(current.email, currentPassword);
            await reauthenticateWithCredential(current, reauthCred);
          } else {
            await reauthenticateWithPopup(current, googleProvider);
          }
          await attemptChange();
        } else {
          throw err;
        }
      }
      await current.reload();
      setUser(auth.currentUser);
      setProviderTick((n) => n + 1);
    },
    [isAdmin],
  );

  const sendAdminPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  }, []);

  const reloadAuthUser = useCallback(async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setUser(auth.currentUser);
      setProviderTick((n) => n + 1);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setCustomerProfile(null);
    setMyBookings([]);
    setAdminBookings([]);
    setAdminEnquiries([]);
  }, []);

  const addToEnquiryList = useCallback((product: JewelleryProduct) => {
    setEnquiryList((prev) => {
      if (prev.some((p) => p.id === product.id)) return prev;
      return [...prev, product];
    });
  }, []);

  const removeFromEnquiryList = useCallback((productId: string) => {
    setEnquiryList((prev) => prev.filter((p) => p.id !== productId));
  }, []);

  const isInEnquiryList = useCallback(
    (productId: string) => enquiryList.some((p) => p.id === productId),
    [enquiryList],
  );

  const getProductEstimatedPrice = useCallback(
    (product: JewelleryProduct): number | null => {
      const ratePerGram = getRatePerGramForPurity(rates, product.metalType, product.purity);
      if (ratePerGram === null) return null;
      const calc = calculateJewelleryPrice({
        weight: product.weightGrams,
        unit: 'g',
        ratePerGram,
        makingChargesPerGram: product.makingChargesPerGram,
        taxPercent: settings.gstPercent,
      });
      return calc.estimatedTotal;
    },
    [rates, settings.gstPercent],
  );

  const submitPreBooking = useCallback(
    async (input: {
      product: JewelleryProduct;
      requiredWeightGrams: number;
      customerName: string;
      mobile: string;
      email: string;
      preferredDate: string;
      message: string;
    }): Promise<BookingRecord> => {
      const bookingCode = generateBookingCode();
      const estimatedPriceInr = getProductEstimatedPrice(input.product) ?? 0;
      const customerUid = auth.currentUser?.uid ?? '';
      const batch = writeBatch(db);

      const bookingRef = doc(db, 'bookings', bookingCode);
      const statusRef = doc(db, 'bookingStatus', bookingCode);

      const bookingPayload = {
        bookingCode,
        productId: input.product.id,
        productCode: input.product.productCode,
        productName: input.product.name,
        metalType: input.product.metalType,
        requiredWeightGrams: Number(input.requiredWeightGrams),
        customerUid,
        customerName: input.customerName.trim(),
        mobile: input.mobile.trim(),
        email: input.email.trim(),
        preferredDate: input.preferredDate.trim(),
        message: input.message.trim(),
        estimatedPriceInr,
        status: 'Pending' as BookingStatus,
        adminNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const statusPayload = {
        bookingCode,
        productName: input.product.name,
        preferredDate: input.preferredDate.trim(),
        status: 'Pending' as BookingStatus,
        updatedAt: serverTimestamp(),
      };

      batch.set(bookingRef, bookingPayload);
      batch.set(statusRef, statusPayload);

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `bookings/${bookingCode}`);
      }

      const nowIso = new Date().toISOString();
      return {
        id: bookingCode,
        ...bookingPayload,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
    },
    [getProductEstimatedPrice],
  );

  const lookupBookingStatus = useCallback(
    async (bookingCode: string): Promise<BookingStatusLookup | null> => {
      const cleaned = bookingCode.trim().toUpperCase();
      if (!cleaned || !/^LGJ-[A-Z0-9-]+$/.test(cleaned)) return null;
      try {
        const snap = await getDoc(doc(db, 'bookingStatus', cleaned));
        if (!snap.exists()) return null;
        const d = snap.data();
        return {
          bookingCode: String(d.bookingCode),
          productName: String(d.productName),
          preferredDate: String(d.preferredDate),
          status: d.status as BookingStatus,
          updatedAt: toIsoString(d.updatedAt),
        };
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `bookingStatus/${cleaned}`);
      }
    },
    [],
  );

  const submitEnquiry = useCallback(
    async (input: {
      type: 'purchase_enquiry' | 'contact';
      product?: JewelleryProduct | null;
      name: string;
      mobile: string;
      email: string;
      subject: string;
      message: string;
    }) => {
      const enquiryId = `ENQ-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      const path = `enquiries/${enquiryId}`;
      try {
        await setDoc(doc(db, 'enquiries', enquiryId), {
          type: input.type,
          productId: input.product?.id ?? '',
          productCode: input.product?.productCode ?? '',
          productName: input.product?.name ?? '',
          name: input.name.trim(),
          mobile: input.mobile.trim(),
          email: input.email.trim(),
          subject: input.subject.trim(),
          message: input.message.trim(),
          status: 'New' as EnquiryStatus,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [],
  );

  const loadCustomerAccount = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    setLoadingAccount(true);
    try {
      const [profileSnap, bookingsSnap] = await Promise.all([
        getDoc(doc(db, 'customers', uid)),
        getDocs(
          query(
            collection(db, 'bookings'),
            where('customerUid', '==', uid),
            limit(50),
          ),
        ),
      ]);

      if (profileSnap.exists()) {
        const d = profileSnap.data();
        setCustomerProfile({
          uid: String(d.uid),
          name: String(d.name || ''),
          email: String(d.email || ''),
          phone: String(d.phone || ''),
          address: String(d.address || ''),
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        });
      } else {
        setCustomerProfile(null);
      }

      const list: BookingRecord[] = bookingsSnap.docs
        .map((docItem) => {
          const d = docItem.data();
          return {
            id: docItem.id,
            bookingCode: String(d.bookingCode),
            productId: String(d.productId),
            productCode: String(d.productCode),
            productName: String(d.productName),
            metalType: (d.metalType === 'silver' ? 'silver' : 'gold') as 'gold' | 'silver',
            requiredWeightGrams: Number(d.requiredWeightGrams) || 0,
            customerUid: String(d.customerUid || ''),
            customerName: String(d.customerName || ''),
            mobile: String(d.mobile || ''),
            email: String(d.email || ''),
            preferredDate: String(d.preferredDate || ''),
            message: String(d.message || ''),
            estimatedPriceInr: Number(d.estimatedPriceInr) || 0,
            status: d.status as BookingStatus,
            adminNote: String(d.adminNote || ''),
            createdAt: toIsoString(d.createdAt),
            updatedAt: toIsoString(d.updatedAt),
          };
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

      setMyBookings(list);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'bookings');
    } finally {
      setLoadingAccount(false);
    }
  }, []);

  const saveCustomerProfile = useCallback(
    async (data: { name: string; phone: string; address: string }) => {
      const current = auth.currentUser;
      if (!current) throw new Error('Sign in required');
      const ref = doc(db, 'customers', current.uid);
      try {
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists()) {
          await updateDoc(ref, {
            name: data.name.trim(),
            email: current.email || '',
            phone: data.phone.trim(),
            address: data.address.trim(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            uid: current.uid,
            name: data.name.trim() || current.displayName || 'Customer',
            email: current.email || '',
            phone: data.phone.trim(),
            address: data.address.trim(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await loadCustomerAccount();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `customers/${current.uid}`);
      }
    },
    [loadCustomerAccount],
  );

  const cancelOwnPendingBooking = useCallback(
    async (bookingCode: string) => {
      const batch = writeBatch(db);
      batch.update(doc(db, 'bookings', bookingCode), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'bookingStatus', bookingCode), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
      try {
        await batch.commit();
        await loadCustomerAccount();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `bookings/${bookingCode}`);
      }
    },
    [loadCustomerAccount],
  );

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAdminData(true);
    try {
      const [bookingsSnap, enquiriesSnap] = await Promise.all([
        getDocs(query(collection(db, 'bookings'), limit(100))),
        getDocs(query(collection(db, 'enquiries'), limit(100))),
      ]);

      setAdminBookings(
        bookingsSnap.docs
          .map((docItem) => {
            const d = docItem.data();
            return {
              id: docItem.id,
              bookingCode: String(d.bookingCode),
              productId: String(d.productId),
              productCode: String(d.productCode),
              productName: String(d.productName),
              metalType: (d.metalType === 'silver' ? 'silver' : 'gold') as 'gold' | 'silver',
              requiredWeightGrams: Number(d.requiredWeightGrams) || 0,
              customerUid: String(d.customerUid || ''),
              customerName: String(d.customerName || ''),
              mobile: String(d.mobile || ''),
              email: String(d.email || ''),
              preferredDate: String(d.preferredDate || ''),
              message: String(d.message || ''),
              estimatedPriceInr: Number(d.estimatedPriceInr) || 0,
              status: d.status as BookingStatus,
              adminNote: String(d.adminNote || ''),
              createdAt: toIsoString(d.createdAt),
              updatedAt: toIsoString(d.updatedAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      );

      setAdminEnquiries(
        enquiriesSnap.docs
          .map((docItem) => {
            const d = docItem.data();
            return {
              id: docItem.id,
              type: (d.type === 'purchase_enquiry' ? 'purchase_enquiry' : 'contact') as
                | 'purchase_enquiry'
                | 'contact',
              productId: String(d.productId || ''),
              productCode: String(d.productCode || ''),
              productName: String(d.productName || ''),
              name: String(d.name || ''),
              mobile: String(d.mobile || ''),
              email: String(d.email || ''),
              subject: String(d.subject || ''),
              message: String(d.message || ''),
              status: d.status as EnquiryStatus,
              createdAt: toIsoString(d.createdAt),
              updatedAt: toIsoString(d.updatedAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'bookings');
    } finally {
      setLoadingAdminData(false);
    }
  }, [isAdmin]);

  const publishStarterCatalogue = useCallback(async () => {
    if (!isAdmin) throw new Error('Administrator sign-in is required.');
    const batch = writeBatch(db);
    for (const item of STARTER_PRODUCTS) {
      const id = item.productCode.toLowerCase();
      batch.set(doc(db, 'products', id), {
        productCode: item.productCode,
        name: item.name,
        metalType: item.metalType,
        category: item.category,
        purity: item.purity,
        weightGrams: item.weightGrams,
        makingChargesPerGram: item.makingChargesPerGram,
        description: item.description,
        images: item.images,
        availability: item.availability,
        featured: item.featured,
        bestSeller: item.bestSeller,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
      await refreshStorefront();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  }, [isAdmin, refreshStorefront]);

  const saveProduct = useCallback(
    async (
      product: Omit<JewelleryProduct, 'id' | 'createdAt' | 'updatedAt' | 'isStarterPreview'>,
      existingId?: string,
    ) => {
      if (!isAdmin) throw new Error('Administrator sign-in is required.');
      const docId =
        existingId && !existingId.startsWith('starter-')
          ? existingId
          : `${product.productCode.replace(/[^a-zA-Z0-9_-]/g, '')}-${Date.now()}`;
      const ref = doc(db, 'products', docId);
      const safeImages = product.images.filter((url) => url.trim().length > 0).slice(0, 5);
      if (safeImages.length === 0) {
        safeImages.push('/src/assets/images/gold_necklace_bridal_1796721436764.jpg');
      }

      try {
        if (existingId && !existingId.startsWith('starter-')) {
          await updateDoc(ref, {
            productCode: product.productCode.trim(),
            name: product.name.trim(),
            metalType: product.metalType,
            category: product.category.trim(),
            purity: product.purity,
            weightGrams: Number(product.weightGrams),
            makingChargesPerGram: Number(product.makingChargesPerGram),
            description: product.description.trim(),
            images: safeImages,
            availability: product.availability,
            featured: product.featured,
            bestSeller: product.bestSeller,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            productCode: product.productCode.trim(),
            name: product.name.trim(),
            metalType: product.metalType,
            category: product.category.trim(),
            purity: product.purity,
            weightGrams: Number(product.weightGrams),
            makingChargesPerGram: Number(product.makingChargesPerGram),
            description: product.description.trim(),
            images: safeImages,
            availability: product.availability,
            featured: product.featured,
            bestSeller: product.bestSeller,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await refreshStorefront();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `products/${docId}`);
      }
    },
    [isAdmin, refreshStorefront],
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      if (!isAdmin || productId.startsWith('starter-')) {
        throw new Error('Cannot remove preview items before publishing to Firestore.');
      }
      try {
        await deleteDoc(doc(db, 'products', productId));
        await refreshStorefront();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
      }
    },
    [isAdmin, refreshStorefront],
  );

  const saveMetalRates = useCallback(
    async (input: {
      gold24K: number;
      gold22K: number;
      gold18K: number;
      silverPerGram: number;
      silverPer10g: number;
      silverPerKg: number;
      note: string;
    }) => {
      if (!isAdmin || !auth.currentUser) {
        throw new Error('Administrator sign-in is required.');
      }
      const batch = writeBatch(db);
      const historyId = `RATE-${Date.now()}`;
      const payload = {
        gold24K: Number(input.gold24K),
        gold22K: Number(input.gold22K),
        gold18K: Number(input.gold18K),
        silverPerGram: Number(input.silverPerGram),
        silverPer10g: Number(input.silverPer10g),
        silverPerKg: Number(input.silverPerKg),
        note: input.note.trim().slice(0, 300),
        updatedAt: serverTimestamp(),
        updatedBy: auth.currentUser.uid,
        updatedByEmail: auth.currentUser.email || '',
      };
      batch.set(doc(db, 'rates', 'current'), payload);
      batch.set(doc(db, 'rateHistory', historyId), payload);

      try {
        await batch.commit();
        await refreshStorefront();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'rates/current');
      }
    },
    [isAdmin, refreshStorefront],
  );

  const saveShopSettings = useCallback(
    async (next: Omit<ShopSettings, 'updatedAt' | 'updatedBy'>) => {
      if (!isAdmin || !auth.currentUser) {
        throw new Error('Administrator sign-in is required to save shop settings.');
      }
      const clean = sanitizeShopSettingsPayload(next);
      try {
        await setDoc(doc(db, 'settings', 'shop'), {
          shopName: clean.shopName,
          tagline: clean.tagline,
          address: clean.address,
          phone: clean.phone,
          whatsappNumber: clean.whatsappNumber,
          email: clean.email,
          openingHours: clean.openingHours,
          googleMapsUrl: clean.googleMapsUrl,
          googleMapsEmbedUrl: clean.googleMapsEmbedUrl,
          instagramUrl: clean.instagramUrl,
          facebookUrl: clean.facebookUrl,
          youtubeUrl: clean.youtubeUrl,
          defaultGoldMakingPerGram: clean.defaultGoldMakingPerGram,
          defaultSilverMakingPerGram: clean.defaultSilverMakingPerGram,
          gstPercent: clean.gstPercent,
          aboutHeadline: clean.aboutHeadline,
          aboutStory: clean.aboutStory,
          updatedAt: serverTimestamp(),
          updatedBy: auth.currentUser.uid,
        });
        setSettings({
          ...clean,
          updatedAt: new Date().toISOString(),
          updatedBy: auth.currentUser.uid,
        });
        await refreshStorefront();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/shop');
      }
    },
    [isAdmin, refreshStorefront],
  );

  const updateBookingStatus = useCallback(
    async (
      bookingCode: string,
      status: BookingStatus,
      adminNote: string,
      alsoReserveProduct?: { productId: string; availability: JewelleryProduct['availability'] },
    ) => {
      if (!isAdmin) throw new Error('Administrator sign-in is required.');
      const batch = writeBatch(db);
      batch.update(doc(db, 'bookings', bookingCode), {
        status,
        adminNote: adminNote.trim().slice(0, 500),
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'bookingStatus', bookingCode), {
        status,
        updatedAt: serverTimestamp(),
      });
      if (alsoReserveProduct && !alsoReserveProduct.productId.startsWith('starter-')) {
        batch.update(doc(db, 'products', alsoReserveProduct.productId), {
          availability: alsoReserveProduct.availability,
          updatedAt: serverTimestamp(),
        });
      }

      try {
        await batch.commit();
        await Promise.all([loadAdminData(), refreshStorefront()]);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `bookings/${bookingCode}`);
      }
    },
    [isAdmin, loadAdminData, refreshStorefront],
  );

  const updateEnquiryStatus = useCallback(
    async (enquiryId: string, status: EnquiryStatus) => {
      if (!isAdmin) throw new Error('Administrator sign-in is required.');
      try {
        await updateDoc(doc(db, 'enquiries', enquiryId), {
          status,
          updatedAt: serverTimestamp(),
        });
        await loadAdminData();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enquiryId}`);
      }
    },
    [isAdmin, loadAdminData],
  );

  const value: AppContextValue = {
    route,
    selectedProductId,
    navigate,
    user,
    authReady,
    isAdmin,
    hasPasswordProvider,
    signInWithGoogle,
    signInAdminWithPassword,
    setOrUpdateAdminPassword,
    sendAdminPasswordReset,
    resendVerificationEmail,
    reloadAuthUser,
    logout,
    settings,
    rates,
    rateHistory,
    products,
    usingStarterPreview,
    loadingStorefront,
    refreshStorefront,
    enquiryList,
    addToEnquiryList,
    removeFromEnquiryList,
    isInEnquiryList,
    drawerOpen,
    setDrawerOpen,
    searchOpen,
    setSearchOpen,
    getProductEstimatedPrice,
    submitPreBooking,
    lookupBookingStatus,
    submitEnquiry,
    customerProfile,
    myBookings,
    loadingAccount,
    loadCustomerAccount,
    saveCustomerProfile,
    cancelOwnPendingBooking,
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
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
