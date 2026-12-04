import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAodpRequestUrl,
  chunkItemIds,
} from '../services/aodpApi';
import {
  buildFetchItemIds,
  ENCHANT_MATERIAL_COUNT,
  formatItemId,
} from '../data/albionCatalog';
import {
  calculateUsageFee,
  formatRelativeAge,
  formatShoppingListText,
  getAgeMinutes,
  getMountCapacityWarning,
  getTaxRates,
  scanMarketOpportunities,
} from './profitEngine';
import { AodpPriceRecord, ScannerFilters } from '../types/albion';

const NOW_MS = Date.UTC(2026, 11, 4, 12, 0, 0);
const FRESH_TS = new Date(NOW_MS - 10 * 60 * 1000).toISOString();
const STALE_TS = new Date(NOW_MS - 180 * 60 * 1000).toISOString();

function makeFilters(overrides: Partial<ScannerFilters> = {}): ScannerFilters {
  return {
    strategy: 'all',
    routeMode: 'all_routes',
    fromCity: 'Lymhurst',
    toCity: 'Martlock',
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
    minProfit: 0,
    minRoi: 0,
    searchQuery: '',
    sortBy: 'profit',
    ...overrides,
  };
}

test('AODP batching splits item IDs into chunks of max 50 and builds valid URLs', () => {
  const ids = buildFetchItemIds({
    tier: 'all',
    enchantment: 'all',
    includeCraftingMats: true,
    includeEnchantMats: true,
    includeRefiningMats: true,
  });
  const chunks = chunkItemIds(ids, 50);
  assert.ok(chunks.length >= 2);
  for (const chunk of chunks) {
    assert.ok(chunk.length <= 50 && chunk.length > 0);
  }
  const url = buildAodpRequestUrl('europe', ['T4_BAG', 'T6_2H_BOW@2'], ['Caerleon', 'Black Market'], [1, 2]);
  assert.equal(
    url,
    'https://europe.albion-online-data.com/api/v2/stats/prices/T4_BAG,T6_2H_BOW%402.json?locations=Caerleon%2CBlack%20Market&qualities=1,2',
  );
});

test('Tax rates calculate Premium, Non-Premium, and Custom correctly', () => {
  assert.deepEqual(getTaxRates('premium', 0, 0), { salesTaxRate: 0.04, setupFeeRate: 0.025 });
  assert.deepEqual(getTaxRates('non_premium', 0, 0), { salesTaxRate: 0.08, setupFeeRate: 0.025 });
  assert.deepEqual(getTaxRates('custom', 6.5, 1.5), { salesTaxRate: 0.065, setupFeeRate: 0.015 });
});

test('Flipping engine calculates instant buy -> sell order profit with Premium tax & setup fee', () => {
  const records: AodpPriceRecord[] = [
    {
      item_id: 'T4_BAG',
      city: 'Martlock',
      quality: 1,
      sell_price_min: 10000,
      sell_price_min_date: FRESH_TS,
      sell_price_max: 11000,
      sell_price_max_date: FRESH_TS,
      buy_price_min: 8000,
      buy_price_min_date: FRESH_TS,
      buy_price_max: 9000,
      buy_price_max_date: FRESH_TS,
    },
    {
      item_id: 'T4_BAG',
      city: 'Caerleon',
      quality: 1,
      sell_price_min: 14000,
      sell_price_min_date: FRESH_TS,
      sell_price_max: 15000,
      sell_price_max_date: FRESH_TS,
      buy_price_min: 12000,
      buy_price_min_date: FRESH_TS,
      buy_price_max: 13000,
      buy_price_max_date: FRESH_TS,
    },
  ];

  const result = scanMarketOpportunities(
    records,
    makeFilters({
      strategy: 'flip',
      routeMode: 'specific',
      fromCity: 'Martlock',
      toCity: 'Caerleon',
      buyMethod: 'instant',
      sellMethod: 'order',
    }),
    NOW_MS,
  );

  assert.equal(result.opportunities.length, 1);
  const opp = result.opportunities[0];
  // Sell 14000: setup 2.5% = 350, salesTax 4% = 560 -> netSell = 13090; buy = 10000 -> profit = 3090
  assert.equal(opp.grossSellPrice, 14000);
  assert.equal(opp.setupFee, 350);
  assert.equal(opp.salesTax, 560);
  assert.equal(opp.netSellRevenue, 13090);
  assert.equal(opp.netProfit, 3090);
  assert.equal(opp.isRedZoneRisk, true);
});

