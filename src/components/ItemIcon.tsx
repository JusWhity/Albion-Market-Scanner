import { useState } from 'react';
import { Package } from 'lucide-react';
import { getAlbionRenderIconUrl } from '../data/albionCatalog';
import { ItemQuality, TierNumber } from '../types/albion';

interface ItemIconProps {
  itemId: string;
  itemName: string;
  quality: ItemQuality;
  tier: TierNumber;
  size?: 'sm' | 'md' | 'lg';
}

const TIER_RING: Record<TierNumber, string> = {
  4: 'border-sky-500/40 bg-sky-950/30',
  5: 'border-rose-500/40 bg-rose-950/30',
  6: 'border-amber-500/40 bg-amber-950/30',
  7: 'border-yellow-400/50 bg-yellow-950/30',
  8: 'border-slate-200/40 bg-slate-800/60',
};

export function ItemIcon({ itemId, itemName, quality, tier, size = 'md' }: ItemIconProps) {
  const [failed, setFailed] = useState(false);

  const sizeClass =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';

  return (
    <div
      className={`${sizeClass} shrink-0 rounded-md border ${TIER_RING[tier]} flex items-center justify-center overflow-hidden relative`}
    >
      {!failed ? (
        <img
          src={getAlbionRenderIconUrl(itemId, quality)}
          alt={itemName}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain p-0.5"
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-slate-400">
          <Package className="w-4 h-4" aria-hidden="true" />
          <span className="text-[9px] font-mono font-semibold leading-none mt-0.5">
            T{tier}
          </span>
        </div>
      )}
    </div>
  );
}
