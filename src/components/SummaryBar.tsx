import { ArrowRight } from 'lucide-react';
import { SERVERS } from '../data/albionCatalog';
import { MarketOpportunity, ServerRegion } from '../types/albion';
import { formatRelativeAge, formatSilver } from '../utils/profitEngine';

interface SummaryBarProps {
  server: ServerRegion;
  useDemoData: boolean;
  fromCache: boolean;
  lastUpdatedAt: number | null;
  totalRoutesEvaluated: number;
  matchingCount: number;
  topOpportunity: MarketOpportunity | null;
  onSelectTopOpportunity: (opp: MarketOpportunity) => void;
}

export function SummaryBar({
  server,
  useDemoData,
  fromCache,
  lastUpdatedAt,
  totalRoutesEvaluated,
  matchingCount,
  topOpportunity,
  onSelectTopOpportunity,
}: SummaryBarProps) {
  const serverLabel = SERVERS.find((s) => s.id === server)?.label ?? server;
  const ageMinutes = lastUpdatedAt
    ? Math.max(0, Math.round((Date.now() - lastUpdatedAt) / 60000))
    : 0;

  return (
    <section
      aria-label="Market scan summary"
      className="grid grid-cols-1 md:grid-cols-4 gap-3"
    >
      <div className="rounded-lg border border-[#262c36] bg-[#161b22] px-4 py-3">
        <p className="text-xs text-slate-400">Active Server & Feed</p>
        <p className="mt-1 text-sm font-semibold text-slate-100 truncate">
          {serverLabel}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          {useDemoData
            ? 'Offline Demo Dataset'
            : fromCache
              ? 'AODP Live (5m Cache)'
              : 'AODP Live API'}
        </p>
      </div>

      <div className="rounded-lg border border-[#262c36] bg-[#161b22] px-4 py-3">
        <p className="text-xs text-slate-400">Scanned Routes & Matches</p>
        <p className="mt-1 text-sm font-semibold font-mono tabular-nums text-slate-100">
          {matchingCount.toLocaleString('en-US')}{' '}
          <span className="text-xs font-sans font-normal text-slate-400">
            profitable plays
          </span>
        </p>
        <p className="mt-0.5 text-xs font-mono tabular-nums text-slate-400">
          {totalRoutesEvaluated.toLocaleString('en-US')} routes evaluated
        </p>
      </div>

      <div className="rounded-lg border border-[#262c36] bg-[#161b22] px-4 py-3">
        <p className="text-xs text-slate-400">Data Freshness</p>
        <p className="mt-1 text-sm font-semibold font-mono tabular-nums text-slate-100">
          {lastUpdatedAt ? formatRelativeAge(ageMinutes) : 'Pending scan'}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          {lastUpdatedAt
            ? new Date(lastUpdatedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })
            : 'Click Refresh Data'}
        </p>
      </div>

      {topOpportunity ? (
        <button
          type="button"
          onClick={() => onSelectTopOpportunity(topOpportunity)}
          className="text-left rounded-lg border border-emerald-500/30 bg-[#161b22] hover:bg-[#1b222c] px-4 py-3 transition-colors group cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-emerald-400 font-medium">Top Profit Play</span>
            <ArrowRight
              className="w-3.5 h-3.5 text-emerald-400 group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1 text-sm font-semibold text-slate-100 truncate">
            {topOpportunity.itemName} (T{topOpportunity.tier}.{topOpportunity.enchantment})
          </p>
          <p className="mt-0.5 text-xs font-mono tabular-nums text-emerald-400">
            +{formatSilver(topOpportunity.netProfit)} silver ·{' '}
            {topOpportunity.roiPercent.toFixed(1)}% ROI
          </p>
        </button>
      ) : (
        <div className="rounded-lg border border-[#262c36] bg-[#161b22] px-4 py-3">
          <p className="text-xs text-slate-400">Top Profit Play</p>
          <p className="mt-1 text-sm font-medium text-slate-400">No matches</p>
          <p className="mt-0.5 text-xs text-slate-500">Adjust filters to widen scan</p>
        </div>
      )}
    </section>
  );
}
