import type { User } from 'firebase/auth';
import { Bookmark } from 'lucide-react';
import type { AuctionLot, WatchlistEntry } from '../types/auction';
import { LotCard } from './LotCard';

interface WatchlistSectionProps {
  user: User | null;
  watchlist: WatchlistEntry[];
  lots: AuctionLot[];
  nowMs: number;
  onSignIn: () => void;
  onSelectLot: (lot: AuctionLot) => void;
  onToggleWatch: (lot: AuctionLot) => void;
  onBrowseCatalog: () => void;
}

export function WatchlistSection({
  user,
  watchlist,
  lots,
  nowMs,
  onSignIn,
  onSelectLot,
  onToggleWatch,
  onBrowseCatalog,
}: WatchlistSectionProps) {
  const watchedIds = new Set(watchlist.map((w) => w.lotId));
  const watchedLots = lots.filter((l) => watchedIds.has(l.id));

  return (
    <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DFD7] pb-6">
        <div>
          <p className="text-xs font-mono text-[#8C6A3E] mb-2">Personal Archive</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#141413]">
            Watchlist
          </h1>
        </div>
        <p className="text-sm text-[#5C5953] tabular-nums">
          {watchedLots.length} {watchedLots.length === 1 ? 'saved lot' : 'saved lots'}
        </p>
      </div>

      {!user ? (
        <div className="bg-white border border-[#E2DFD7] p-10 text-center max-w-xl mx-auto">
          <Bookmark className="w-7 h-7 stroke-[1.4] text-[#8C6A3E] mx-auto mb-4" />
          <h2 className="font-serif text-2xl font-semibold text-[#141413] mb-2">
            Sign in to view your saved lots
          </h2>
          <p className="text-sm text-[#5C5953] mb-6 leading-relaxed">
            Save upcoming timepieces, fine art, and collectibles to track bids and closing times in
            one place.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-2.5 bg-[#141413] text-white text-sm font-medium hover:bg-[#2B2A28] transition-colors cursor-pointer"
          >
            Register to Bid
          </button>
        </div>
      ) : watchedLots.length === 0 ? (
        <div className="bg-white border border-[#E2DFD7] p-10 text-center max-w-xl mx-auto">
          <Bookmark className="w-7 h-7 stroke-[1.4] text-[#8C6A3E] mx-auto mb-4" />
          <h2 className="font-serif text-2xl font-semibold text-[#141413] mb-2">
            Your watchlist is empty
          </h2>
          <p className="text-sm text-[#5C5953] mb-6 leading-relaxed">
            Select the bookmark icon on any lot in the live catalog to follow its bidding activity.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="px-6 py-2.5 bg-[#141413] text-white text-sm font-medium hover:bg-[#2B2A28] transition-colors cursor-pointer"
          >
            Browse Live Auctions
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {watchedLots.map((lot) => (
            <LotCard
              key={lot.id}
              lot={lot}
              nowMs={nowMs}
              isWatched={true}
              isLeading={lot.highestBidderId === user.uid}
              onSelect={onSelectLot}
              onToggleWatch={onToggleWatch}
            />
          ))}
        </div>
      )}
    </section>
  );
}
