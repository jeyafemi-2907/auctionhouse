export type LotCategory =
  | 'Timepieces'
  | 'Fine Art'
  | 'Automobiles'
  | 'Design'
  | 'Jewelry'
  | 'Cameras';

export type LotStatus = 'live' | 'upcoming' | 'closed';

export type ContactPreference = 'email' | 'phone' | 'viewing';

export interface AuctionLot {
  id: string;
  lotNumber: string;
  title: string;
  subtitle: string;
  category: LotCategory;
  description: string;
  provenance: string;
  conditionReport: string;
  location: string;
  imageUrl: string;
  estimateLow: number;
  estimateHigh: number;
  startingBid: number;
  currentBid: number;
  bidIncrement: number;
  bidCount: number;
  highestBidderId: string;
  highestBidderName: string;
  status: LotStatus;
  featured: boolean;
  endsAtMs: number;
  sellerId: string;
  sellerName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isLocalSeed?: boolean;
}

export interface LotBid {
  id: string;
  lotId: string;
  bidderId: string;
  bidderName: string;
  paddleNumber: string;
  amount: number;
  createdAt?: unknown;
  createdAtMs?: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  paddleNumber: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WatchlistEntry {
  lotId: string;
  lotNumber: string;
  lotTitle: string;
  lotCategory: string;
  imageUrl: string;
  savedAt?: unknown;
}

export interface UserBidRecord {
  bidId: string;
  lotId: string;
  lotNumber: string;
  lotTitle: string;
  imageUrl: string;
  amount: number;
  createdAt?: unknown;
  createdAtMs?: number;
}

export interface InquirySubmission {
  id: string;
  userId: string;
  lotId: string;
  lotTitle: string;
  contactPreference: ContactPreference;
  message: string;
  status: 'received';
  createdAt?: unknown;
}

export type AppView = 'catalog' | 'watchlist' | 'bids' | 'consign';

export const ADMIN_EMAIL = 'jeyafemi2907@gmail.com';

export const LOT_CATEGORIES: LotCategory[] = [
  'Timepieces',
  'Fine Art',
  'Automobiles',
  'Design',
  'Jewelry',
  'Cameras',
];
