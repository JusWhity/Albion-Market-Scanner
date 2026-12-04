import { RefreshCw, SlidersHorizontal, TrendingUp } from 'lucide-react';
import { SERVERS } from '../data/albionCatalog';
import { ServerRegion } from '../types/albion';

interface HeaderProps {
  server: ServerRegion;
  onServerChange: (server: ServerRegion) => void;
  useDemoData: boolean;
  onToggleDemoData: () => void;
  onRefresh: () => void;
  isLoading: boolean;
  fetchProgress: { completed: number; total: number } | null;
  onToggleMobileFilters: () => void;
}

export function Header({
  server,
  onServerChange,
  useDemoData,
  onToggleDemoData,
  onRefresh,
  isLoading,
  fetchProgress,
  onToggleMobileFilters,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-[#262c36] bg-[#0f1117]/95 backdrop-blur-sm px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-4">
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileFilters}
          aria-label="Toggle scanner controls"
          className="lg:hidden p-2 rounded-md border border-[#262c36] bg-[#161b22] text-slate-300 hover:text-white hover:border-slate-500 transition-colors shrink-0"
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-md bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <h1 className="text-sm sm:text-base font-semibold tracking-tight text-slate-100 truncate">
            Albion Market Profit Scanner
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        <div
          role="group"
          aria-label="Game server region"
          className="hidden sm:flex items-center p-0.5 rounded-md bg-[#161b22] border border-[#262c36]"
        >
          {SERVERS.map((srv) => {
            const active = server === srv.id;
            const shortLabel =
              srv.id === 'west' ? 'Americas' : srv.id === 'europe' ? 'Europe' : 'Asia';
            return (
              <button
                key={srv.id}
                type="button"
                onClick={() => onServerChange(srv.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
        </div>

        <label className="sr-only" htmlFor="mobile-server-select">
          Server region
        </label>
        <select
          id="mobile-server-select"
          value={server}
          onChange={(e) => onServerChange(e.target.value as ServerRegion)}
          className="sm:hidden h-8 px-1.5 text-xs rounded-md bg-[#161b22] border border-[#262c36] text-slate-200 focus:outline-none focus:border-emerald-500"
        >
          {SERVERS.map((srv) => (
            <option key={srv.id} value={srv.id}>
              {srv.id === 'west' ? 'US' : srv.id === 'europe' ? 'EU' : 'Asia'}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onToggleDemoData}
          aria-pressed={useDemoData}
          className={`h-8 px-2 sm:px-2.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
            useDemoData
              ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
              : 'bg-[#161b22] border-[#262c36] text-slate-400 hover:text-slate-200 hover:border-slate-500'
          }`}
          title="Toggle offline demonstration dataset when AODP is rate-limited"
        >
          <span className="sm:hidden">{useDemoData ? 'Demo: On' : 'Demo'}</span>
          <span className="hidden sm:inline">{useDemoData ? 'Demo Data: On' : 'Demo Data'}</span>
        </button>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="h-8 px-2.5 sm:px-3 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>
            {isLoading && fetchProgress ? (
              `Scanning ${fetchProgress.completed}/${fetchProgress.total}`
            ) : (
              <>
                <span className="sm:hidden">Refresh</span>
                <span className="hidden sm:inline">Refresh Data</span>
              </>
            )}
          </span>
        </button>
      </div>
    </header>
  );
}
