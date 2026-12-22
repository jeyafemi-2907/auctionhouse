import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { CURATED_LOTS, generatePaddleNumber, makeSafeId } from '../data/catalog';
import {
  ADMIN_EMAIL,
  type AuctionLot,
  type ContactPreference,
  type LotBid,
  type LotCategory,
  type UserBidRecord,
  type UserProfile,
  type WatchlistEntry,
} from '../types/auction';

function toTimestampMs(value: unknown): number {
  if (!value) return Date.now();
  if (typeof value === 'number') return value;
  if (typeof value === 'object' && value !== null && 'toMillis' in value) {
    const fn = (value as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  return Date.now();
}

export function isAdminUser(user: User | null): boolean {
  return Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL);
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const profile: UserProfile = {
      uid: user.uid,
      displayName: (user.displayName || user.email?.split('@')[0] || 'Collector').slice(0, 100),
      email: (user.email || 'unknown@collector.local').slice(0, 180),
      photoURL: (user.photoURL || '').slice(0, 500),
      paddleNumber: generatePaddleNumber(user.uid),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, profile);
    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateCollectorDisplayName(uid: string, displayName: string, photoURL: string): Promise<void> {
  const path = `users/${uid}`;
  const trimmed = displayName.trim().slice(0, 100);
  if (!trimmed) return;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: trimmed,
      photoURL: photoURL.slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToLots(
  onUpdate: (lots: AuctionLot[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = 'lots';
  const q = query(
    collection(db, path),
    where('status', 'in', ['live', 'upcoming', 'closed']),
    limit(50),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const lots: AuctionLot[] = snapshot.docs.map((d) => ({
        ...(d.data() as AuctionLot),
        id: d.id,
        isLocalSeed: false,
      }));
      onUpdate(lots);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged by handleFirestoreError; avoid crashing UI snapshot subscription
      }
    },
  );
}

export function subscribeToLotBids(
  lotId: string,
  onUpdate: (bids: LotBid[]) => void,
): Unsubscribe {
  const path = `lots/${lotId}/bids`;
  const q = query(collection(db, 'lots', lotId, 'bids'), where('lotId', '==', lotId), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const bids: LotBid[] = snapshot.docs
        .map((d) => {
          const data = d.data() as LotBid;
          return {
            ...data,
            id: d.id,
            createdAtMs: toTimestampMs(data.createdAt),
          };
        })
        .sort((a, b) => b.amount - a.amount || (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      onUpdate(bids);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Handled cleanly
      }
    },
  );
}

export function subscribeToWatchlist(
  uid: string,
  onUpdate: (items: WatchlistEntry[]) => void,
): Unsubscribe {
  const path = `users/${uid}/watchlist`;
  const q = query(collection(db, 'users', uid, 'watchlist'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: WatchlistEntry[] = snapshot.docs.map((d) => d.data() as WatchlistEntry);
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Handled cleanly
      }
    },
  );
}

export function subscribeToUserBids(
  uid: string,
  onUpdate: (items: UserBidRecord[]) => void,
): Unsubscribe {
  const path = `users/${uid}/bids`;
  const q = query(collection(db, 'users', uid, 'bids'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: UserBidRecord[] = snapshot.docs
        .map((d) => {
          const data = d.data() as UserBidRecord;
          return {
            ...data,
            createdAtMs: toTimestampMs(data.createdAt),
          };
        })
        .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Handled cleanly
      }
    },
  );
}

export async function initializeHouseCatalog(user: User): Promise<void> {
  if (!isAdminUser(user)) {
    throw new Error('Only the house specialist account can initialize the live house catalog.');
  }
  const batch = writeBatch(db);
  for (const lot of CURATED_LOTS) {
    const lotRef = doc(db, 'lots', lot.id);
    batch.set(lotRef, {
      id: lot.id,
      lotNumber: lot.lotNumber.slice(0, 32),
      title: lot.title.slice(0, 140),
      subtitle: lot.subtitle.slice(0, 180),
      category: lot.category,
      description: lot.description.slice(0, 2000),
      provenance: lot.provenance.slice(0, 600),
      conditionReport: lot.conditionReport.slice(0, 600),
      location: lot.location.slice(0, 80),
      imageUrl: lot.imageUrl.slice(0, 500),
      estimateLow: lot.estimateLow,
      estimateHigh: lot.estimateHigh,
      startingBid: lot.startingBid,
      currentBid: lot.startingBid,
      bidIncrement: lot.bidIncrement,
      bidCount: 0,
      highestBidderId: '',
      highestBidderName: '',
      status: 'live',
      featured: lot.featured,
      endsAtMs: lot.endsAtMs,
      sellerId: 'alden_vale_house',
      sellerName: lot.sellerName.slice(0, 100),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'lots');
  }
}

export async function placeBidOnLot(params: {
  user: User;
  profile: UserProfile;
  lot: AuctionLot;
  amount: number;
}): Promise<LotBid> {
  const { user, profile, lot, amount } = params;
  const lotRef = doc(db, 'lots', lot.id);
  const bidId = makeSafeId('bid');
  const lotBidRef = doc(db, 'lots', lot.id, 'bids', bidId);
  const userBidRef = doc(db, 'users', user.uid, 'bids', bidId);
  const bidderDisplayName = (profile.displayName || 'Collector').slice(0, 100);
  const paddle = (profile.paddleNumber || generatePaddleNumber(user.uid)).slice(0, 24);

  try {
    await runTransaction(db, async (tx) => {
      const lotSnap = await tx.get(lotRef);

      if (!lotSnap.exists()) {
        if (!isAdminUser(user)) {
          throw new Error(
            'This house lot has not been opened for live online bidding yet. Sign in with the house specialist account to open the catalog.',
          );
        }
        const minimumFirstBid = lot.startingBid;
        if (amount < minimumFirstBid) {
          throw new Error(`Opening bid must be at least $${minimumFirstBid.toLocaleString()}.`);
        }
        tx.set(lotRef, {
          id: lot.id,
          lotNumber: lot.lotNumber.slice(0, 32),
          title: lot.title.slice(0, 140),
          subtitle: lot.subtitle.slice(0, 180),
          category: lot.category,
          description: lot.description.slice(0, 2000),
          provenance: lot.provenance.slice(0, 600),
          conditionReport: lot.conditionReport.slice(0, 600),
          location: lot.location.slice(0, 80),
          imageUrl: lot.imageUrl.slice(0, 500),
          estimateLow: lot.estimateLow,
          estimateHigh: lot.estimateHigh,
          startingBid: lot.startingBid,
          currentBid: amount,
          bidIncrement: lot.bidIncrement,
          bidCount: 1,
          highestBidderId: user.uid,
          highestBidderName: bidderDisplayName,
          status: 'live',
          featured: lot.featured,
          endsAtMs: lot.endsAtMs,
          sellerId: 'alden_vale_house',
          sellerName: lot.sellerName.slice(0, 100),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const liveLot = lotSnap.data() as AuctionLot;
        if (liveLot.status !== 'live') {
          throw new Error('This lot is no longer open for bidding.');
        }
        const minRequired =
          liveLot.bidCount === 0
            ? liveLot.startingBid
            : liveLot.currentBid + liveLot.bidIncrement;
        if (amount < minRequired) {
          throw new Error(`Minimum next bid is $${minRequired.toLocaleString()}.`);
        }
        tx.update(lotRef, {
          currentBid: amount,
          bidCount: liveLot.bidCount + 1,
          highestBidderId: user.uid,
          highestBidderName: bidderDisplayName,
          updatedAt: serverTimestamp(),
        });
      }

      tx.set(lotBidRef, {
        id: bidId,
        lotId: lot.id,
        bidderId: user.uid,
        bidderName: bidderDisplayName,
        paddleNumber: paddle,
        amount,
        createdAt: serverTimestamp(),
      });

      tx.set(userBidRef, {
        bidId,
        lotId: lot.id,
        lotNumber: lot.lotNumber.slice(0, 32),
        lotTitle: lot.title.slice(0, 140),
        imageUrl: lot.imageUrl.slice(0, 500),
        amount,
        createdAt: serverTimestamp(),
      });
    });

    return {
      id: bidId,
      lotId: lot.id,
      bidderId: user.uid,
      bidderName: bidderDisplayName,
      paddleNumber: paddle,
      amount,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    if (error instanceof Error && !error.message.toLowerCase().includes('permission')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `lots/${lot.id}`);
  }
}

export async function toggleWatchlistItem(
  uid: string,
  lot: AuctionLot,
  currentlySaved: boolean,
): Promise<void> {
  const path = `users/${uid}/watchlist/${lot.id}`;
  const ref = doc(db, 'users', uid, 'watchlist', lot.id);
  try {
    if (currentlySaved) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        lotId: lot.id,
        lotNumber: lot.lotNumber.slice(0, 32),
        lotTitle: lot.title.slice(0, 140),
        lotCategory: lot.category.slice(0, 40),
        imageUrl: lot.imageUrl.slice(0, 500),
        savedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, currentlySaved ? OperationType.DELETE : OperationType.CREATE, path);
  }
}

export interface ConsignInput {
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
  bidIncrement: number;
  durationDays: number;
}

export async function createConsignedLot(
  user: User,
  profile: UserProfile,
  input: ConsignInput,
  nextLotIndex: number,
): Promise<string> {
  const lotId = makeSafeId('lot');
  const lotRef = doc(db, 'lots', lotId);
  const sanitizedImage =
    input.imageUrl.trim().startsWith('https://') ||
    input.imageUrl.trim().startsWith('/src/assets/images/')
      ? input.imageUrl.trim().slice(0, 500)
      : '';

  const lotNumber = `Lot ${String(nextLotIndex).padStart(3, '0')}`;
  try {
    await setDoc(lotRef, {
      id: lotId,
      lotNumber,
      title: input.title.trim().slice(0, 140),
      subtitle: input.subtitle.trim().slice(0, 180),
      category: input.category,
      description: input.description.trim().slice(0, 2000),
      provenance: input.provenance.trim().slice(0, 600),
      conditionReport: input.conditionReport.trim().slice(0, 600),
      location: input.location.trim().slice(0, 80),
      imageUrl: sanitizedImage,
      estimateLow: input.estimateLow,
      estimateHigh: Math.max(input.estimateLow, input.estimateHigh),
      startingBid: input.startingBid,
      currentBid: input.startingBid,
      bidIncrement: input.bidIncrement,
      bidCount: 0,
      highestBidderId: '',
      highestBidderName: '',
      status: 'live',
      featured: false,
      endsAtMs: Date.now() + Math.max(1, input.durationDays) * 24 * 60 * 60 * 1000,
      sellerId: user.uid,
      sellerName: (profile.displayName || 'Private Collector').slice(0, 100),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return lotId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `lots/${lotId}`);
  }
}

export async function closeLotBySellerOrAdmin(lotId: string): Promise<void> {
  const path = `lots/${lotId}`;
  try {
    await updateDoc(doc(db, 'lots', lotId), {
      status: 'closed',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitInquiry(params: {
  user: User;
  lot: AuctionLot;
  contactPreference: ContactPreference;
  message: string;
}): Promise<void> {
  const id = makeSafeId('inq');
  const path = `inquiries/${id}`;
  try {
    await setDoc(doc(db, 'inquiries', id), {
      id,
      userId: params.user.uid,
      lotId: params.lot.id,
      lotTitle: params.lot.title.slice(0, 140),
      contactPreference: params.contactPreference,
      message: params.message.trim().slice(0, 1000),
      status: 'received',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
