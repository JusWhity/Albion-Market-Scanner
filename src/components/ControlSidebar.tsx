import { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  ALL_CITIES,
  ENCHANTMENTS,
  QUALITY_META,
  ROYAL_AND_CAERLEON_CITIES,
  TIERS,
} from '../data/albionCatalog';
import {
  AlbionCity,
  EnchantmentLevel,
  ItemCategory,
  ItemQuality,
  RouteMode,
  ScannerFilters,
  StrategyMode,
  TaxMode,
  TierNumber,
} from '../types/albion';

interface ControlSidebarProps {
  filters: ScannerFilters;
  onChange: (patch: Partial<ScannerFilters>) => void;
  onReset: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const STRATEGIES: Array<{ id: StrategyMode; label: string }> = [
  { id: 'all', label: 'All-In-One' },
  { id: 'flip', label: 'Flipping' },
  { id: 'black_market', label: 'Black Market' },
  { id: 'craft', label: 'Crafting' },
  { id: 'enchant', label: 'Enchanting' },
  { id: 'refine', label: 'Refining' },
];

const RRR_PRESETS: Array<{ value: number; label: string; hint: string }> = [
  { value: 15.2, label: '15.2%', hint: 'No Bonus' },
  { value: 24.8, label: '24.8%', hint: 'Royal City' },
  { value: 36.7, label: '36.7%', hint: 'Hideout' },
  { value: 47.9, label: '47.9%', hint: 'Focus + Bonus' },
];

const CATEGORIES: Array<ItemCategory | 'all'> = [
  'all',
  'Weapons',
  'Armor',
  'Accessories',
  'Refined Resources',
];

const AGE_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 30, label: 'Max 30m old' },
  { value: 60, label: 'Max 1 hour' },
  { value: 120, label: 'Max 2 hours' },
  { value: 360, label: 'Max 6 hours' },
  { value: 0, label: 'Any age' },
];

