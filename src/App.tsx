import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ControlSidebar } from './components/ControlSidebar';
import { Header } from './components/Header';
import { OpportunityDrawer } from './components/OpportunityDrawer';
import { ResultsTable } from './components/ResultsTable';
import { SummaryBar } from './components/SummaryBar';
import { buildFetchItemIds } from './data/albionCatalog';
import { generateDemoMarketData } from './data/demoMarketData';
import { fetchAodpMarketPrices } from './services/aodpApi';
import {
  AodpPriceRecord,
  MarketOpportunity,
  ScannerFilters,
  ServerRegion,
} from './types/albion';
import { scanMarketOpportunities } from './utils/profitEngine';

const DEFAULT_FILTERS: ScannerFilters = {
  strategy: 'all',
  routeMode: 'all_routes',
  fromCity: 'Lymhurst',
  toCity: 'Black Market',
  buyMethod: 'instant',
  sellMethod: 'order',
  rrrPercent: 24.8,
  usageFeePer100: 400,
  taxMode: 'premium',
  customSalesTaxPercent: 4,
  customSetupFeePercent: 2.5,
  tier: 'all',
  enchantment: 'all',
  quality: 'all',
  category: 'all',
  maxPriceAgeMinutes: 120,
  minProfit: 1000,
  minRoi: 5,
  searchQuery: '',
  sortBy: 'profit',
};

const MAX_RENDERED_ROWS = 200;

export default function App() {
  const [server, setServer] = useState<ServerRegion>('west');
  const [useDemoData, setUseDemoData] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('demo') === '1';
    }
    return false;
  });
  const [filters, setFilters] = useState<ScannerFilters>(DEFAULT_FILTERS);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [records, setRecords] = useState<AodpPriceRecord[]>([]);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchProgress, setFetchProgress] = useState<{
    completed: number;
    total: number;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedOpportunity, setSelectedOpportunity] =
    useState<MarketOpportunity | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(MAX_RENDERED_ROWS);

  const abortRef = useRef<AbortController | null>(null);

  const loadMarketData = useCallback(
    async (targetServer: ServerRegion, demoMode: boolean, forceRefresh = false) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setErrorMessage(null);

      if (demoMode) {
        const now = Date.now();
        const demoRecords = generateDemoMarketData(targetServer, now);
        setRecords(demoRecords);
        setLastUpdatedAt(now);
        setFromCache(false);
        setIsLoading(false);
        setFetchProgress(null);
        return;
      }

      setIsLoading(true);
      setFetchProgress(null);

      try {
        const itemIds = buildFetchItemIds({
          tier: 'all',
          enchantment: 'all',
          includeCraftingMats: true,
          includeEnchantMats: true,
          includeRefiningMats: true,
        });

        const result = await fetchAodpMarketPrices({
          server: targetServer,
          itemIds,
          qualities: [1, 2, 3, 4, 5],
          forceRefresh,
          signal: controller.signal,
          onProgress: (completed, total) => {
            setFetchProgress({ completed, total });
          },
        });

        if (!controller.signal.aborted) {
          setRecords(result.records);
          setLastUpdatedAt(result.fetchedAt);
          setFromCache(result.fromCache);
          if (result.records.length === 0) {
            setErrorMessage(
              'AODP returned no market entries for this query. Try Demo Data or refresh in a moment.',
            );
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach Albion Online Data Project API.';
        setErrorMessage(
          `${message} You can switch to Demo Data to test all profit engines offline.`,
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setFetchProgress(null);
        }
      }
    },
    [],
  );

  useEffect(() => {
    void loadMarketData(server, useDemoData, false);
    return () => {
      abortRef.current?.abort();
    };
  }, [server, useDemoData, loadMarketData]);

  const handlePatchFilters = useCallback((patch: Partial<ScannerFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setVisibleLimit(MAX_RENDERED_ROWS);
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setVisibleLimit(MAX_RENDERED_ROWS);
  }, []);

  const handleRefresh = useCallback(() => {
    void loadMarketData(server, useDemoData, true);
  }, [server, useDemoData, loadMarketData]);

  const handleToggleDemoData = useCallback(() => {
    setUseDemoData((prev) => !prev);
  }, []);

  const handleSwitchToDemo = useCallback(() => {
    setUseDemoData(true);
  }, []);

  const scanResult = useMemo(() => {
    if (records.length === 0) {
      return { opportunities: [], totalRoutesEvaluated: 0 };
    }
    return scanMarketOpportunities(
      records,
      filters,
      lastUpdatedAt ?? Date.now(),
    );
  }, [records, filters, lastUpdatedAt]);

  const visibleOpportunities = useMemo(
    () => scanResult.opportunities.slice(0, visibleLimit),
    [scanResult.opportunities, visibleLimit],
  );

  const topOpportunity = scanResult.opportunities[0] ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-[#0f1117] text-slate-100">
      <Header
        server={server}
        onServerChange={setServer}
        useDemoData={useDemoData}
        onToggleDemoData={handleToggleDemoData}
        onRefresh={handleRefresh}
        isLoading={isLoading}
        fetchProgress={fetchProgress}
        onToggleMobileFilters={() => setMobileFiltersOpen(true)}
      />

      <div className="flex-1 flex min-h-0">
        <ControlSidebar
          filters={filters}
          onChange={handlePatchFilters}
          onReset={handleResetFilters}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileFiltersOpen}
          onCloseMobile={() => setMobileFiltersOpen(false)}
        />

        <main className="flex-1 min-w-0 p-4 lg:p-6 space-y-4">
          <SummaryBar
            server={server}
            useDemoData={useDemoData}
            fromCache={fromCache}
            lastUpdatedAt={lastUpdatedAt}
            totalRoutesEvaluated={scanResult.totalRoutesEvaluated}
            matchingCount={scanResult.opportunities.length}
            topOpportunity={topOpportunity}
            onSelectTopOpportunity={setSelectedOpportunity}
          />

          <ResultsTable
            opportunities={visibleOpportunities}
            totalCount={scanResult.opportunities.length}
            searchQuery={filters.searchQuery}
            onSearchChange={(searchQuery) => handlePatchFilters({ searchQuery })}
            sortBy={filters.sortBy}
            onSortChange={(sortBy) => handlePatchFilters({ sortBy })}
            isLoading={isLoading && records.length === 0}
            errorMessage={errorMessage}
            onSwitchToDemo={handleSwitchToDemo}
            onResetFilters={handleResetFilters}
            onSelectOpportunity={setSelectedOpportunity}
            selectedId={selectedOpportunity?.id ?? null}
          />

          {scanResult.opportunities.length > visibleLimit && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + MAX_RENDERED_ROWS)}
                className="px-4 py-2 text-xs font-medium rounded-md bg-[#161b22] hover:bg-[#1f2631] border border-[#262c36] text-slate-300 transition-colors cursor-pointer"
              >
                Load More Opportunities ({scanResult.opportunities.length - visibleLimit} remaining)
              </button>
            </div>
          )}
        </main>
      </div>

      <OpportunityDrawer
        opportunity={selectedOpportunity}
        onClose={() => setSelectedOpportunity(null)}
      />
    </div>
  );
}
