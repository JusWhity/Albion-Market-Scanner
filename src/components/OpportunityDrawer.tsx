import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Scale,
  X,
} from 'lucide-react';
import { QUALITY_META } from '../data/albionCatalog';
import { MarketOpportunity } from '../types/albion';
import {
  formatRelativeAge,
  formatShoppingListText,
  formatSilver,
  getMountCapacityWarning,
} from '../utils/profitEngine';
import { ItemIcon } from './ItemIcon';

interface OpportunityDrawerProps {
  opportunity: MarketOpportunity | null;
  onClose: () => void;
}

const BATCH_PRESETS = [1, 10, 25, 50, 100];

export function OpportunityDrawer({ opportunity, onClose }: OpportunityDrawerProps) {
  const [batchQty, setBatchQty] = useState(10);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setBatchQty(10);
    setCopied(false);
  }, [opportunity?.id]);

  useEffect(() => {
    if (!opportunity) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [opportunity, onClose]);

  if (!opportunity) return null;

  const qualityMeta = QUALITY_META[opportunity.quality];
  const safeQty = Math.max(1, batchQty);
  const totalInvestment = opportunity.buyCost * safeQty;
  const totalNetProfit = opportunity.netProfit * safeQty;
  const totalWeightKg = Number((opportunity.weightKg * safeQty).toFixed(1));
  const mountInfo = getMountCapacityWarning(totalWeightKg);

  const handleCopyShoppingList = async () => {
    const text = formatShoppingListText(opportunity, safeQty);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy method
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-item-title"
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg h-full bg-[#161b22] border-l border-[#262c36] flex flex-col overflow-hidden">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-[#262c36] flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <ItemIcon
              itemId={opportunity.itemId}
              itemName={opportunity.itemName}
              quality={opportunity.quality}
              tier={opportunity.tier}
              size="lg"
            />
            <div className="min-w-0">
              <h2
                id="drawer-item-title"
                className="text-base font-semibold text-slate-100 truncate"
              >
                {opportunity.itemName}
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                <span className="font-mono font-semibold text-slate-200">
                  T{opportunity.tier}.{opportunity.enchantment}
                </span>
                <span aria-hidden="true">·</span>
                <span className={qualityMeta.colorClass}>{qualityMeta.label}</span>
                <span aria-hidden="true">·</span>
                <span>{opportunity.strategyLabel}</span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                {opportunity.fromCity} → {opportunity.toCity} · Updated{' '}
                {formatRelativeAge(opportunity.priceAgeMinutes)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profit breakdown"
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#1f2631] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Risk / Bonus Callout */}
          {(opportunity.isRedZoneRisk || opportunity.hasCityBonus) && (
            <div className="space-y-2">
              {opportunity.isRedZoneRisk && (
                <div className="px-3.5 py-2.5 rounded-md border border-amber-500/30 bg-amber-500/10 flex items-start gap-2.5 text-xs text-amber-200">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Red Zone Transport Warning: Moving cargo between {opportunity.fromCity} and{' '}
                    {opportunity.toCity} crosses full-loot PvP zones.
                  </span>
                </div>
              )}
              {opportunity.hasCityBonus && opportunity.cityBonusNote && (
                <div className="px-3.5 py-2.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-200">
                  City Production Bonus Active: {opportunity.cityBonusNote}
                </div>
              )}
            </div>
          )}

          {/* Step-by-Step Math Breakdown */}
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-slate-300 mb-3">
              Per-Unit Profit Breakdown
            </h3>
            <div className="rounded-md border border-[#262c36] bg-[#0f1117] divide-y divide-[#222832]">
              {opportunity.steps.map((step, index) => {
                const isProfit = step.type === 'profit';
                const isSaving = step.type === 'saving';
                const isRevenue = step.type === 'revenue';
                const amountClass = isProfit
                  ? 'text-emerald-400 font-semibold'
                  : isSaving
                    ? 'text-emerald-300'
                    : isRevenue
                      ? 'text-slate-100'
                      : 'text-slate-300';

                return (
                  <div
                    key={index}
                    className={`px-3.5 py-2.5 flex items-center justify-between gap-4 text-xs ${
                      isProfit ? 'bg-emerald-500/10' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <span className={isProfit ? 'font-semibold text-slate-100' : 'text-slate-300'}>
                        {step.label}
                      </span>
                      {step.unitPrice !== undefined && step.quantity !== undefined && step.quantity > 1 && (
                        <span className="block text-[11px] font-mono tabular-nums text-slate-500">
                          {step.quantity} × {formatSilver(step.unitPrice)} silver
                        </span>
                      )}
                      {step.note && (
                        <span className="block text-[11px] text-emerald-400">{step.note}</span>
                      )}
                    </div>
                    <span className={`font-mono tabular-nums whitespace-nowrap ${amountClass}`}>
                      {step.totalSilver >= 0 ? '+' : ''}
                      {formatSilver(step.totalSilver)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Batch Calculator */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-xs font-semibold tracking-wide text-slate-300">
                Batch Calculator
              </h3>
              <div className="flex items-center gap-1">
                {BATCH_PRESETS.map((qty) => (
                  <button
                    key={qty}
                    type="button"
                    onClick={() => setBatchQty(qty)}
                    className={`px-2 py-1 text-[11px] font-mono tabular-nums rounded border transition-colors cursor-pointer ${
                      safeQty === qty
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#0f1117] border-[#262c36] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    x{qty}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-[#262c36] bg-[#0f1117] p-4 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="batch-qty-input" className="text-xs text-slate-300">
                  Craft / Trade Quantity
                </label>
                <input
                  id="batch-qty-input"
                  type="number"
                  min={1}
                  max={10000}
                  value={batchQty}
                  onChange={(e) => setBatchQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-24 h-8 px-2.5 text-right text-xs font-mono tabular-nums rounded bg-[#161b22] border border-[#262c36] text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#222832]">
                <div>
                  <span className="block text-[11px] text-slate-400">Total Silver Needed</span>
                  <span className="mt-0.5 block text-sm font-mono font-semibold tabular-nums text-slate-100">
                    {formatSilver(totalInvestment)}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-slate-400">Total Expected Profit</span>
                  <span className="mt-0.5 block text-sm font-mono font-semibold tabular-nums text-emerald-400">
                    +{formatSilver(totalNetProfit)}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#222832] flex items-start gap-2.5">
                <Scale className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs">
                  <span className="font-mono tabular-nums text-slate-200 font-medium">
                    {totalWeightKg.toLocaleString('en-US')} kg total cargo
                  </span>
                  <p
                    className={`mt-0.5 text-[11px] ${
                      mountInfo.level === 'heavy'
                        ? 'text-rose-400'
                        : mountInfo.level === 'ox'
                          ? 'text-amber-300'
                          : 'text-slate-400'
                    }`}
                  >
                    {mountInfo.label}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Shopping List Preview */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h3 className="text-xs font-semibold tracking-wide text-slate-300">
                Shopping List (x{safeQty})
              </h3>
              <button
                type="button"
                onClick={handleCopyShoppingList}
                className="px-3 py-1.5 rounded-md text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Shopping List</span>
                  </>
                )}
              </button>
            </div>

            <div className="rounded-md border border-[#262c36] bg-[#0f1117] divide-y divide-[#222832]">
              {opportunity.shoppingList.map((mat, idx) => (
                <div
                  key={idx}
                  className="px-3.5 py-2 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-semibold text-slate-200 mr-1.5">
                      {(mat.quantity * safeQty).toLocaleString('en-US')}x
                    </span>
                    <span className="text-slate-200">{mat.name}</span>
                    <span className="block text-[11px] text-slate-500">
                      Buy in {mat.city}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-slate-300 shrink-0">
                    {formatSilver(mat.unitPrice * mat.quantity * safeQty)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
