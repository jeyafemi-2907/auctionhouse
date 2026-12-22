import type { User } from 'firebase/auth';
import { Gavel } from 'lucide-react';
import { formatCurrency } from '../data/catalog';
import type { AuctionLot, UserBidRecord } from '../types/auction';
import { LotImage } from './LotImage';

interface MyBidsSectionProps {
  user: User | null;
  userBids: UserBidRecord[];
  lots: AuctionLot[];
  onSignIn: () => void;
  onSelectLot: (lot: AuctionLot) => void;
  onBrowseCatalog: () => void;
}

export function MyBidsSection({
  user,
  userBids,
  lots,
  onSignIn,
  onSelectLot,
  onBrowseCatalog,
}: MyBidsSectionProps) {
  const lotMap = new Map(lots.map((l) => [l.id, l]));

  return (
    <section className="max-w-[1160px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DFD7] pb-6">
        <div>
          <p className="text-xs font-mono text-[#8C6A3E] mb-2">Bidding Activity</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#141413]">
            My Bids
          </h1>
        </div>
        <p className="text-sm text-[#5C5953] tabular-nums">
          {userBids.length} {userBids.length === 1 ? 'recorded bid' : 'recorded bids'}
        </p>
      </div>

      {!user ? (
        <div className="bg-white border border-[#E2DFD7] p-10 text-center max-w-xl mx-auto">
          <Gavel className="w-7 h-7 stroke-[1.4] text-[#8C6A3E] mx-auto mb-4" />
          <h2 className="font-serif text-2xl font-semibold text-[#141413] mb-2">
            Sign in to view your bid ledger
          </h2>
          <p className="text-sm text-[#5C5953] mb-6 leading-relaxed">
            Your submitted bids, live leading positions, and won lots are tracked privately inside
            your collector account.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-2.5 bg-[#141413] text-white text-sm font-medium hover:bg-[#2B2A28] transition-colors cursor-pointer"
          >
            Register to Bid
          </button>
        </div>
      ) : userBids.length === 0 ? (
        <div className="bg-white border border-[#E2DFD7] p-10 text-center max-w-xl mx-auto">
          <Gavel className="w-7 h-7 stroke-[1.4] text-[#8C6A3E] mx-auto mb-4" />
          <h2 className="font-serif text-2xl font-semibold text-[#141413] mb-2">
            No bids submitted yet
          </h2>
          <p className="text-sm text-[#5C5953] mb-6 leading-relaxed">
            Explore the live catalog to place your first bid across timepieces, fine art, classic
            automobiles, and collectible design.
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
        <div className="bg-white border border-[#E2DFD7] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-[#E2DFD7] text-xs font-medium text-[#5C5953]">
                <th className="py-3.5 px-5">Lot</th>
                <th className="py-3.5 px-4">Your Bid</th>
                <th className="py-3.5 px-4">Current High</th>
                <th className="py-3.5 px-4">Position</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DFD7] text-sm">
              {userBids.map((record) => {
                const liveLot = lotMap.get(record.lotId);
                const isHighest = liveLot
                  ? liveLot.highestBidderId === user.uid && record.amount === liveLot.currentBid
                  : false;
                const isClosed = liveLot?.status === 'closed';
                const positionLabel = isClosed
                  ? isHighest
                    ? 'Won'
                    : 'Concluded'
                  : isHighest
                    ? 'Leading'
                    : 'Outbid';

                return (
                  <tr key={record.bidId} className="hover:bg-[#F8F7F4]/70 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3.5">
                        <div className="w-16 aspect-[4/3] bg-[#F0EEE9] overflow-hidden shrink-0">
                          <LotImage
                            src={record.imageUrl}
                            alt={record.lotTitle}
                            category={liveLot?.category || 'Fine Art'}
                            lotNumber={record.lotNumber}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-mono text-xs text-[#5C5953] tabular-nums">
                            {record.lotNumber}
                          </p>
                          <p className="font-medium text-[#141413] truncate max-w-[280px]">
                            {record.lotTitle}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono tabular-nums text-[#141413]">
                      {formatCurrency(record.amount)}
                    </td>
                    <td className="py-4 px-4 font-mono tabular-nums text-[#5C5953]">
                      {liveLot ? formatCurrency(liveLot.currentBid) : '—'}
                    </td>
                    <td className="py-4 px-4 text-xs font-medium text-[#141413]">
                      {positionLabel}
                    </td>
                    <td className="py-4 px-5 text-right">
                      {liveLot ? (
                        <button
                          type="button"
                          onClick={() => onSelectLot(liveLot)}
                          className="text-xs font-medium text-[#141413] underline underline-offset-4 hover:text-[#8C6A3E] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {isClosed ? 'View Result' : 'Inspect Lot'}
                        </button>
                      ) : (
                        <span className="text-xs text-[#5C5953]">Archived</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
