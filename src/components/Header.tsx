import type { User } from 'firebase/auth';
import type { AppView, UserProfile } from '../types/auction';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  user: User | null;
  profile: UserProfile | null;
  watchlistCount: number;
  onSignIn: () => void;
  onOpenAccount: () => void;
}

export function Header({
  activeView,
  onNavigate,
  user,
  profile,
  watchlistCount,
  onSignIn,
  onOpenAccount,
}: HeaderProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'catalog', label: 'Live Auctions' },
    {
      id: 'watchlist',
      label: watchlistCount > 0 ? `Watchlist (${watchlistCount})` : 'Watchlist',
    },
    { id: 'bids', label: 'My Bids' },
    { id: 'consign', label: 'Consign' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-[#E2DFD7]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="font-serif text-2xl sm:text-[26px] font-semibold tracking-tight text-[#141413] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6A3E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F7F4]"
        >
          Alden &amp; Vale
        </button>

        {/* Zone 2: 4 clean single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5953]"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6A3E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F7F4] ${
                  isActive
                    ? 'text-[#141413] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#141413]'
                    : 'hover:text-[#141413]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onOpenAccount}
              className="px-4 py-2 text-xs sm:text-sm font-medium border border-[#141413] text-[#141413] bg-transparent hover:bg-[#141413] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6A3E] focus-visible:ring-offset-2"
            >
              {profile?.paddleNumber ? `Paddle ${profile.paddleNumber}` : 'Account'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium bg-[#141413] text-white hover:bg-[#2B2A28] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6A3E] focus-visible:ring-offset-2"
            >
              Register to Bid
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden flex items-center justify-between px-5 border-t border-[#E2DFD7] overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#141413] border-b-[1.5px] border-[#141413]'
                  : 'text-[#5C5953]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
