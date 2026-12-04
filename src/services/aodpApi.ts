import {
  ALL_CITIES,
  SERVERS,
} from '../data/albionCatalog';
import {
  AlbionCity,
  AodpPriceRecord,
  ItemQuality,
  ServerRegion,
} from '../types/albion';

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const BATCH_SIZE = 50;
const BATCH_DELAY_MS = 250;

interface CachedEntry {
  timestamp: number;
  records: AodpPriceRecord[];
}

const memoryCache = new Map<string, CachedEntry>();

export function chunkItemIds(itemIds: string[], maxBatchSize = BATCH_SIZE): string[][] {
  const chunks: string[][] = [];
  for (let i = 0; i < itemIds.length; i += maxBatchSize) {
    chunks.push(itemIds.slice(i, i + maxBatchSize));
  }
  return chunks;
}

export function buildAodpRequestUrl(
  server: ServerRegion,
  itemIdsChunk: string[],
  locations: AlbionCity[] = ALL_CITIES,
  qualities: ItemQuality[] = [1, 2, 3, 4, 5],
): string {
  const serverCfg = SERVERS.find((s) => s.id === server) ?? SERVERS[0];
  const encodedItems = itemIdsChunk.map((id) => encodeURIComponent(id)).join(',');
  const locationsParam = encodeURIComponent(locations.join(','));
  const qualitiesParam = qualities.join(',');
  return `${serverCfg.baseUrl}${encodedItems}.json?locations=${locationsParam}&qualities=${qualitiesParam}`;
}

function getCacheKey(
  server: ServerRegion,
  qualities: ItemQuality[],
  itemCount: number,
): string {
  return `aodp_cache_v1_${server}_q${qualities.join('')}_n${itemCount}`;
}

export function readCachedPrices(
  server: ServerRegion,
  qualities: ItemQuality[],
  itemCount: number,
): CachedEntry | null {
  const key = getCacheKey(server, qualities, itemCount);
  const now = Date.now();

  const mem = memoryCache.get(key);
  if (mem && now - mem.timestamp < CACHE_TTL_MS) {
    return mem;
  }

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as CachedEntry;
        if (parsed && Array.isArray(parsed.records) && now - parsed.timestamp < CACHE_TTL_MS) {
          memoryCache.set(key, parsed);
          return parsed;
        }
      }
    }
  } catch {
    // Ignore localStorage quota or parse errors
  }

  return null;
}

function writeCachedPrices(
  server: ServerRegion,
  qualities: ItemQuality[],
  itemCount: number,
  records: AodpPriceRecord[],
): number {
  const key = getCacheKey(server, qualities, itemCount);
  const entry: CachedEntry = {
    timestamp: Date.now(),
    records,
  };
  memoryCache.set(key, entry);

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      // Clear older AODP cache keys first to stay well within storage limits
      const toRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const existingKey = window.localStorage.key(i);
        if (existingKey && existingKey.startsWith('aodp_cache_v1_') && existingKey !== key) {
          toRemove.push(existingKey);
        }
      }
      toRemove.forEach((k) => window.localStorage.removeItem(k));
      window.localStorage.setItem(key, JSON.stringify(entry));
    }
  } catch {
    // Ignore storage quota errors
  }

  return entry.timestamp;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

export interface FetchMarketOptions {
  server: ServerRegion;
  itemIds: string[];
  locations?: AlbionCity[];
  qualities?: ItemQuality[];
  forceRefresh?: boolean;
  signal?: AbortSignal;
  onProgress?: (completedBatches: number, totalBatches: number) => void;
}

export interface FetchMarketResult {
  records: AodpPriceRecord[];
  fetchedAt: number;
  fromCache: boolean;
}

export async function fetchAodpMarketPrices(
  options: FetchMarketOptions,
): Promise<FetchMarketResult> {
  const {
    server,
    itemIds,
    locations = ALL_CITIES,
    qualities = [1, 2, 3, 4],
    forceRefresh = false,
    signal,
    onProgress,
  } = options;

  if (!forceRefresh) {
    const cached = readCachedPrices(server, qualities, itemIds.length);
    if (cached) {
      return {
        records: cached.records,
        fetchedAt: cached.timestamp,
        fromCache: true,
      };
    }
  }

  const chunks = chunkItemIds(itemIds, BATCH_SIZE);
  const allRecords: AodpPriceRecord[] = [];
  onProgress?.(0, chunks.length);

  for (let i = 0; i < chunks.length; i++) {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    const url = buildAodpRequestUrl(server, chunks[i], locations, qualities);
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal,
    });

    if (response.status === 429) {
      throw new Error('AODP API rate limit reached (HTTP 429). Switch to Demo Data or wait a moment before refreshing.');
    }

    if (!response.ok) {
      throw new Error(`AODP API returned HTTP ${response.status} for ${server} server.`);
    }

    const batchData = (await response.json()) as AodpPriceRecord[];
    if (Array.isArray(batchData)) {
      allRecords.push(...batchData);
    }

    onProgress?.(i + 1, chunks.length);

    if (i < chunks.length - 1) {
      await sleep(BATCH_DELAY_MS, signal);
    }
  }

  const fetchedAt = writeCachedPrices(server, qualities, itemIds.length, allRecords);

  return {
    records: allRecords,
    fetchedAt,
    fromCache: false,
  };
}
