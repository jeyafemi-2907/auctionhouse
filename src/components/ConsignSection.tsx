import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { Check } from 'lucide-react';
import { createConsignedLot } from '../services/auctionService';
import { LOT_CATEGORIES, type LotCategory, type UserProfile } from '../types/auction';

interface ConsignSectionProps {
  user: User | null;
  profile: UserProfile | null;
  nextLotIndex: number;
  onSignIn: () => void;
  onCreated: (lotId: string) => void;
}

export function ConsignSection({
  user,
  profile,
  nextLotIndex,
  onSignIn,
  onCreated,
}: ConsignSectionProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<LotCategory>('Fine Art');
  const [location, setLocation] = useState('New York Flagship');
  const [description, setDescription] = useState('');
  const [provenance, setProvenance] = useState('');
  const [conditionReport, setConditionReport] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [estimateLow, setEstimateLow] = useState('15000');
  const [estimateHigh, setEstimateHigh] = useState('22000');
  const [startingBid, setStartingBid] = useState('12000');
  const [bidIncrement, setBidIncrement] = useState('500');
  const [durationDays, setDurationDays] = useState('5');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!user || !profile) {
      onSignIn();
      return;
    }

    const low = Number(estimateLow);
    const high = Number(estimateHigh);
    const start = Number(startingBid);
    const inc = Number(bidIncrement);
    const days = Number(durationDays);

    if (title.trim().length < 3) {
      setError('Please enter a lot title of at least 3 characters.');
      return;
    }
    if (!(low > 0) || !(high >= low) || !(start > 0) || !(inc > 0)) {
      setError('Estimates, starting bid, and increment must be positive values.');
      return;
    }
    if (imageUrl.trim() && !imageUrl.trim().startsWith('https://')) {
      setError('Optional image URL must begin with https:// (leave blank for a house typographic plate).');
      return;
    }

    setSubmitting(true);
    try {
      const lotId = await createConsignedLot(
        user,
        profile,
        {
          title,
          subtitle: subtitle || `${category} lot consigned through Alden & Vale`,
          category,
          location,
          description:
            description || 'Private consignment offered directly through our online auction room.',
          provenance: provenance || 'Consigned by current private owner.',
          conditionReport: conditionReport || 'Detailed condition notes available on request.',
          imageUrl,
          estimateLow: low,
          estimateHigh: high,
          startingBid: start,
          bidIncrement: inc,
          durationDays: days,
        },
        nextLotIndex,
      );
      setSuccess('Your lot is now live in the auction catalog.');
      setTitle('');
      setSubtitle('');
      setDescription('');
      setProvenance('');
      setConditionReport('');
      setImageUrl('');
      onCreated(lotId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish consignment lot.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-[920px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="mb-10">
        <p className="text-xs font-mono text-[#8C6A3E] mb-2">Seller Consignment Desk</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#141413] mb-3">
          Offer a Lot at Auction
        </h1>
        <p className="text-sm sm:text-base text-[#5C5953] max-w-2xl leading-relaxed">
          List fine art, horology, design objects, collector cameras, jewelry, or classic
          automobiles directly into our live catalog with transparent provenance and bidding rules.
        </p>
      </div>

      {!user && (
        <div className="mb-8 p-6 bg-white border border-[#E2DFD7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#141413] mb-1">Sign in to submit a lot</p>
            <p className="text-xs text-[#5C5953]">
              A verified collector account is required to publish and manage auction lots.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="px-5 py-2.5 bg-[#141413] text-white text-sm font-medium hover:bg-[#2B2A28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Register to Bid
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-[#E2DFD7] p-6 sm:p-9 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label htmlFor="consign-title" className="block text-xs font-medium text-[#141413] mb-1.5">
              Lot Title
            </label>
            <input
              id="consign-title"
              type="text"
              required
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 1964 Stainless Steel Diving Chronograph"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="consign-subtitle" className="block text-xs font-medium text-[#141413] mb-1.5">
              Catalog Subtitle
            </label>
            <input
              id="consign-subtitle"
              type="text"
              maxLength={180}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Key specifications, materials, or edition details"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            />
          </div>

          <div>
            <label htmlFor="consign-category" className="block text-xs font-medium text-[#141413] mb-1.5">
              Category
            </label>
            <select
              id="consign-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as LotCategory)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            >
              {LOT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="consign-location" className="block text-xs font-medium text-[#141413] mb-1.5">
              Gallery Location
            </label>
            <select
              id="consign-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            >
              <option value="New York Flagship">New York Flagship</option>
              <option value="London Gallery">London Gallery</option>
              <option value="Geneva Salon">Geneva Salon</option>
              <option value="Zurich Private Vault">Zurich Private Vault</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#E2DFD7]">
          <div>
            <label htmlFor="consign-est-low" className="block text-xs font-medium text-[#141413] mb-1.5">
              Est. Low (USD)
            </label>
            <input
              id="consign-est-low"
              type="number"
              min={100}
              required
              value={estimateLow}
              onChange={(e) => setEstimateLow(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-mono tabular-nums bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            />
          </div>
          <div>
            <label htmlFor="consign-est-high" className="block text-xs font-medium text-[#141413] mb-1.5">
              Est. High (USD)
            </label>
            <input
              id="consign-est-high"
              type="number"
              min={100}
              required
              value={estimateHigh}
              onChange={(e) => setEstimateHigh(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-mono tabular-nums bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            />
          </div>
          <div>
            <label htmlFor="consign-start" className="block text-xs font-medium text-[#141413] mb-1.5">
              Opening Bid
            </label>
            <input
              id="consign-start"
              type="number"
              min={100}
              required
              value={startingBid}
              onChange={(e) => setStartingBid(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-mono tabular-nums bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            />
          </div>
          <div>
            <label htmlFor="consign-inc" className="block text-xs font-medium text-[#141413] mb-1.5">
              Bid Increment
            </label>
            <input
              id="consign-inc"
              type="number"
              min={50}
              required
              value={bidIncrement}
              onChange={(e) => setBidIncrement(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-mono tabular-nums bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label htmlFor="consign-days" className="block text-xs font-medium text-[#141413] mb-1.5">
              Duration (Days)
            </label>
            <select
              id="consign-days"
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            >
              <option value="2">2 Days</option>
              <option value="5">5 Days</option>
              <option value="7">7 Days</option>
              <option value="14">14 Days</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="consign-image" className="block text-xs font-medium text-[#141413] mb-1.5">
              Photograph URL (optional HTTPS)
            </label>
            <input
              id="consign-image"
              type="url"
              maxLength={500}
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Leave blank to use a studio catalog plate"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="consign-desc" className="block text-xs font-medium text-[#141413] mb-1.5">
            Catalog Description
          </label>
          <textarea
            id="consign-desc"
            rows={3}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe craftsmanship, dimensions, rarity, and included documentation..."
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="consign-prov" className="block text-xs font-medium text-[#141413] mb-1.5">
              Provenance
            </label>
            <textarea
              id="consign-prov"
              rows={2}
              maxLength={600}
              value={provenance}
              onChange={(e) => setProvenance(e.target.value)}
              placeholder="Ownership history, exhibitions, or certificates"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            />
          </div>
          <div>
            <label htmlFor="consign-cond" className="block text-xs font-medium text-[#141413] mb-1.5">
              Condition Summary
            </label>
            <textarea
              id="consign-cond"
              rows={2}
              maxLength={600}
              value={conditionReport}
              onChange={(e) => setConditionReport(e.target.value)}
              placeholder="Notable wear, restoration history, or service records"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            />
          </div>
        </div>

        {error && <p className="text-xs text-red-700">{error}</p>}
        {success && (
          <p className="text-xs text-[#274F2B] flex items-center gap-1.5">
            <Check className="w-4 h-4" />
            {success}
          </p>
        )}

        <div className="pt-2 flex items-center justify-end gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-[#141413] text-white text-sm font-medium hover:bg-[#2B2A28] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            {submitting ? 'Publishing...' : user ? 'Publish Lot' : 'Sign In to Publish'}
          </button>
        </div>
      </form>
    </section>
  );
}