export function ControlSidebar({
  filters,
  onChange,
  onReset,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: ControlSidebarProps) {
  const [advancedOpen, setAdvancedOpen] = useState(true);

  const showRrrSection =
    filters.strategy === 'all' ||
    filters.strategy === 'craft' ||
    filters.strategy === 'refine';

  const showBuyMethodToggle =
    filters.strategy === 'all' ||
    filters.strategy === 'flip' ||
    filters.strategy === 'black_market';

  const showSellMethodToggle = filters.strategy !== 'black_market';

  if (isCollapsed) {
    return (
      <aside className="hidden lg:flex lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] flex-col items-center py-4 w-12 shrink-0 border-r border-[#262c36] bg-[#161b22]">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="Expand scanner controls"
          className="p-2 rounded-md text-slate-300 hover:text-white hover:bg-[#1f2631] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </aside>
    );
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#161b22]">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#262c36]">
        <h2 className="text-xs font-semibold tracking-wide text-slate-300">
          Scanner Controls
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset all filters"
            title="Reset all filters"
            className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-[#1f2631] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse scanner controls"
            className="hidden lg:inline-flex p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-[#1f2631] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close scanner controls"
            className="lg:hidden p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-[#1f2631] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {/* Strategy Mode */}
        <div>
          <span className="block text-xs font-medium text-slate-300 mb-2">
            Strategy Engine
          </span>
          <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Strategy engine">
            {STRATEGIES.map((s) => {
              const active = filters.strategy === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange({ strategy: s.id })}
                  className={`px-2.5 py-2 rounded-md text-xs font-medium text-left transition-colors whitespace-nowrap cursor-pointer border ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-[#0f1117] border-[#262c36] text-slate-400 hover:text-slate-200 hover:border-slate-600'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Route Mode */}
        <div className="pt-4 border-t border-[#262c36]">
          <span className="block text-xs font-medium text-slate-300 mb-2">
            Route Scope
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-[#0f1117] border border-[#262c36]">
            {(
              [
                { id: 'all_routes', label: 'All Routes' },
                { id: 'same_city', label: 'Same City' },
                { id: 'specific', label: 'Specific' },
              ] as Array<{ id: RouteMode; label: string }>
            ).map((mode) => {
              const active = filters.routeMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onChange({ routeMode: mode.id })}
                  className={`px-2 py-1.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#1f2631] text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          {filters.routeMode === 'specific' && (
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="from-city-select" className="block text-[11px] text-slate-400 mb-1">
                  From City
                </label>
                <select
                  id="from-city-select"
                  value={filters.fromCity}
                  onChange={(e) => onChange({ fromCity: e.target.value as AlbionCity })}
                  className="w-full h-8 px-2 text-xs rounded-md bg-[#0f1117] border border-[#262c36] text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  {ROYAL_AND_CAERLEON_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="to-city-select" className="block text-[11px] text-slate-400 mb-1">
                  To City
                </label>
                <select
                  id="to-city-select"
                  value={
                    filters.strategy === 'black_market' ? 'Black Market' : filters.toCity
                  }
                  disabled={filters.strategy === 'black_market'}
                  onChange={(e) => onChange({ toCity: e.target.value as AlbionCity })}
                  className="w-full h-8 px-2 text-xs rounded-md bg-[#0f1117] border border-[#262c36] text-slate-200 disabled:opacity-60 focus:outline-none focus:border-emerald-500"
                >
                  {ALL_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Buy / Sell Method */}
        {(showBuyMethodToggle || showSellMethodToggle) && (
          <div className="pt-4 border-t border-[#262c36] space-y-3">
            {showBuyMethodToggle && (
              <div>
                <span className="block text-xs font-medium text-slate-300 mb-1.5">
                  Buy Method
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[#0f1117] border border-[#262c36]">
                  <button
                    type="button"
                    onClick={() => onChange({ buyMethod: 'instant' })}
                    className={`px-2 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                      filters.buyMethod === 'instant'
                        ? 'bg-[#1f2631] text-slate-100'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Instant Buy
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ buyMethod: 'order' })}
                    className={`px-2 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                      filters.buyMethod === 'order'
                        ? 'bg-[#1f2631] text-slate-100'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Buy Order
                  </button>
                </div>
              </div>
            )}

            {showSellMethodToggle && (
              <div>
                <span className="block text-xs font-medium text-slate-300 mb-1.5">
                  Sell Method
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[#0f1117] border border-[#262c36]">
                  <button
                    type="button"
                    onClick={() => onChange({ sellMethod: 'order' })}
                    className={`px-2 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                      filters.sellMethod === 'order'
                        ? 'bg-[#1f2631] text-slate-100'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Sell Order
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ sellMethod: 'instant' })}
                    className={`px-2 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                      filters.sellMethod === 'instant'
                        ? 'bg-[#1f2631] text-slate-100'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Instant Sell
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Crafting / Refining RRR & Usage Fee */}
        {showRrrSection && (
          <div className="pt-4 border-t border-[#262c36] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="rrr-input" className="text-xs font-medium text-slate-300">
                Resource Return Rate (RRR)
              </label>
              <div className="flex items-center gap-1">
                <input
                  id="rrr-input"
                  type="number"
                  min={0}
                  max={85}
                  step={0.1}
                  value={filters.rrrPercent}
                  onChange={(e) =>
                    onChange({ rrrPercent: Math.max(0, Math.min(85, Number(e.target.value) || 0)) })
                  }
                  className="w-16 h-7 px-2 text-xs text-right font-mono tabular-nums rounded bg-[#0f1117] border border-[#262c36] text-slate-100 focus:outline-none focus:border-emerald-500"
                />
                <span className="text-xs text-slate-400 font-mono">%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {RRR_PRESETS.map((preset) => {
                const active = Math.abs(filters.rrrPercent - preset.value) < 0.05;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => onChange({ rrrPercent: preset.value })}
                    className={`px-2 py-1.5 rounded text-left border transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#0f1117] border-[#262c36] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="block text-xs font-mono font-semibold tabular-nums">
                      {preset.label}
                    </span>
                    <span className="block text-[10px] opacity-80 truncate">{preset.hint}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label htmlFor="usage-fee-input" className="text-xs font-medium text-slate-300">
                  Station Usage Fee
                </label>
                <span className="text-[11px] text-slate-400">Silver / 100 nut.</span>
              </div>
              <input
                id="usage-fee-input"
                type="number"
                min={0}
                max={9999}
                step={50}
                value={filters.usageFeePer100}
                onChange={(e) =>
                  onChange({ usageFeePer100: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full h-8 px-2.5 text-xs font-mono tabular-nums rounded-md bg-[#0f1117] border border-[#262c36] text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        )}

        {/* Collapsible Tax & Granular Filters */}
        <div className="pt-4 border-t border-[#262c36]">
          <button
            type="button"
            aria-expanded={advancedOpen}
            onClick={() => setAdvancedOpen((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            <span>Tax & Item Filters</span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform ${
                advancedOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {advancedOpen && (
            <div className="mt-3 space-y-3.5">
              {/* Tax Mode */}
              <div>
                <span className="block text-[11px] text-slate-400 mb-1.5">
                  Market Tax Mode
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-[#0f1117] border border-[#262c36]">
                  {(
                    [
                      { id: 'premium', label: 'Premium' },
                      { id: 'non_premium', label: 'Standard' },
                      { id: 'custom', label: 'Custom' },
                    ] as Array<{ id: TaxMode; label: string }>
                  ).map((mode) => {
                    const active = filters.taxMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => onChange({ taxMode: mode.id })}
                        className={`px-1.5 py-1.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#1f2631] text-slate-100'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1 text-[11px] text-slate-500 font-mono tabular-nums">
                  {filters.taxMode === 'premium'
                    ? '4.0% Sales Tax + 2.5% Setup Fee'
                    : filters.taxMode === 'non_premium'
                      ? '8.0% Sales Tax + 2.5% Setup Fee'
                      : `${filters.customSalesTaxPercent}% Tax + ${filters.customSetupFeePercent}% Setup`}
                </p>

                {filters.taxMode === 'custom' && (
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="custom-sales-tax" className="block text-[11px] text-slate-400 mb-1">
                        Sales Tax %
                      </label>
                      <input
                        id="custom-sales-tax"
                        type="number"
                        min={0}
                        max={25}
                        step={0.5}
                        value={filters.customSalesTaxPercent}
                        onChange={(e) =>
                          onChange({ customSalesTaxPercent: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-full h-8 px-2 text-xs font-mono tabular-nums rounded bg-[#0f1117] border border-[#262c36] text-slate-100 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="custom-setup-fee" className="block text-[11px] text-slate-400 mb-1">
                        Setup Fee %
                      </label>
                      <input
                        id="custom-setup-fee"
                        type="number"
                        min={0}
                        max={10}
                        step={0.5}
                        value={filters.customSetupFeePercent}
                        onChange={(e) =>
                          onChange({ customSetupFeePercent: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-full h-8 px-2 text-xs font-mono tabular-nums rounded bg-[#0f1117] border border-[#262c36] text-slate-100 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Tier & Enchantment */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="tier-select" className="block text-[11px] text-slate-400 mb-1">
                    Tier
                  </label>
                  <select
                    id="tier-select"
                    value={filters.tier}
                    onChange={(e) =>
                      onChange({
                        tier: e.target.value === 'all' ? 'all' : (Number(e.target.value) as TierNumber),
                      })
                    }
                    className="w-full h-8 px-2 text-xs rounded-md bg-[#0f1117] border border-[#262c36] text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="all">All Tiers (T4–T8)</option>
                    {TIERS.map((t) => (
                      <option key={t} value={t}>
                        Tier {t} (T{t})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="enchant-select" className="block text-[11px] text-slate-400 mb-1">
                    Enchantment
                  </label>
                  <select
                    id="enchant-select"
                    value={filters.enchantment}
                    onChange={(e) =>
                      onChange({
                        enchantment:
                          e.target.value === 'all'
                            ? 'all'
                            : (Number(e.target.value) as EnchantmentLevel),
                      })
                    }
                    className="w-full h-8 px-2 text-xs rounded-md bg-[#0f1117] border border-[#262c36] text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="all">All (.0–.3)</option>
                    {ENCHANTMENTS.map((ench) => (
                      <option key={ench} value={ench}>
                        .{ench} {ench === 0 ? '(Flat)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quality & Category */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="quality-select" className="block text-[11px] text-slate-400 mb-1">
                    Quality
                  </label>
                  <select
                    id="quality-select"
                    value={filters.quality}
                    onChange={(e) =>
                      onChange({
                        quality:
                          e.target.value === 'all'
                            ? 'all'
                            : (Number(e.target.value) as ItemQuality),
                      })
                    }
                    className="w-full h-8 px-2 text-xs rounded-md bg-[#0f1117] border border-[#262c36] text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="all">All Qualities</option>
                    {([1, 2, 3, 4, 5] as ItemQuality[]).map((q) => (
                      <option key={q} value={q}>
                        {q} - {QUALITY_META[q].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="category-select" className="block text-[11px] text-slate-400 mb-1">
                    Category
                  </label>
                  <select
                    id="category-select"
                    value={filters.category}
                    onChange={(e) =>
                      onChange({ category: e.target.value as ItemCategory | 'all' })
                    }
                    className="w-full h-8 px-2 text-xs rounded-md bg-[#0f1117] border border-[#262c36] text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === 'all' ? 'All Categories' : cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Max Price Age */}
              <div>
                <label htmlFor="max-age-select" className="block text-[11px] text-slate-400 mb-1">
                  Max Price Age
                </label>
                <select
                  id="max-age-select"
                  value={filters.maxPriceAgeMinutes}
                  onChange={(e) =>
                    onChange({ maxPriceAgeMinutes: Number(e.target.value) })
                  }
                  className="w-full h-8 px-2 text-xs rounded-md bg-[#0f1117] border border-[#262c36] text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  {AGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Min Profit & Min ROI */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="min-profit-input" className="block text-[11px] text-slate-400 mb-1">
                    Min Profit (Silver)
                  </label>
                  <input
                    id="min-profit-input"
                    type="number"
                    min={0}
                    step={1000}
                    value={filters.minProfit}
                    onChange={(e) =>
                      onChange({ minProfit: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full h-8 px-2 text-xs font-mono tabular-nums rounded-md bg-[#0f1117] border border-[#262c36] text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label htmlFor="min-roi-input" className="block text-[11px] text-slate-400 mb-1">
                    Min ROI (%)
                  </label>
                  <input
                    id="min-roi-input"
                    type="number"
                    min={0}
                    step={1}
                    value={filters.minRoi}
                    onChange={(e) =>
                      onChange({ minRoi: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full h-8 px-2 text-xs font-mono tabular-nums rounded-md bg-[#0f1117] border border-[#262c36] text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed / Sticky Collapsible Sidebar */}
      <aside
        aria-label="Market scanner filters"
        className="hidden lg:block lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] w-80 shrink-0 border-r border-[#262c36] bg-[#161b22]"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Market scanner filters"
            className="relative w-80 max-w-[88vw] h-full border-r border-[#262c36] bg-[#161b22] z-50"
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
