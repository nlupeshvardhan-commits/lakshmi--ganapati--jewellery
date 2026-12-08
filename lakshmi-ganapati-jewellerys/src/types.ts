import { MetalType, Purity } from './utils/pricing';

export type AvailabilityStatus = 'Available' | 'Reserved' | 'Out of Stock';

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Ready for Collection'
  | 'Completed'
  | 'Cancelled';

export type EnquiryStatus = 'New' | 'Contacted' | 'Closed';

export interface JewelleryProduct {
  id: string;
  productCode: string;
  name: string;
  metalType: MetalType;
  category: string;
  purity: Purity;
  weightGrams: number;
  makingChargesPerGram: number;
  description: string;
  images: string[];
  availability: AvailabilityStatus;
  featured: boolean;
  bestSeller: boolean;
  createdAt: string;
  updatedAt: string;
  isStarterPreview?: boolean;
}

export interface ShopSettings {
  shopName: string;
  tagline: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  openingHours: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  defaultGoldMakingPerGram: number;
  defaultSilverMakingPerGram: number;
  gstPercent: number;
  aboutHeadline: string;
  aboutStory: string;
  updatedAt: string;
  updatedBy: string;
}

export interface BookingRecord {
  id: string;
  bookingCode: string;
  productId: string;
  productCode: string;
  productName: string;
  metalType: MetalType;
  requiredWeightGrams: number;
  customerUid: string;
  customerName: string;
  mobile: string;
  email: string;
  preferredDate: string;
  message: string;
  estimatedPriceInr: number;
  status: BookingStatus;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingStatusLookup {
  bookingCode: string;
  productName: string;
  preferredDate: string;
  status: BookingStatus;
  updatedAt: string;
}

export interface EnquiryRecord {
  id: string;
  type: 'purchase_enquiry' | 'contact';
  productId: string;
  productCode: string;
  productName: string;
  name: string;
  mobile: string;
  email: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  createdAt: string;
  updatedAt: string;
}

export type AppRoute =
  | 'home'
  | 'gold'
  | 'silver'
  | 'collections'
  | 'rates'
  | 'calculator'
  | 'prebook'
  | 'about'
  | 'contact'
  | 'account'
  | 'admin'
  | 'product';
