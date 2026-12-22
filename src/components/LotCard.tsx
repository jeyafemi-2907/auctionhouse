import { Bookmark } from 'lucide-react';
import { formatCountdown, formatCurrency } from '../data/catalog';
import type { AuctionLot } from '../types/auction';
import { LotImage } from './LotImage';

interface LotCardProps {
  lot: AuctionLot;
  nowMs: number;
  isWatched: boolean;
  isLeading: boolean;
  onSelect: (lot: AuctionLot) => void;
  onToggleWatch: (lot: AuctionLot) => void;
}

export function LotCard({
  lot,
  nowMs,
  isWatched,
  isLeading,
  onSelect,
  onToggleWatch,
}: LotCardProps) {
  const isClosed = lot.status === 'closed' || lot.endsAtMs <= nowMs;
  const countdownText = isClosed ? 'Closed' : formatCountdown(lot.endsAtMs, nowMs);

  return (
    <article className="group bg-white border border-[#E2DFD7] flex flex-col transition-transform duration-200 ease-out hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] bg-[#F0EEE9] overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(lot)}
          className="w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8C6A3E]"
          aria-label={`Inspect ${lot.title}`}
        >
          <LotImage
            src={lot.imageUrl}
            alt={lot.title}
            category={lot.category}
            lotNumber={lot.lotNumber}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatch(lot);
          }}
          aria-label={isWatched ? `Remove ${lot.title} from watchlist` : `Save ${lot.title} to watchlist`}
          aria-pressed={isWatched}
          className={`absolute top-3 right-3 w-10 h-10 flex items-center justify-center border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6A3E] ${
            isWatched
              ? 'bg-[#141413] text-white border-[#141413]'
              : 'bg-white/92 text-[#141413] border-[#E2DFD7] hover:bg-[#141413] hover:text-white hover:border-[#141413]'
          }`}
        >
          <Bookmark className="w-4 h-4" fill={isWatched ? 'currentColor' : 'none'} strokeWidth={1.6} />
        </button>
      </div>

      <div className="p-5 flex flex-col flex-1">
        {/* Clean unboxed metadata */}
        <div className="flex items-center gap-2 text-xs text-[#5C5953] mb-2 truncate">
          <span className="font-mono tabular-nums shrink-0">{lot.lotNumber}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{lot.category}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{lot.location}</span>
        </div>

        <h3 className="font-serif text-[22px] leading-snug font-semibold text-[#141413] mb-1.5 line-clamp-2">
          <button
            type="button"
            onClick={() => onSelect(lot)}
            className="text-left hover:text-[#8C6A3E] transition-colors cursor-pointer"
          >
            {lot.title}
          </button>
        </h3>

        <p className="text-sm text-[#5C5953] leading-relaxed line-clamp-2 mb-5">
          {lot.subtitle}
        </p>

        <div className="mt-auto pt-4 border-t border-[#E2DFD7]">
          <div className="flex items-baseline justify-between gap-4 mb-1">
            <span className="text-xs text-[#5C5953]">
              {lot.bidCount > 0 ? 'Current Bid' : 'Opening Bid'}
              {isLeading ? ' · You Lead' : ''}
            </span>
            <span className="text-xs text-[#5C5953] font-mono tabular-nums whitespace-nowrap">
              {countdownText}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-4 mb-4">
            <span className="font-mono text-lg font-semibold text-[#141413] tabular-nums">
              {formatCurrency(lot.currentBid)}
            </span>
            <span className="text-xs text-[#5C5953] tabular-nums whitespace-nowrap">
              Est. {formatCurrency(lot.estimateLow)}–{formatCurrency(lot.estimateHigh)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(lot)}
            className={`w-full py-2.5 px-4 text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6A3E] focus-visible:ring-offset-1 ${
              isClosed
                ? 'border border-[#E2DFD7] text-[#5C5953] bg-[#F8F7F4] hover:bg-[#F0EEE9]'
                : 'bg-[#141413] text-white hover:bg-[#2B2A28]'
            }`}
          >
            {isClosed ? 'View Result' : 'Place Bid'}
          </button>
        </div>
      </div>
    </article>
  );
}
