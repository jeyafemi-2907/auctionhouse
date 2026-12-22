import { useState } from 'react';
import { Armchair, Camera, Car, Gem, Palette, Watch } from 'lucide-react';
import type { LotCategory } from '../types/auction';

interface LotImageProps {
  src: string;
  alt: string;
  category: LotCategory;
  lotNumber: string;
  className?: string;
}

const CATEGORY_ICONS: Record<LotCategory, typeof Watch> = {
  Timepieces: Watch,
  'Fine Art': Palette,
  Automobiles: Car,
  Design: Armchair,
  Jewelry: Gem,
  Cameras: Camera,
};

export function LotImage({ src, alt, category, lotNumber, className = '' }: LotImageProps) {
  const [failed, setFailed] = useState(false);
  const Icon = CATEGORY_ICONS[category] || Gem;

  if (!src || failed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#ECEAE4] via-[#E4E0D8] to-[#D8D3C8] flex flex-col items-center justify-center text-[#5C5953] p-6 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Icon className="w-8 h-8 stroke-[1.25] text-[#8C6A3E] mb-3" />
        <span className="font-mono text-xs tabular-nums text-[#5C5953]">{lotNumber}</span>
        <span className="font-serif text-lg text-[#141413] mt-1 text-center">{category}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
