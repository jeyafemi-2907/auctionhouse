import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { Check, LogOut, X } from 'lucide-react';
import { updateCollectorDisplayName } from '../services/auctionService';
import type { UserProfile } from '../types/auction';

interface CollectorAccountModalProps {
  user: User;
  profile: UserProfile | null;
  onClose: () => void;
  onSignOut: () => void;
  onProfileUpdated: (name: string) => void;
}

export function CollectorAccountModal({
  user,
  profile,
  onClose,
  onSignOut,
  onProfileUpdated,
}: CollectorAccountModalProps) {
  const [name, setName] = useState(profile?.displayName || user.displayName || 'Collector');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaved(false);
    setError(null);
    if (!name.trim()) {
      setError('Display name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      await updateCollectorDisplayName(user.uid, name, profile?.photoURL || user.photoURL || '');
      onProfileUpdated(name.trim());
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update collector name.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-[#E2DFD7] shadow-xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-mono text-[#8C6A3E] mb-1">Registered Collector</p>
            <h2 id="account-modal-title" className="font-serif text-2xl font-semibold text-[#141413]">
              Paddle {profile?.paddleNumber || 'Pending'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="w-9 h-9 flex items-center justify-center border border-[#E2DFD7] text-[#141413] hover:bg-[#141413] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 pb-6 border-b border-[#E2DFD7]">
          <div>
            <label className="block text-xs font-medium text-[#5C5953] mb-1">Email (Private)</label>
            <p className="text-sm text-[#141413]">{user.email}</p>
          </div>

          <div>
            <label htmlFor="collector-name" className="block text-xs font-medium text-[#141413] mb-1.5">
              Public Bidder Display Name
            </label>
            <input
              id="collector-name"
              type="text"
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DFD7] focus:outline-none focus:border-[#141413]"
            />
          </div>

          {error && <p className="text-xs text-red-700">{error}</p>}
          {saved && (
            <p className="text-xs text-[#274F2B] flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              Bidder name updated.
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 bg-[#141413] text-white text-sm font-medium hover:bg-[#2B2A28] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <div className="pt-5 flex items-center justify-between">
          <span className="text-xs text-[#5C5953]">Session</span>
          <button
            type="button"
            onClick={onSignOut}
            className="text-xs font-medium text-[#141413] hover:text-red-700 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
