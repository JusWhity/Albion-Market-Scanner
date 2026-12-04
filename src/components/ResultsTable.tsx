import { AlertTriangle, ArrowRight, Search, Sparkles } from 'lucide-react';
import { QUALITY_META } from '../data/albionCatalog';
import { MarketOpportunity, SortOption } from '../types/albion';
import { formatRelativeAge, formatSilver } from '../utils/profitEngine';
import { ItemIcon } from './ItemIcon';

interface ResultsTableProps {
  opportunities: MarketOpportunity[];
  totalCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  isLoading: boolean;
  errorMessage: string | null;
  onSwitchToDemo: () => void;
  onResetFilters: () => void;
  onSelectOpportunity: (opp: MarketOpportunity) => void;
  selectedId: string | null;
}

const SORT_OPTIONS: Array<{ id: SortOption; label: string }> = [
  { id: 'profit', label: 'Highest Profit' },
  { id: 'roi', label: 'Highest ROI %' },
  { id: 'freshness', label: 'Freshest Data' },
];

function getAgeTone(minutes: number): { textClass: string; label: string } {
  const label = formatRelativeAge(minutes);
  if (minutes <= 30) {
    return { textClass: 'text-emerald-400', label };
  }
  if (minutes <= 120) {
    return { textClass: 'text-amber-400', label };
  }
  return { textClass: 'text-rose-400', label };
}

