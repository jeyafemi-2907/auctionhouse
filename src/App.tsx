import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ArrowRight, Check, Search, X } from 'lucide-react';
import { CollectorAccountModal } from './components/CollectorAccountModal';
import { ConsignSection } from './components/ConsignSection';
import { Header } from './components/Header';
import { LotCard } from './components/LotCard';
import { LotDetailModal } from './components/LotDetailModal';
import { LotImage } from './components/LotImage';
import { MyBidsSection } from './components/MyBidsSection';
import { WatchlistSection } from './components/WatchlistSection';
import { CURATED_LOTS, formatCountdown, formatCurrency } from './data/catalog';
import { auth, googleProvider } from './lib/firebase';
import {
  ensureUserProfile,
  initializeHouseCatalog,
  isAdminUser,
  subscribeToLots,
  subscribeToUserBids,
  subscribeToWatchlist,
  toggleWatchlistItem,
} from './services/auctionService';
import {
  LOT_CATEGORIES,
  type AppView,
  type AuctionLot,
  type LotCategory,
  type UserBidRecord,
  type UserProfile,
  type WatchlistEntry,
} from './types/auction';

type SortOption = 'featured' | 'ending_soon' | 'bid_desc' | 'bid_asc';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('catalog');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);

  const [remoteLots, setRemoteLots] = useState<AuctionLot[]>([]);
  const [lotsLoaded, setLotsLoaded] = useState(false);
  const [seedingCatalog, setSeedingCatalog] = useState(false);

  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [userBids, setUserBids] = useState<UserBidRecord[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<'All' | LotCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toast, setToast] = useState<string | null>(null);

  // Ticking clock for accurate live countdowns
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-dismiss transient feedback toast
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Auth listener & profile sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        void ensureUserProfile(currentUser)
          .then((p) => setProfile(p))
          .catch(() => setProfile(null));
      } else {
        setProfile(null);
        setWatchlist([]);
        setUserBids([]);
      }
    });
    return unsub;
  }, []);

  // Public live lots listener (bounded with limit(50))
  useEffect(() => {
    const unsub = subscribeToLots(
      (items) => {
        setRemoteLots(items);
        setLotsLoaded(true);
      },
      () => {
        setLotsLoaded(true);
      },
    );
    return unsub;
  }, []);

  // Private watchlist & personal bids listeners
  useEffect(() => {
    if (!authReady || !user) return;
    const unsubWatch = subscribeToWatchlist(user.uid, setWatchlist);
    const unsubBids = subscribeToUserBids(user.uid, setUserBids);
    return () => {
      unsubWatch();
      unsubBids();
    };
  }, [authReady, user]);

  // Merge Firestore live lots with curated house catalog so all 6 real-photo lots render immediately
  const mergedLots = useMemo<AuctionLot[]>(() => {
    const byId = new Map<string, AuctionLot>();
    for (const lot of CURATED_LOTS) {
      byId.set(lot.id, lot);
    }
    for (const live of remoteLots) {
      byId.set(live.id, live);
    }
    return Array.from(byId.values());
  }, [remoteLots]);

  const featuredLot = useMemo<AuctionLot>(() => {
    return (
      mergedLots.find((l) => l.id === 'lot-001-chronograph') ||
      mergedLots.find((l) => l.featured) ||
      mergedLots[0]
    );
  }, [mergedLots]);

  const watchedIds = useMemo(() => new Set(watchlist.map((w) => w.lotId)), [watchlist]);

  const filteredLots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = mergedLots.filter((lot) => {
      if (selectedCategory !== 'All' && lot.category !== selectedCategory) return false;
      if (q) {
        const hay = `${lot.title} ${lot.subtitle} ${lot.category} ${lot.lotNumber} ${lot.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'ending_soon') return a.endsAtMs - b.endsAtMs;
      if (sortBy === 'bid_desc') return b.currentBid - a.currentBid;
      if (sortBy === 'bid_asc') return a.currentBid - b.currentBid;
      return a.lotNumber.localeCompare(b.lotNumber);
    });
  }, [mergedLots, selectedCategory, searchQuery, sortBy]);

  const selectedLot = useMemo(
    () => (selectedLotId ? mergedLots.find((l) => l.id === selectedLotId) || null : null),
    [selectedLotId, mergedLots],
  );

  const summaryMetrics = useMemo(() => {
    const liveCount = mergedLots.filter((l) => l.status === 'live' && l.endsAtMs > nowMs).length;
    const totalEstimate = mergedLots.reduce((sum, l) => sum + l.estimateHigh, 0);
    const soonest = mergedLots
      .filter((l) => l.status === 'live' && l.endsAtMs > nowMs)
      .sort((a, b) => a.endsAtMs - b.endsAtMs)[0];
    return {
      liveCount,
      totalEstimate,
      soonestText: soonest ? formatCountdown(soonest.endsAtMs, nowMs) : 'Closed',
    };
  }, [mergedLots, nowMs]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setToast('Signed in. Your bidder paddle is active.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in cancelled.';
      if (!message.includes('popup-closed-by-user')) {
        setToast('Could not complete Google sign-in. Please allow popups and try again.');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setAccountOpen(false);
    setToast('Signed out.');
  };

  const handleToggleWatch = async (lot: AuctionLot) => {
    if (!user) {
      void handleSignIn();
      return;
    }
    const currentlySaved = watchedIds.has(lot.id);
    try {
      await toggleWatchlistItem(user.uid, lot, currentlySaved);
      setToast(
        currentlySaved
          ? `Removed ${lot.lotNumber} from your watchlist.`
          : `Saved ${lot.lotNumber} to your watchlist.`,
      );
    } catch {
      setToast('Unable to update watchlist right now.');
    }
  };

  const handleInitializeCatalog = async () => {
    if (!user || !isAdminUser(user)) return;
    setSeedingCatalog(true);
    try {
      await initializeHouseCatalog(user);
      setToast('Live house catalog initialized for real-time bidding.');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Could not initialize catalog.');
    } finally {
      setSeedingCatalog(false);
    }
  };

  const showAdminInitBanner =
    lotsLoaded && remoteLots.length === 0 && Boolean(user && isAdminUser(user));

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#141413] flex flex-col">
      <Header
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        user={user}
        profile={profile}
        watchlistCount={watchlist.length}
        onSignIn={() => void handleSignIn()}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'catalog' && (
          <>
            {/* Section 1: Flagship Hero Split */}
            <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white border border-[#E2DFD7]">
                <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8 order-2 lg:order-1">
                  <div>
                    <p className="text-xs font-mono text-[#8C6A3E] mb-4">
                      {featuredLot.location} · {featuredLot.lotNumber}
                    </p>
                    <h1
                      className="font-serif font-semibold tracking-tight text-[#141413] leading-[1.06] mb-4"
                      style={{ fontSize: 'clamp(2.25rem, 3.6vw, 3.5rem)' }}
                    >
                      {featuredLot.title}
                    </h1>
                    <p className="text-sm sm:text-[15px] text-[#5C5953] leading-relaxed max-w-md">
                      {featuredLot.subtitle}. Authenticated by our specialist desk with full
                      documented provenance.
                    </p>
                  </div>

                  <div className="space-y-6 pt-6 border-t border-[#E2DFD7]">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-[#5C5953] mb-1">
                          {featuredLot.bidCount > 0 ? 'Current Bid' : 'Opening Bid'}
                        </p>
                        <p className="font-mono text-2xl font-semibold text-[#141413] tabular-nums">
                          {formatCurrency(featuredLot.currentBid)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#5C5953] mb-1">Time Remaining</p>
                        <p className="font-mono text-lg font-medium text-[#141413] tabular-nums pt-1">
                          {featuredLot.status === 'closed' || featuredLot.endsAtMs <= nowMs
                            ? 'Closed'
                            : formatCountdown(featuredLot.endsAtMs, nowMs)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setSelectedLotId(featuredLot.id)}
                        className="px-6 py-3 bg-[#141413] text-white text-sm font-medium hover:bg-[#2B2A28] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        Place Bid
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <a
                        href="#catalog-grid"
                        className="text-sm font-medium text-[#141413] underline underline-offset-4 hover:text-[#8C6A3E] transition-colors whitespace-nowrap"
                      >
                        View All Lots
                      </a>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[380px] lg:min-h-[480px] bg-[#16181A] overflow-hidden order-1 lg:order-2">
                  <button
                    type="button"
                    onClick={() => setSelectedLotId(featuredLot.id)}
                    className="w-full h-full block cursor-pointer"
                    aria-label={`Inspect ${featuredLot.title}`}
                  >
                    <LotImage
                      src={featuredLot.imageUrl}
                      alt={featuredLot.title}
                      category={featuredLot.category}
                      lotNumber={featuredLot.lotNumber}
                      className="lg:h-full"
                    />
                  </button>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-6 py-5 flex items-end justify-between gap-4">
                    <p className="text-xs font-mono text-white/90 tabular-nums">
                      Est. {formatCurrency(featuredLot.estimateLow)} –{' '}
                      {formatCurrency(featuredLot.estimateHigh)}
                    </p>
                    <p className="text-xs text-white/85 whitespace-nowrap">Autumn Evening Sale</p>
                  </div>
                </div>
              </div>

              {/* 4-column Auction Summary Strip beneath hero */}
              <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#E2DFD7] divide-y lg:divide-y-0 lg:divide-x divide-[#E2DFD7]">
                <div className="py-5 pr-4">
                  <p className="text-xs text-[#5C5953] mb-1">Live Lots</p>
                  <p className="font-mono text-xl font-semibold text-[#141413] tabular-nums">
                    {summaryMetrics.liveCount}
                  </p>
                </div>
                <div className="py-5 pl-4 lg:pl-6 pr-4">
                  <p className="text-xs text-[#5C5953] mb-1">Aggregate High Estimate</p>
                  <p className="font-mono text-xl font-semibold text-[#141413] tabular-nums">
                    {formatCurrency(summaryMetrics.totalEstimate)}
                  </p>
                </div>
                <div className="py-5 pr-4 lg:pl-6">
                  <p className="text-xs text-[#5C5953] mb-1">Next Lot Closing</p>
                  <p className="font-mono text-xl font-semibold text-[#141413] tabular-nums">
                    {summaryMetrics.soonestText}
                  </p>
                </div>
                <div className="py-5 pl-4 lg:pl-6">
                  <p className="text-xs text-[#5C5953] mb-1">Bidder Registration</p>
                  <p className="font-mono text-xl font-semibold text-[#141413] tabular-nums">
                    {profile?.paddleNumber || 'Open'}
                  </p>
                </div>
              </div>
            </section>

            {/* Section 2: Featured Auction Collection Grid */}
            <section id="catalog-grid" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 sm:py-12">
              {showAdminInitBanner && (
                <div className="mb-8 p-5 bg-white border border-[#E2DFD7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#141413]">
                      Open the live catalog in Firestore
                    </p>
                    <p className="text-xs text-[#5C5953] mt-0.5">
                      Publish all 6 curated house lots to the database so collectors can bid
                      simultaneously in real time.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={seedingCatalog}
                    onClick={() => void handleInitializeCatalog()}
                    className="px-5 py-2.5 bg-[#141413] text-white text-xs font-medium hover:bg-[#2B2A28] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {seedingCatalog ? 'Opening Catalog...' : 'Initialize Live Catalog'}
                  </button>
                </div>
              )}

              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-7">
                <div>
                  <p className="text-xs font-mono text-[#8C6A3E] mb-2">Current Sale</p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#141413]">
                    Featured Lots
                  </h2>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#5C5953] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search lots or categories..."
                      aria-label="Search auction lots"
                      className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-white border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Sort auction lots"
                    className="px-3 py-2 text-sm bg-white border border-[#E2DFD7] focus:outline-none focus:border-[#141413] cursor-pointer"
                  >
                    <option value="featured">Lot Number</option>
                    <option value="ending_soon">Ending Soonest</option>
                    <option value="bid_desc">Highest Bid</option>
                    <option value="bid_asc">Lowest Bid</option>
                  </select>
                </div>
              </div>

              {/* Interactive category filter controls */}
              <div
                className="flex items-center gap-1.5 pb-6 mb-8 border-b border-[#E2DFD7] overflow-x-auto"
                role="tablist"
                aria-label="Filter lots by category"
              >
                {(['All', ...LOT_CATEGORIES] as ('All' | LotCategory)[]).map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#141413] text-white'
                          : 'bg-transparent text-[#5C5953] hover:text-[#141413] hover:bg-[#ECEAE4]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {filteredLots.length === 0 ? (
                <div className="bg-white border border-[#E2DFD7] p-12 text-center">
                  <p className="font-serif text-2xl text-[#141413] mb-2">No matching lots</p>
                  <p className="text-sm text-[#5C5953] mb-5">
                    Try another search term or return to all categories.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                    }}
                    className="px-5 py-2 text-xs font-medium border border-[#141413] text-[#141413] hover:bg-[#141413] hover:text-white transition-colors cursor-pointer"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {filteredLots.map((lot) => (
                    <LotCard
                      key={lot.id}
                      lot={lot}
                      nowMs={nowMs}
                      isWatched={watchedIds.has(lot.id)}
                      isLeading={Boolean(user && lot.highestBidderId === user.uid)}
                      onSelect={(l) => setSelectedLotId(l.id)}
                      onToggleWatch={(l) => void handleToggleWatch(l)}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Section 3: House Standards */}
            <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-[#E2DFD7] mt-8">
              <div className="max-w-xl mb-10">
                <p className="text-xs font-mono text-[#8C6A3E] mb-2">The House Standard</p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#141413]">
                  Provenance, Precision, and Real-Time Transparency
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
                <div className="space-y-2.5">
                  <p className="font-mono text-xs text-[#8C6A3E] tabular-nums">01.</p>
                  <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                    Verified Provenance
                  </h3>
                  <p className="text-sm text-[#5C5953] leading-relaxed">
                    Every lot is cataloged with physical inspection notes, condition disclosures,
                    and documented ownership history prior to opening.
                  </p>
                </div>
                <div className="space-y-2.5">
                  <p className="font-mono text-xs text-[#8C6A3E] tabular-nums">02.</p>
                  <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                    Atomic Live Bidding
                  </h3>
                  <p className="text-sm text-[#5C5953] leading-relaxed">
                    Bids validate directly against minimum increments and write to an immutable
                    public ledger showing paddle numbers without exposing private emails.
                  </p>
                </div>
                <div className="space-y-2.5">
                  <p className="font-mono text-xs text-[#8C6A3E] tabular-nums">03.</p>
                  <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                    Insured Global Dispatch
                  </h3>
                  <p className="text-sm text-[#5C5953] leading-relaxed">
                    Specialists coordinate climate-controlled fine art crating, armored timepiece
                    transit, and enclosed automotive transport worldwide.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}

        {activeView === 'watchlist' && (
          <WatchlistSection
            user={user}
            watchlist={watchlist}
            lots={mergedLots}
            nowMs={nowMs}
            onSignIn={() => void handleSignIn()}
            onSelectLot={(l) => setSelectedLotId(l.id)}
            onToggleWatch={(l) => void handleToggleWatch(l)}
            onBrowseCatalog={() => setActiveView('catalog')}
          />
        )}

        {activeView === 'bids' && (
          <MyBidsSection
            user={user}
            userBids={userBids}
            lots={mergedLots}
            onSignIn={() => void handleSignIn()}
            onSelectLot={(l) => setSelectedLotId(l.id)}
            onBrowseCatalog={() => setActiveView('catalog')}
          />
        )}

        {activeView === 'consign' && (
          <ConsignSection
            user={user}
            profile={profile}
            nextLotIndex={mergedLots.length + 1}
            onSignIn={() => void handleSignIn()}
            onCreated={(lotId) => {
              setActiveView('catalog');
              setSelectedLotId(lotId);
              setToast('Consignment published and open for bidding.');
            }}
          />
        )}
      </main>

      {/* Calm Editorial Footer */}
      <footer className="bg-white border-t border-[#E2DFD7]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-serif text-xl font-semibold text-[#141413]">Alden &amp; Vale</p>
            <p className="text-xs text-[#5C5953] mt-1">
              New York · London · Geneva — Fine Auctions &amp; Private Sales
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#5C5953]">
            <button
              type="button"
              onClick={() => setActiveView('catalog')}
              className="hover:text-[#141413] transition-colors cursor-pointer"
            >
              Live Auctions
            </button>
            <button
              type="button"
              onClick={() => setActiveView('watchlist')}
              className="hover:text-[#141413] transition-colors cursor-pointer"
            >
              Watchlist
            </button>
            <button
              type="button"
              onClick={() => setActiveView('bids')}
              className="hover:text-[#141413] transition-colors cursor-pointer"
            >
              My Bids
            </button>
            <button
              type="button"
              onClick={() => setActiveView('consign')}
              className="hover:text-[#141413] transition-colors cursor-pointer"
            >
              Consign
            </button>
            <span>© {new Date().getFullYear()} Alden &amp; Vale</span>
          </div>
        </div>
      </footer>

      {selectedLot && (
        <LotDetailModal
          lot={selectedLot}
          nowMs={nowMs}
          user={user}
          profile={profile}
          isWatched={watchedIds.has(selectedLot.id)}
          onClose={() => setSelectedLotId(null)}
          onSignIn={() => void handleSignIn()}
          onToggleWatch={(l) => void handleToggleWatch(l)}
          onBidSuccess={(msg) => setToast(msg)}
        />
      )}

      {accountOpen && user && (
        <CollectorAccountModal
          user={user}
          profile={profile}
          onClose={() => setAccountOpen(false)}
          onSignOut={() => void handleSignOut()}
          onProfileUpdated={(newName) => {
            setProfile((prev) => (prev ? { ...prev, displayName: newName } : prev));
          }}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#141413] text-white px-4 py-3 text-xs sm:text-sm shadow-lg flex items-center gap-3"
        >
          <Check className="w-4 h-4 shrink-0 text-[#D8B987]" />
          <span className="leading-snug">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