test('Black Market engine flags Red Zone transport from Royal City and skips setup fee on BM buy orders', () => {
  const records: AodpPriceRecord[] = [
    {
      item_id: 'T6_2H_BOW',
      city: 'Lymhurst',
      quality: 1,
      sell_price_min: 50000,
      sell_price_min_date: FRESH_TS,
      sell_price_max: 52000,
      sell_price_max_date: FRESH_TS,
      buy_price_min: 40000,
      buy_price_min_date: FRESH_TS,
      buy_price_max: 45000,
      buy_price_max_date: FRESH_TS,
    },
    {
      item_id: 'T6_2H_BOW',
      city: 'Black Market',
      quality: 1,
      sell_price_min: 0,
      sell_price_min_date: '0001-01-01T00:00:00',
      sell_price_max: 0,
      sell_price_max_date: '0001-01-01T00:00:00',
      buy_price_min: 60000,
      buy_price_min_date: FRESH_TS,
      buy_price_max: 70000,
      buy_price_max_date: FRESH_TS,
    },
  ];

  const result = scanMarketOpportunities(
    records,
    makeFilters({ strategy: 'black_market', routeMode: 'specific', fromCity: 'Lymhurst' }),
    NOW_MS,
  );

  assert.equal(result.opportunities.length, 1);
  const opp = result.opportunities[0];
  assert.equal(opp.toCity, 'Black Market');
  assert.equal(opp.setupFee, 0);
  assert.equal(opp.salesTax, 2800); // 4% of 70,000
  assert.equal(opp.netProfit, 70000 - 2800 - 50000);
  assert.equal(opp.isRedZoneRisk, true);
});

test('Crafting engine applies exact RRR formula and usage fee', () => {
  const records: AodpPriceRecord[] = [
    {
      item_id: 'T4_PLANKS',
      city: 'Lymhurst',
      quality: 1,
      sell_price_min: 1000,
      sell_price_min_date: FRESH_TS,
      sell_price_max: 1100,
      sell_price_max_date: FRESH_TS,
      buy_price_min: 800,
      buy_price_min_date: FRESH_TS,
      buy_price_max: 900,
      buy_price_max_date: FRESH_TS,
    },
    {
      item_id: 'T4_2H_BOW',
      city: 'Lymhurst',
      quality: 1,
      sell_price_min: 40000,
      sell_price_min_date: FRESH_TS,
      sell_price_max: 42000,
      sell_price_max_date: FRESH_TS,
      buy_price_min: 30000,
      buy_price_min_date: FRESH_TS,
      buy_price_max: 35000,
      buy_price_max_date: FRESH_TS,
    },
  ];

  const result = scanMarketOpportunities(
    records,
    makeFilters({
      strategy: 'craft',
      routeMode: 'specific',
      fromCity: 'Lymhurst',
      toCity: 'Lymhurst',
      rrrPercent: 24.8,
      usageFeePer100: 500,
      sellMethod: 'order',
      quality: 1,
    }),
    NOW_MS,
  );

  assert.equal(result.opportunities.length, 1);
  const opp = result.opportunities[0];
  // Raw mat cost: 32 * 1000 = 32000. Effective = round(32000 * (1 - 0.248)) = 24064.
  // Usage fee: T4 2H_BOW itemValueBase 128 * 0.1125 * (500/100) = 72
  const expectedUsageFee = calculateUsageFee(128, 4, 0, 500);
  assert.equal(expectedUsageFee, 72);
  assert.equal(opp.rrrSaved, 32000 - 24064);
  assert.equal(opp.buyCost, 24064 + 72);
  assert.equal(opp.hasCityBonus, true);
});