export function ResultsTable({
  opportunities,
  totalCount,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  isLoading,
  errorMessage,
  onSwitchToDemo,
  onResetFilters,
  onSelectOpportunity,
  selectedId,
}: ResultsTableProps) {
  return (
    <div className="rounded-lg border border-[#262c36] bg-[#161b22] overflow-hidden">
      {/* Toolbar */}
      <div className="p-3.5 border-b border-[#262c36] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="results-search" className="sr-only">
            Search items, cities, or strategies
          </label>
          <input
            id="results-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search item, city, tier (e.g. Bag, T6.2, Caerleon)..."
            className="w-full h-9 pl-9 pr-3 text-xs sm:text-sm rounded-md bg-[#0f1117] border border-[#262c36] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-3">
          <span className="text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
            Showing {opportunities.length}
            {totalCount > opportunities.length ? ` of ${totalCount.toLocaleString('en-US')}` : ''}
          </span>

          <div
            role="group"
            aria-label="Sort opportunities"
            className="flex items-center p-0.5 rounded-md bg-[#0f1117] border border-[#262c36] max-w-full"
          >
            {SORT_OPTIONS.map((opt) => {
              const active = sortBy === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSortChange(opt.id)}
                  className={`px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1f2631] text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Error / Fallback Notice */}
      {errorMessage && (
        <div
          role="alert"
          className="px-4 py-3 bg-amber-500/10 border-b border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
        >
          <div className="flex items-start gap-2 text-xs text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onSwitchToDemo}
            className="px-3 py-1.5 text-xs font-medium rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Load Demo Data
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="divide-y divide-[#262c36]" aria-busy="true" aria-label="Loading market prices">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="px-4 py-3.5 flex items-center gap-4 animate-pulse">
              <div className="w-10 h-10 rounded-md bg-[#212833] shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-44 rounded bg-[#212833]" />
                <div className="h-3 w-64 rounded bg-[#1b212b]" />
              </div>
              <div className="hidden md:block h-4 w-24 rounded bg-[#212833]" />
              <div className="h-4 w-20 rounded bg-[#212833]" />
            </div>
          ))}
        </div>
      ) : opportunities.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-sm font-medium text-slate-200">
            No profitable opportunities match your current filters.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try widening Max Price Age, lowering Min Profit / Min ROI, or switching to All-In-One mode.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onResetFilters}
              className="px-3.5 py-2 text-xs font-medium rounded-md bg-[#1f2631] hover:bg-[#2a3342] text-slate-100 border border-[#303744] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={onSwitchToDemo}
              className="px-3.5 py-2 text-xs font-medium rounded-md bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
            >
              Use Demo Data
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#262c36] bg-[#12161d] text-[11px] font-medium text-slate-400">
                  <th scope="col" className="py-2.5 pl-4 pr-3">
                    Item & Tier
                  </th>
                  <th scope="col" className="py-2.5 px-3">
                    Strategy & Route
                  </th>
                  <th scope="col" className="py-2.5 px-3 text-right">
                    Buy / Craft Cost
                  </th>
                  <th scope="col" className="py-2.5 px-3 text-right">
                    Net Revenue
                  </th>
                  <th scope="col" className="py-2.5 px-3 text-right">
                    Net Profit
                  </th>
                  <th scope="col" className="py-2.5 px-3 text-right">
                    ROI %
                  </th>
                  <th scope="col" className="py-2.5 pl-3 pr-4 text-right">
                    Price Age
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222832] text-sm">
                {opportunities.map((opp) => {
                  const qualityMeta = QUALITY_META[opp.quality];
                  const ageTone = getAgeTone(opp.priceAgeMinutes);
                  const isSelected = selectedId === opp.id;

                  return (
                    <tr
                      key={opp.id}
                      onClick={() => onSelectOpportunity(opp)}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectOpportunity(opp);
                        }
                      }}
                      aria-label={`Inspect ${opp.itemName} ${opp.strategyLabel} profit ${formatSilver(opp.netProfit)} silver`}
                      className={`transition-colors cursor-pointer focus:outline-none focus-visible:bg-[#1f2631] ${
                        isSelected
                          ? 'bg-emerald-500/10 hover:bg-emerald-500/15'
                          : 'hover:bg-[#1b212b]'
                      }`}
                    >
                      <td className="py-2.5 pl-4 pr-3">
                        <div className="flex items-center gap-3 min-w-[210px]">
                          <ItemIcon
                            itemId={opp.itemId}
                            itemName={opp.itemName}
                            quality={opp.quality}
                            tier={opp.tier}
                          />
                          <div className="min-w-0">
                            <div className="font-medium text-slate-100 truncate">
                              {opp.itemName}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-slate-400">
                              <span className="font-mono font-semibold text-slate-200">
                                T{opp.tier}.{opp.enchantment}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className={qualityMeta.colorClass}>
                                {qualityMeta.label}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="flex flex-col gap-0.5 min-w-[200px]">
                          <div className="flex items-center gap-1.5 text-xs text-slate-200 font-medium">
                            <span className="text-slate-300">{opp.strategyLabel}:</span>
                            <span>{opp.fromCity}</span>
                            <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" aria-hidden="true" />
                            <span
                              className={
                                opp.toCity === 'Black Market' ? 'text-amber-300' : 'text-slate-200'
                              }
                            >
                              {opp.toCity}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-400">
                            <span>
                              {opp.buyMethodLabel} / {opp.sellMethodLabel}
                            </span>
                            {opp.isRedZoneRisk && (
                              <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                                <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                                Red Zone
                              </span>
                            )}
                            {opp.hasCityBonus && (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                                <Sparkles className="w-3 h-3" aria-hidden="true" />
                                City Bonus
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs text-slate-300 whitespace-nowrap">
                        {formatSilver(opp.buyCost)}
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs text-slate-300 whitespace-nowrap">
                        {formatSilver(opp.netSellRevenue)}
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-sm font-semibold text-emerald-400 whitespace-nowrap">
                        +{formatSilver(opp.netProfit)}
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs font-medium text-emerald-300 whitespace-nowrap">
                        {opp.roiPercent.toFixed(1)}%
                      </td>

                      <td
                        className={`py-2.5 pl-3 pr-4 text-right font-mono tabular-nums text-xs whitespace-nowrap ${ageTone.textClass}`}
                      >
                        {ageTone.label}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Compact List View */}
          <div className="md:hidden divide-y divide-[#222832]">
            {opportunities.map((opp) => {
              const qualityMeta = QUALITY_META[opp.quality];
              const ageTone = getAgeTone(opp.priceAgeMinutes);
              return (
                <button
                  key={opp.id}
                  type="button"
                  onClick={() => onSelectOpportunity(opp)}
                  className="w-full text-left px-4 py-3 hover:bg-[#1b212b] transition-colors flex items-start gap-3 cursor-pointer"
                >
                  <ItemIcon
                    itemId={opp.itemId}
                    itemName={opp.itemName}
                    quality={opp.quality}
                    tier={opp.tier}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium text-slate-100 truncate">
                        {opp.itemName}
                      </span>
                      <span className="text-sm font-mono font-semibold tabular-nums text-emerald-400 shrink-0">
                        +{formatSilver(opp.netProfit)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span>
                        <strong className="font-mono text-slate-200">
                          T{opp.tier}.{opp.enchantment}
                        </strong>{' '}
                        · <span className={qualityMeta.colorClass}>{qualityMeta.label}</span>
                      </span>
                      <span className="font-mono tabular-nums text-emerald-300">
                        {opp.roiPercent.toFixed(1)}% ROI
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span className="truncate">
                        {opp.strategyLabel}: {opp.fromCity} → {opp.toCity}
                      </span>
                      <span className={`font-mono tabular-nums shrink-0 ${ageTone.textClass}`}>
                        {ageTone.label}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
