import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { Bookmark, Check, Clock, Gavel, ShieldCheck, X } from 'lucide-react';
import { formatCountdown, formatCurrency } from '../data/catalog';
import {
  closeLotBySellerOrAdmin,
  isAdminUser,
  placeBidOnLot,
  submitInquiry,
  subscribeToLotBids,
} from '../services/auctionService';
import type { AuctionLot, ContactPreference, LotBid, UserProfile } from '../types/auction';
import { LotImage } from './LotImage';

interface LotDetailModalProps {
  lot: AuctionLot;
  nowMs: number;
  user: User | null;
  profile: UserProfile | null;
  isWatched: boolean;
  onClose: () => void;
  onSignIn: () => void;
  onToggleWatch: (lot: AuctionLot) => void;
  onBidSuccess: (message: string) => void;
}

type DossierTab = 'overview' | 'provenance' | 'condition' | 'inquire';

export function LotDetailModal({
  lot,
  nowMs,
  user,
  profile,
  isWatched,
  onClose,
  onSignIn,
  onToggleWatch,
  onBidSuccess,
}: LotDetailModalProps) {
  const [activeTab, setActiveTab] = useState<DossierTab>('overview');
  const [liveBids, setLiveBids] = useState<LotBid[]>([]);
  const [customBid, setCustomBid] = useState<string>('');
  const [bidding, setBidding] = useState(false);
  const [closingLot, setClosingLot] = useState(false);
  const [bidError, setBidError] = useState<string | null>(null);
  const [bidConfirm, setBidConfirm] = useState<string | null>(null);

  const [contactPreference, setContactPreference] = useState<ContactPreference>('email');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [sendingInquiry, setSendingInquiry] = useState(false);
  const [inquiryFeedback, setInquiryFeedback] = useState<string | null>(null);
  const [inquiryError, setInquiryError] = useState<string | null>(null);

  const minNextBid =
    lot.bidCount === 0 ? lot.startingBid : lot.currentBid + lot.bidIncrement;

  const isClosed = lot.status === 'closed' || lot.endsAtMs <= nowMs;
  const isLeading = Boolean(user && lot.highestBidderId === user.uid);
  const canManageLot = Boolean(
    user && !lot.isLocalSeed && (isAdminUser(user) || lot.sellerId === user.uid) && !isClosed,
  );

  useEffect(() => {
    setCustomBid(String(minNextBid));
    setBidError(null);
  }, [lot.id, minNextBid]);

  useEffect(() => {
    if (lot.isLocalSeed) {
      setLiveBids([]);
      return;
    }
    const unsub = subscribeToLotBids(lot.id, (bids) => {
      setLiveBids(bids);
    });
    return unsub;
  }, [lot.id, lot.isLocalSeed]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmitBid = async (amountValue: number) => {
    setBidError(null);
    setBidConfirm(null);

    if (!user || !profile) {
      onSignIn();
      return;
    }

    if (!Number.isFinite(amountValue) || amountValue < minNextBid) {
      setBidError(`Enter at least ${formatCurrency(minNextBid)}.`);
      return;
    }

    setBidding(true);
    try {
      await placeBidOnLot({
        user,
        profile,
        lot,
        amount: Math.round(amountValue),
      });
      const msg = `Bid of ${formatCurrency(Math.round(amountValue))} recorded on ${lot.lotNumber}.`;
      setBidConfirm(msg);
      onBidSuccess(msg);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to place your bid right now.';
      try {
        const parsed = JSON.parse(msg) as { error?: string };
        setBidError(parsed.error || 'Permission denied while placing bid.');
      } catch {
        setBidError(msg);
      }
    } finally {
      setBidding(false);
    }
  };

  const handleCloseLot = async () => {
    if (!canManageLot) return;
    setClosingLot(true);
    setBidError(null);
    try {
      await closeLotBySellerOrAdmin(lot.id);
      onBidSuccess(`${lot.lotNumber} is now closed.`);
    } catch (err) {
      setBidError(err instanceof Error ? err.message : 'Unable to close lot.');
    } finally {
      setClosingLot(false);
    }
  };

  const handleInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setInquiryFeedback(null);
    setInquiryError(null);

    if (!user) {
      onSignIn();
      return;
    }

    if (inquiryMessage.trim().length < 5) {
      setInquiryError('Please include a brief note (at least 5 characters).');
      return;
    }

    setSendingInquiry(true);
    try {
      await submitInquiry({
        user,
        lot,
        contactPreference,
        message: inquiryMessage,
      });
      setInquiryMessage('');
      setInquiryFeedback('Your inquiry has been logged with our specialist desk.');
    } catch (err) {
      setInquiryError(
        err instanceof Error ? err.message : 'Could not send inquiry at this time.',
      );
    } finally {
      setSendingInquiry(false);
    }
  };

  const quickBids = [
    minNextBid,
    minNextBid + lot.bidIncrement,
    minNextBid + lot.bidIncrement * 3,
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lot-detail-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[1120px] max-h-[92vh] bg-[#F8F7F4] border border-[#E2DFD7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar inside modal */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 bg-white border-b border-[#E2DFD7] shrink-0">
          <div className="flex items-center gap-2 text-xs text-[#5C5953] truncate">
            <span className="font-mono tabular-nums text-[#141413] font-medium">
              {lot.lotNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span>{lot.category}</span>
            <span aria-hidden="true">·</span>
            <span>{lot.location}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleWatch(lot)}
              className={`px-3 py-1.5 text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                isWatched
                  ? 'bg-[#141413] text-white border-[#141413]'
                  : 'bg-white text-[#141413] border-[#E2DFD7] hover:border-[#141413]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isWatched ? 'currentColor' : 'none'} />
              {isWatched ? 'Saved' : 'Save Lot'}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close lot details"
              className="w-9 h-9 flex items-center justify-center border border-[#E2DFD7] bg-white text-[#141413] hover:bg-[#141413] hover:text-white hover:border-[#141413] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto flex-1">
          {/* Left: Gallery image + Dossier tabs */}
          <div className="lg:col-span-7 bg-white lg:border-r border-[#E2DFD7] flex flex-col">
            <div className="aspect-[4/3] w-full bg-[#F0EEE9] overflow-hidden shrink-0">
              <LotImage
                src={lot.imageUrl}
                alt={lot.title}
                category={lot.category}
                lotNumber={lot.lotNumber}
              />
            </div>

            <div className="p-5 sm:p-7 flex-1">
              <div className="flex items-center gap-6 border-b border-[#E2DFD7] mb-5 overflow-x-auto">
                {(
                  [
                    ['overview', 'Overview'],
                    ['provenance', 'Provenance'],
                    ['condition', 'Condition'],
                    ['inquire', 'Ask Specialist'],
                  ] as [DossierTab, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`pb-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-[1.5px] -mb-[1px] ${
                      activeTab === id
                        ? 'text-[#141413] border-[#141413]'
                        : 'text-[#5C5953] border-transparent hover:text-[#141413]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {activeTab === 'overview' && (
                <div className="space-y-4">
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#2C2B29]">
                    {lot.description}
                  </p>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#E2DFD7] text-sm">
                    <div>
                      <p className="text-xs text-[#5C5953] mb-1">Estimate</p>
                      <p className="font-mono tabular-nums text-[#141413]">
                        {formatCurrency(lot.estimateLow)} – {formatCurrency(lot.estimateHigh)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#5C5953] mb-1">Consignor</p>
                      <p className="text-[#141413]">{lot.sellerName}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'provenance' && (
                <div className="space-y-3">
                  <p className="text-xs font-mono text-[#8C6A3E]">Recorded History</p>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#2C2B29]">
                    {lot.provenance}
                  </p>
                </div>
              )}

              {activeTab === 'condition' && (
                <div className="space-y-3">
                  <p className="text-xs font-mono text-[#8C6A3E]">Specialist Assessment</p>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#2C2B29]">
                    {lot.conditionReport}
                  </p>
                </div>
              )}

              {activeTab === 'inquire' && (
                <form onSubmit={handleInquirySubmit} className="space-y-4">
                  <p className="text-sm text-[#5C5953]">
                    Request high-resolution detail photos, schedule a private gallery viewing, or
                    speak with our {lot.category.toLowerCase()} specialist.
                  </p>

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-2">
                      Preferred Contact
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          ['email', 'Email'],
                          ['phone', 'Phone Call'],
                          ['viewing', 'Viewing'],
                        ] as [ContactPreference, string][]
                      ).map(([pref, label]) => (
                        <button
                          key={pref}
                          type="button"
                          onClick={() => setContactPreference(pref)}
                          className={`py-2 px-3 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                            contactPreference === pref
                              ? 'bg-[#141413] text-white border-[#141413]'
                              : 'bg-white text-[#5C5953] border-[#E2DFD7] hover:text-[#141413]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-message"
                      className="block text-xs font-medium text-[#141413] mb-2"
                    >
                      Message
                    </label>
                    <textarea
                      id="inquiry-message"
                      rows={3}
                      maxLength={1000}
                      value={inquiryMessage}
                      onChange={(e) => setInquiryMessage(e.target.value)}
                      placeholder="Ask about documentation, shipping, or viewing availability..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413] transition-colors"
                    />
                  </div>

                  {inquiryError && <p className="text-xs text-red-700">{inquiryError}</p>}
                  {inquiryFeedback && (
                    <p className="text-xs text-[#2E6240] flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" />
                      {inquiryFeedback}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={sendingInquiry}
                    className="px-5 py-2.5 bg-[#141413] text-white text-sm font-medium hover:bg-[#2B2A28] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {user ? (sendingInquiry ? 'Sending...' : 'Send Inquiry') : 'Sign In to Inquire'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right: Contiguous Bidding Module & Live Bid History */}
          <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col gap-6 bg-[#F8F7F4]">
            <div>
              <h2
                id="lot-detail-title"
                className="font-serif text-3xl leading-tight font-semibold text-[#141413] mb-2"
              >
                {lot.title}
              </h2>
              <p className="text-sm text-[#5C5953] leading-relaxed">{lot.subtitle}</p>
            </div>

            <div className="bg-white border border-[#E2DFD7] p-5 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5C5953] mb-1">
                    {lot.bidCount > 0 ? 'Current Bid' : 'Starting Bid'}
                  </p>
                  <p className="font-mono text-3xl font-semibold text-[#141413] tabular-nums">
                    {formatCurrency(lot.bidCount > 0 || lot.isLocalSeed ? lot.currentBid : lot.startingBid)}
                  </p>
                  <p className="text-xs text-[#5C5953] mt-1 tabular-nums">
                    {lot.bidCount} {lot.bidCount === 1 ? 'bid' : 'bids'} · Increment{' '}
                    {formatCurrency(lot.bidIncrement)}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-[#5C5953] mb-1 flex items-center justify-end gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {isClosed ? 'Status' : 'Time Remaining'}
                  </p>
                  <p className="font-mono text-sm font-medium text-[#141413] tabular-nums">
                    {isClosed ? 'Bidding Closed' : formatCountdown(lot.endsAtMs, nowMs)}
                  </p>
                </div>
              </div>

              {isLeading && (
                <div className="py-2 px-3 bg-[#EFF4EE] border border-[#C9DBC6] text-xs font-medium text-[#274F2B] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  You currently hold the highest bid on this lot.
                </div>
              )}

              {!isClosed ? (
                <div className="space-y-4 pt-4 border-t border-[#E2DFD7]">
                  <div>
                    <p className="text-xs text-[#5C5953] mb-2">Quick Bid Increments</p>
                    <div className="grid grid-cols-3 gap-2">
                      {quickBids.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          disabled={bidding}
                          onClick={() => handleSubmitBid(amt)}
                          className="py-2 px-2 text-xs font-mono font-medium border border-[#E2DFD7] bg-[#F8F7F4] text-[#141413] hover:border-[#141413] hover:bg-white transition-colors tabular-nums cursor-pointer disabled:opacity-50"
                        >
                          {formatCurrency(amt)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleSubmitBid(Number(customBid));
                    }}
                    className="space-y-3"
                  >
                    <label
                      htmlFor="custom-bid-input"
                      className="block text-xs font-medium text-[#141413]"
                    >
                      Custom Bid (USD, min {formatCurrency(minNextBid)})
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="custom-bid-input"
                        type="number"
                        min={minNextBid}
                        step={lot.bidIncrement}
                        value={customBid}
                        onChange={(e) => setCustomBid(e.target.value)}
                        className="flex-1 min-w-0 px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
                      />
                      <button
                        type="submit"
                        disabled={bidding}
                        className="px-5 py-2.5 bg-[#141413] text-white text-sm font-medium hover:bg-[#2B2A28] disabled:opacity-50 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <Gavel className="w-4 h-4" />
                        {bidding ? 'Placing...' : user ? 'Place Bid' : 'Sign In'}
                      </button>
                    </div>
                  </form>

                  {bidError && <p className="text-xs text-red-700 leading-relaxed">{bidError}</p>}
                  {bidConfirm && (
                    <p className="text-xs text-[#274F2B] leading-relaxed">{bidConfirm}</p>
                  )}

                  {!user && (
                    <p className="text-xs text-[#5C5953]">
                      Sign in with Google to receive your verified bidder paddle and submit binding
                      bids.
                    </p>
                  )}
                </div>
              ) : (
                <div className="pt-4 border-t border-[#E2DFD7] text-sm text-[#5C5953]">
                  {lot.bidCount > 0 ? (
                    <p>
                      Sold to <span className="text-[#141413] font-medium">{lot.highestBidderName}</span>{' '}
                      at <span className="font-mono tabular-nums text-[#141413]">{formatCurrency(lot.currentBid)}</span>.
                    </p>
                  ) : (
                    <p>Bidding concluded without reserve sale.</p>
                  )}
                </div>
              )}

              {canManageLot && (
                <div className="pt-4 border-t border-[#E2DFD7] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#5C5953]">Lot management</span>
                  <button
                    type="button"
                    disabled={closingLot}
                    onClick={handleCloseLot}
                    className="px-3.5 py-1.5 text-xs font-medium border border-[#8C6A3E] text-[#8C6A3E] hover:bg-[#8C6A3E] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {closingLot ? 'Closing...' : 'Close Bidding'}
                  </button>
                </div>
              )}
            </div>

            {/* Live Bid Ledger */}
            <div className="bg-white border border-[#E2DFD7] p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-[#141413]">Bid Ledger</h3>
                <span className="text-xs text-[#5C5953] tabular-nums">
                  {liveBids.length} recorded
                </span>
              </div>

              {liveBids.length === 0 ? (
                <p className="text-xs text-[#5C5953] leading-relaxed py-3">
                  {lot.isLocalSeed
                    ? 'No live online bids recorded yet. Be the first collector to open bidding on this lot.'
                    : 'No bids placed yet. The opening bid begins at ' +
                      formatCurrency(lot.startingBid) +
                      '.'}
                </p>
              ) : (
                <div className="divide-y divide-[#E2DFD7] max-h-56 overflow-y-auto">
                  {liveBids.map((bid, idx) => (
                    <div
                      key={bid.id}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#141413] truncate">
                          {bid.bidderName}
                          {idx === 0 ? ' · Leading' : ''}
                        </p>
                        <p className="font-mono text-[#5C5953] tabular-nums">
                          Paddle {bid.paddleNumber}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-[#141413] tabular-nums whitespace-nowrap">
                        {formatCurrency(bid.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