test('Enchanting engine uses exact slot material counts (2H=384, 1H=288, Armor=192, Accessory=96)', () => {
  assert.equal(ENCHANT_MATERIAL_COUNT['2h_weapon'], 384);
  assert.equal(ENCHANT_MATERIAL_COUNT['1h_weapon'], 288);
  assert.equal(ENCHANT_MATERIAL_COUNT['armor'], 192);
  assert.equal(ENCHANT_MATERIAL_COUNT['accessory'], 96);

  const records: AodpPriceRecord[] = [
    {
      item_id: 'T4_BAG',
      city: 'Martlock',
      quality: 1,
      sell_price_min: 5000,
      sell_price_min_date: FRESH_TS,
      sell_price_max: 5500,
      sell_price_max_date: FRESH_TS,
      buy_price_min: 4000,
      buy_price_min_date: FRESH_TS,
      buy_price_max: 4500,
      buy_price_max_date: FRESH_TS,
    },
    {
      item_id: 'T4_RUNE',
      city: 'Martlock',
      quality: 1,
      sell_price_min: 50,
      sell_price_min_date: FRESH_TS,
      sell_price_max: 60,
      sell_price_max_date: FRESH_TS,
      buy_price_min: 40,
      buy_price_min_date: FRESH_TS,
      buy_price_max: 45,
      buy_price_max_date: FRESH_TS,
    },
    {
      item_id: 'T4_BAG@1',
      city: 'Martlock',
      quality: 1,
      sell_price_min: 15000,
      sell_price_min_date: FRESH_TS,
      sell_price_max: 16000,
      sell_price_max_date: FRESH_TS,
      buy_price_min: 11000,
      buy_price_min_date: FRESH_TS,
      buy_price_max: 12000,
      buy_price_max_date: FRESH_TS,
    },
  ];

  const result = scanMarketOpportunities(
    records,
    makeFilters({
      strategy: 'enchant',
      routeMode: 'specific',
      fromCity: 'Martlock',
      toCity: 'Martlock',
      quality: 1,
      sellMethod: 'order',
    }),
    NOW_MS,
  );

  assert.equal(result.opportunities.length, 1);
  const opp = result.opportunities[0];
  // 1x T4_BAG (5000) + 96x T4_RUNE (96 * 50 = 4800) = 9800
  assert.equal(opp.buyCost, 9800);
  assert.equal(opp.itemId, 'T4_BAG@1');
});

test('Refining engine combines raw + lower-tier refined material with city bonus and filters stale prices', () => {
  const t5HideId = formatItemId(5, 'HIDE', 1);
  const t4LeatherId = formatItemId(4, 'LEATHER', 1);
  const t5LeatherId = formatItemId(5, 'LEATHER', 1);

  const records: AodpPriceRecord[] = [
    {
      item_id: t5HideId,
      city: 'Martlock',
      quality: 1,
      sell_price_min: 1000,
      sell_price_min_date: FRESH_TS,
      sell_price_max: 1100,
      sell_price_max_date: FRESH_TS,
      buy_price_min: 800,
      buy_price_min_date: FRESH_TS,
      buy_price_max: 900,
      buy_price_max_date: FRESH_TS,
    },
    {
      item_id: t4LeatherId,
      city: 'Martlock',
      quality: 1,
      sell_price_min: 1500,
      sell_price_min_date: FRESH_TS,
      sell_price_max: 1600,
      sell_price_max_date: FRESH_TS,
      buy_price_min: 1200,
      buy_price_min_date: FRESH_TS,
      buy_price_max: 1300,
      buy_price_max_date: FRESH_TS,
    },
    {
      item_id: t5LeatherId,
      city: 'Martlock',
      quality: 1,
      sell_price_min: 6000,
      sell_price_min_date: FRESH_TS,
      sell_price_max: 6500,
      sell_price_max_date: FRESH_TS,
      buy_price_min: 5000,
      buy_price_min_date: FRESH_TS,
      buy_price_max: 5200,
      buy_price_max_date: FRESH_TS,
    },
    {
      item_id: t5LeatherId,
      city: 'Caerleon',
      quality: 1,
      sell_price_min: 9000,
      sell_price_min_date: STALE_TS, // 180m old, should be excluded when maxPriceAgeMinutes=120
      sell_price_max: 9500,
      sell_price_max_date: STALE_TS,
      buy_price_min: 7000,
      buy_price_min_date: STALE_TS,
      buy_price_max: 7500,
      buy_price_max_date: STALE_TS,
    },
  ];

  const result = scanMarketOpportunities(
    records,
    makeFilters({
      strategy: 'refine',
      routeMode: 'all_routes',
      rrrPercent: 36.7,
      usageFeePer100: 400,
      maxPriceAgeMinutes: 120,
      sellMethod: 'order',
    }),
    NOW_MS,
  );

  // Only Martlock -> Martlock is fresh; Caerleon is 180m old (>120m)
  assert.equal(result.opportunities.length, 1);
  assert.equal(result.opportunities[0].toCity, 'Martlock');
  assert.equal(result.opportunities[0].hasCityBonus, true);
  // 3 * 1000 + 1 * 1500 = 4500 raw; effective = round(4500 * (1 - 0.367)) = 2849
  assert.equal(result.opportunities[0].rrrSaved, 4500 - 2849);
});

test('Timestamp parsing, relative age, shopping list, and mount capacity helpers work', () => {
  const noZ = '2026-12-04T11:45:00';
  assert.equal(getAgeMinutes(noZ, NOW_MS), 15);
  assert.equal(formatRelativeAge(15), '15m ago');
  assert.equal(formatRelativeAge(95), '1h 35m ago');
  assert.equal(getMountCapacityWarning(300).level, 'ok');
  assert.equal(getMountCapacityWarning(1200).level, 'ox');
  assert.equal(getMountCapacityWarning(2800).level, 'heavy');

  const sampleText = formatShoppingListText(
    {
      id: 'x',
      strategy: 'craft',
      strategyLabel: 'Craft',
      itemId: 'T4_BAG',
      baseItemId: 'BAG',
      itemName: "Adept's Bag",
      category: 'Accessories',
      tier: 4,
      enchantment: 0,
      quality: 1,
      fromCity: 'Martlock',
      toCity: 'Black Market',
      buyMethodLabel: 'Craft',
      sellMethodLabel: 'BM Buy Order',
      buyCost: 4000,
      grossSellPrice: 6000,
      setupFee: 0,
      salesTax: 240,
      usageFee: 30,
      rrrSaved: 1000,
      netSellRevenue: 5760,
      netProfit: 1760,
      roiPercent: 44,
      priceAgeMinutes: 5,
      buyTimestamp: FRESH_TS,
      sellTimestamp: FRESH_TS,
      isRedZoneRisk: true,
      hasCityBonus: true,
      weightKg: 3.5,
      steps: [],
      shoppingList: [
        { itemId: 'T4_LEATHER', name: 'T4 Leather', quantity: 8, unitPrice: 300, city: 'Martlock' },
      ],
    },
    10,
  );
  assert.match(sampleText, /80x T4 Leather/);
  assert.match(sampleText, /x10/);
});

test('Demo market dataset produces profitable plays across all 5 individual strategies', async () => {
  const { generateDemoMarketData } = await import('../data/demoMarketData');
  const demo = generateDemoMarketData('west', NOW_MS);
  for (const strategy of ['flip', 'black_market', 'craft', 'enchant', 'refine'] as const) {
    const res = scanMarketOpportunities(
      demo,
      makeFilters({
        strategy,
        rrrPercent: strategy === 'craft' || strategy === 'refine' ? 36.7 : 24.8,
        minProfit: 100,
        minRoi: 1,
      }),
      NOW_MS,
    );
    assert.ok(
      res.opportunities.length > 0,
      `Expected demo data to yield opportunities for strategy=${strategy}`,
    );
  }
});
