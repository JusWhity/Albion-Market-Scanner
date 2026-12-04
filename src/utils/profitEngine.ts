import {
  ALL_CITIES,
  CATALOG_BY_BASE,
  ENCHANT_MATERIAL_COUNT,
  ITEM_CATALOG,
  ROYAL_AND_CAERLEON_CITIES,
  formatItemId,
  getDisplayItemName,
  parseItemId,
} from '../data/albionCatalog';
import {
  AlbionCity,
  AlbionItemDef,
  AodpPriceRecord,
  BreakdownStep,
  EnchantmentLevel,
  ItemQuality,
  MarketOpportunity,
  ScannerFilters,
  TaxMode,
  TierNumber,
} from '../types/albion';

export interface TaxRates {
  salesTaxRate: number;
  setupFeeRate: number;
}

export function getTaxRates(
  taxMode: TaxMode,
  customSalesTaxPercent: number,
  customSetupFeePercent: number,
): TaxRates {
  if (taxMode === 'premium') {
    return { salesTaxRate: 0.04, setupFeeRate: 0.025 };
  }
  if (taxMode === 'non_premium') {
    return { salesTaxRate: 0.08, setupFeeRate: 0.025 };
  }
  return {
    salesTaxRate: Math.max(0, customSalesTaxPercent) / 100,
    setupFeeRate: Math.max(0, customSetupFeePercent) / 100,
  };
}

/**
 * Parses AODP timestamp strings (which often omit the trailing 'Z' while being UTC).
 */
export function parseAodpTimestamp(dateStr: string | undefined): number | null {
  if (!dateStr || dateStr.startsWith('0001-01-01')) return null;
  const hasTimezone = /Z|[+-]\d{2}:\d{2}$/.test(dateStr);
  const normalized = hasTimezone ? dateStr : `${dateStr}Z`;
  const parsed = Date.parse(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getAgeMinutes(dateStr: string | undefined, nowMs = Date.now()): number {
  const parsed = parseAodpTimestamp(dateStr);
  if (parsed === null) return Number.POSITIVE_INFINITY;
  return Math.max(0, Math.round((nowMs - parsed) / 60000));
}

export function getRefiningRawQuantity(tier: TierNumber): number {
  switch (tier) {
    case 4:
      return 2;
    case 5:
      return 3;
    case 6:
      return 4;
    case 7:
    case 8:
      return 5;
  }
}

export function calculateUsageFee(
  itemValueBase: number,
  tier: TierNumber,
  enchantment: EnchantmentLevel,
  usageFeePer100: number,
): number {
  if (usageFeePer100 <= 0) return 0;
  const itemValue = itemValueBase * Math.pow(2, tier - 4) * Math.pow(2, enchantment);
  const nutrition = itemValue * 0.1125;
  return Math.round(nutrition * (usageFeePer100 / 100));
}

export type PriceIndex = Map<string, Map<AlbionCity, Map<ItemQuality, AodpPriceRecord>>>;

export function buildPriceIndex(records: AodpPriceRecord[]): PriceIndex {
  const index: PriceIndex = new Map();
  for (const rec of records) {
    const city = rec.city as AlbionCity;
    const quality = (rec.quality || 1) as ItemQuality;

    let cityMap = index.get(rec.item_id);
    if (!cityMap) {
      cityMap = new Map();
      index.set(rec.item_id, cityMap);
    }
    let qualityMap = cityMap.get(city);
    if (!qualityMap) {
      qualityMap = new Map();
      cityMap.set(city, qualityMap);
    }
    qualityMap.set(quality, rec);
  }
  return index;
}

function getPriceRecord(
  index: PriceIndex,
  itemId: string,
  city: AlbionCity,
  quality: ItemQuality,
): AodpPriceRecord | undefined {
  return index.get(itemId)?.get(city)?.get(quality);
}

function getTargetCitiesForRoute(filters: ScannerFilters, includeBlackMarket: boolean): {
  fromCities: AlbionCity[];
  toCities: AlbionCity[];
} {
  if (filters.routeMode === 'specific') {
    const fromList: AlbionCity[] =
      filters.fromCity === 'Black Market' ? ['Caerleon'] : [filters.fromCity];
    const toList: AlbionCity[] =
      !includeBlackMarket && filters.toCity === 'Black Market'
        ? ['Caerleon']
        : [filters.toCity];
    return { fromCities: fromList, toCities: toList };
  }
  if (filters.routeMode === 'same_city') {
    return {
      fromCities: ROYAL_AND_CAERLEON_CITIES,
      toCities: ROYAL_AND_CAERLEON_CITIES,
    };
  }
  return {
    fromCities: ROYAL_AND_CAERLEON_CITIES,
    toCities: includeBlackMarket ? ALL_CITIES : ROYAL_AND_CAERLEON_CITIES,
  };
}

function matchesItemFilter(
  item: AlbionItemDef,
  tier: TierNumber,
  enchantment: EnchantmentLevel,
  quality: ItemQuality,
  filters: ScannerFilters,
): boolean {
  if (filters.tier !== 'all' && tier !== filters.tier) return false;
  if (filters.enchantment !== 'all' && enchantment !== filters.enchantment) return false;
  if (filters.quality !== 'all' && quality !== filters.quality) return false;
  if (filters.category !== 'all' && item.category !== filters.category) return false;
  return true;
}

function isRedZoneTransport(fromCity: AlbionCity, toCity: AlbionCity): boolean {
  if (fromCity === toCity) return false;
  if (fromCity === 'Caerleon' && toCity === 'Black Market') return false;
  if (toCity === 'Black Market' && fromCity !== 'Caerleon') return true;
  if (fromCity === 'Caerleon' || toCity === 'Caerleon') return true;
  if (fromCity === 'Brecilien' || toCity === 'Brecilien') return true;
  return false;
}

export interface ScanResult {
  opportunities: MarketOpportunity[];
  totalRoutesEvaluated: number;
}

export function scanMarketOpportunities(
  records: AodpPriceRecord[],
  filters: ScannerFilters,
  nowMs = Date.now(),
): ScanResult {
  const index = buildPriceIndex(records);
  const { salesTaxRate, setupFeeRate } = getTaxRates(
    filters.taxMode,
    filters.customSalesTaxPercent,
    filters.customSetupFeePercent,
  );
  const rrr = Math.min(0.9, Math.max(0, filters.rrrPercent / 100));

  const opportunities: MarketOpportunity[] = [];
  let totalRoutesEvaluated = 0;

  const runFlip = filters.strategy === 'all' || filters.strategy === 'flip';
  const runBlackMarket = filters.strategy === 'all' || filters.strategy === 'black_market';
  const runCraft = filters.strategy === 'all' || filters.strategy === 'craft';
  const runEnchant = filters.strategy === 'all' || filters.strategy === 'enchant';
  const runRefine = filters.strategy === 'all' || filters.strategy === 'refine';

  const qualitiesToScan: ItemQuality[] =
    filters.quality === 'all' ? [1, 2, 3, 4, 5] : [filters.quality];
  const tiersToScan: TierNumber[] =
    filters.tier === 'all' ? [4, 5, 6, 7, 8] : [filters.tier];
  const enchantsToScan: EnchantmentLevel[] =
    filters.enchantment === 'all' ? [0, 1, 2, 3] : [filters.enchantment];

  // 1. FLIPPING ENGINE
  if (runFlip) {
    const { fromCities, toCities } = getTargetCitiesForRoute(filters, false);

    for (const item of ITEM_CATALOG) {
      if (item.isRawResource || item.isEnchantMaterial) continue;
      for (const tier of tiersToScan) {
        for (const enchant of enchantsToScan) {
          if (!item.supportsEnchantment && enchant > 0) continue;
          const itemId = formatItemId(tier, item.idBase, enchant);
          const itemQualities = item.category === 'Refined Resources' ? ([1] as ItemQuality[]) : qualitiesToScan;

          for (const quality of itemQualities) {
            if (!matchesItemFilter(item, tier, enchant, quality, filters)) continue;

            for (const fromCity of fromCities) {
              const buyRec = getPriceRecord(index, itemId, fromCity, quality);
              if (!buyRec) continue;

              const rawBuyPrice =
                filters.buyMethod === 'instant' ? buyRec.sell_price_min : buyRec.buy_price_max;
              const buyDate =
                filters.buyMethod === 'instant'
                  ? buyRec.sell_price_min_date
                  : buyRec.buy_price_max_date;

              if (!rawBuyPrice || rawBuyPrice <= 0) continue;
              const buyAge = getAgeMinutes(buyDate, nowMs);

              for (const toCity of toCities) {
                if (filters.routeMode === 'same_city' && fromCity !== toCity) continue;
                totalRoutesEvaluated++;

                const sellRec = getPriceRecord(index, itemId, toCity, quality);
                if (!sellRec) continue;

                const grossSellPrice =
                  filters.sellMethod === 'instant'
                    ? sellRec.buy_price_max
                    : sellRec.sell_price_min;
                const sellDate =
                  filters.sellMethod === 'instant'
                    ? sellRec.buy_price_max_date
                    : sellRec.sell_price_min_date;

                if (!grossSellPrice || grossSellPrice <= 0) continue;
                const sellAge = getAgeMinutes(sellDate, nowMs);
                const priceAgeMinutes = Math.max(buyAge, sellAge);
                if (!Number.isFinite(priceAgeMinutes)) continue;

                const buySetupFee =
                  filters.buyMethod === 'order' ? Math.round(rawBuyPrice * setupFeeRate) : 0;
                const sellSetupFee =
                  filters.sellMethod === 'order' ? Math.round(grossSellPrice * setupFeeRate) : 0;
                const salesTax = Math.round(grossSellPrice * salesTaxRate);
                const totalSetupFee = buySetupFee + sellSetupFee;
                const netSellRevenue = grossSellPrice - sellSetupFee - salesTax;
                const totalBuyCost = rawBuyPrice + buySetupFee;
                const netProfit = netSellRevenue - rawBuyPrice;
                const roiPercent = totalBuyCost > 0 ? (netProfit / totalBuyCost) * 100 : 0;

                if (netProfit <= 0) continue;

                const itemName = getDisplayItemName(item, tier, enchant);
                const buyMethodLabel =
                  filters.buyMethod === 'instant' ? 'Instant Buy' : 'Buy Order';
                const sellMethodLabel =
                  filters.sellMethod === 'instant' ? 'Instant Sell' : 'Sell Order';

                const steps: BreakdownStep[] = [
                  {
                    label: `${buyMethodLabel} in ${fromCity}`,
                    itemId,
                    itemName,
                    quantity: 1,
                    unitPrice: rawBuyPrice,
                    totalSilver: -rawBuyPrice,
                    city: fromCity,
                    type: 'cost',
                  },
                ];
                if (buySetupFee > 0) {
                  steps.push({
                    label: `Buy Order Setup Fee (${(setupFeeRate * 100).toFixed(1)}%)`,
                    totalSilver: -buySetupFee,
                    type: 'fee',
                  });
                }
                steps.push({
                  label: `${sellMethodLabel} in ${toCity}`,
                  itemId,
                  itemName,
                  quantity: 1,
                  unitPrice: grossSellPrice,
                  totalSilver: grossSellPrice,
                  city: toCity,
                  type: 'revenue',
                });
                if (sellSetupFee > 0) {
                  steps.push({
                    label: `Sell Order Setup Fee (${(setupFeeRate * 100).toFixed(1)}%)`,
                    totalSilver: -sellSetupFee,
                    type: 'fee',
                  });
                }
                steps.push({
                  label: `Market Sales Tax (${(salesTaxRate * 100).toFixed(1)}%)`,
                  totalSilver: -salesTax,
                  type: 'fee',
                });
                steps.push({
                  label: 'Net Profit',
                  totalSilver: netProfit,
                  type: 'profit',
                });

                opportunities.push({
                  id: `flip-${itemId}-q${quality}-${fromCity}-${toCity}`,
                  strategy: 'flip',
                  strategyLabel: fromCity === toCity ? 'Same-City Flip' : 'Flip',
                  itemId,
                  baseItemId: item.idBase,
                  itemName,
                  category: item.category,
                  tier,
                  enchantment: enchant,
                  quality,
                  fromCity,
                  toCity,
                  buyMethodLabel,
                  sellMethodLabel,
                  buyCost: totalBuyCost,
                  grossSellPrice,
                  setupFee: totalSetupFee,
                  salesTax,
                  usageFee: 0,
                  rrrSaved: 0,
                  netSellRevenue,
                  netProfit,
                  roiPercent,
                  priceAgeMinutes,
                  buyTimestamp: buyDate,
                  sellTimestamp: sellDate,
                  isRedZoneRisk: isRedZoneTransport(fromCity, toCity),
                  hasCityBonus: false,
                  weightKg: item.weightKg,
                  steps,
                  shoppingList: [
                    {
                      itemId,
                      name: itemName,
                      quantity: 1,
                      unitPrice: rawBuyPrice,
                      city: fromCity,
                    },
                  ],
                });
              }
            }
          }
        }
      }
    }
  }

  // 2. BLACK MARKET TRANSPORT ENGINE
  if (runBlackMarket) {
    const fromCities =
      filters.routeMode === 'specific' && filters.fromCity !== 'Black Market'
        ? [filters.fromCity]
        : ROYAL_AND_CAERLEON_CITIES;

    for (const item of ITEM_CATALOG) {
      if (item.category === 'Refined Resources' || item.isRawResource || item.isEnchantMaterial) {
        continue;
      }
      for (const tier of tiersToScan) {
        for (const enchant of enchantsToScan) {
          const itemId = formatItemId(tier, item.idBase, enchant);

          for (const quality of qualitiesToScan) {
            if (!matchesItemFilter(item, tier, enchant, quality, filters)) continue;

            const bmRec = getPriceRecord(index, itemId, 'Black Market', quality);
            if (!bmRec || !bmRec.buy_price_max || bmRec.buy_price_max <= 0) continue;

            const bmSellAge = getAgeMinutes(bmRec.buy_price_max_date, nowMs);
            if (!Number.isFinite(bmSellAge)) continue;

            for (const fromCity of fromCities) {
              totalRoutesEvaluated++;
              const buyRec = getPriceRecord(index, itemId, fromCity, quality);
              if (!buyRec) continue;

              const rawBuyPrice =
                filters.buyMethod === 'instant' ? buyRec.sell_price_min : buyRec.buy_price_max;
              const buyDate =
                filters.buyMethod === 'instant'
                  ? buyRec.sell_price_min_date
                  : buyRec.buy_price_max_date;

              if (!rawBuyPrice || rawBuyPrice <= 0) continue;
              const buyAge = getAgeMinutes(buyDate, nowMs);
              const priceAgeMinutes = Math.max(buyAge, bmSellAge);
              if (!Number.isFinite(priceAgeMinutes)) continue;

              const buySetupFee =
                filters.buyMethod === 'order' ? Math.round(rawBuyPrice * setupFeeRate) : 0;
              const grossSellPrice = bmRec.buy_price_max;
              const salesTax = Math.round(grossSellPrice * salesTaxRate);
              const netSellRevenue = grossSellPrice - salesTax;
              const totalBuyCost = rawBuyPrice + buySetupFee;
              const netProfit = netSellRevenue - rawBuyPrice;
              const roiPercent = totalBuyCost > 0 ? (netProfit / totalBuyCost) * 100 : 0;

              if (netProfit <= 0) continue;

              const itemName = getDisplayItemName(item, tier, enchant);
              const buyMethodLabel =
                filters.buyMethod === 'instant' ? 'Instant Buy' : 'Buy Order';
              const isRedZone = fromCity !== 'Caerleon';

              const steps: BreakdownStep[] = [
                {
                  label: `${buyMethodLabel} in ${fromCity}`,
                  itemId,
                  itemName,
                  quantity: 1,
                  unitPrice: rawBuyPrice,
                  totalSilver: -rawBuyPrice,
                  city: fromCity,
                  type: 'cost',
                },
              ];
              if (buySetupFee > 0) {
                steps.push({
                  label: `Buy Order Setup Fee (${(setupFeeRate * 100).toFixed(1)}%)`,
                  totalSilver: -buySetupFee,
                  type: 'fee',
                });
              }
              steps.push(
                {
                  label: 'Sell to Black Market Buy Order',
                  itemId,
                  itemName,
                  quantity: 1,
                  unitPrice: grossSellPrice,
                  totalSilver: grossSellPrice,
                  city: 'Black Market',
                  type: 'revenue',
                },
                {
                  label: `Black Market Sales Tax (${(salesTaxRate * 100).toFixed(1)}%)`,
                  totalSilver: -salesTax,
                  type: 'fee',
                },
                {
                  label: 'Net Profit',
                  totalSilver: netProfit,
                  type: 'profit',
                },
              );

              opportunities.push({
                id: `bm-${itemId}-q${quality}-${fromCity}`,
                strategy: 'black_market',
                strategyLabel: 'Black Market',
                itemId,
                baseItemId: item.idBase,
                itemName,
                category: item.category,
                tier,
                enchantment: enchant,
                quality,
                fromCity,
                toCity: 'Black Market',
                buyMethodLabel,
                sellMethodLabel: 'BM Buy Order',
                buyCost: totalBuyCost,
                grossSellPrice,
                setupFee: buySetupFee,
                salesTax,
                usageFee: 0,
                rrrSaved: 0,
                netSellRevenue,
                netProfit,
                roiPercent,
                priceAgeMinutes,
                buyTimestamp: buyDate,
                sellTimestamp: bmRec.buy_price_max_date,
                isRedZoneRisk: isRedZone,
                hasCityBonus: false,
                weightKg: item.weightKg,
                steps,
                shoppingList: [
                  {
                    itemId,
                    name: itemName,
                    quantity: 1,
                    unitPrice: rawBuyPrice,
                    city: fromCity,
                  },
                ],
              });
            }
          }
        }
      }
    }
  }

  // 3. CRAFTING ENGINE
  if (runCraft) {
    const { fromCities, toCities } = getTargetCitiesForRoute(filters, true);

    for (const item of ITEM_CATALOG) {
      if (!item.craftMaterials || item.craftMaterials.length === 0) continue;

      for (const tier of tiersToScan) {
        for (const enchant of enchantsToScan) {
          if (!item.supportsEnchantment && enchant > 0) continue;
          const itemId = formatItemId(tier, item.idBase, enchant);

          // Crafted items usually sell most reliably at Normal/Good quality,
          // so match Normal (1) or Good (2) unless user selected specific quality
          const craftQualities: ItemQuality[] =
            filters.quality === 'all' ? [1, 2] : [filters.quality];

          for (const quality of craftQualities) {
            if (!matchesItemFilter(item, tier, enchant, quality, filters)) continue;

            for (const fromCity of fromCities) {
              // Compute raw material cost in fromCity
              let rawMaterialCost = 0;
              let maxMatAge = 0;
              let oldestMatDate = '';
              let matsValid = true;
              const matSteps: BreakdownStep[] = [];
              const shoppingList: MarketOpportunity['shoppingList'] = [];

              for (const mat of item.craftMaterials) {
                const matEnchant = mat.matchesEnchantment ? enchant : 0;
                const matItemId = formatItemId(tier, mat.baseItemId, matEnchant);
                const matRec = getPriceRecord(index, matItemId, fromCity, 1);

                if (!matRec || !matRec.sell_price_min || matRec.sell_price_min <= 0) {
                  matsValid = false;
                  break;
                }
                const matAge = getAgeMinutes(matRec.sell_price_min_date, nowMs);
                if (!Number.isFinite(matAge)) {
                  matsValid = false;
                  break;
                }
                if (matAge >= maxMatAge) {
                  maxMatAge = matAge;
                  oldestMatDate = matRec.sell_price_min_date;
                }

                const lineTotal = matRec.sell_price_min * mat.quantity;
                rawMaterialCost += lineTotal;
                const matDef = CATALOG_BY_BASE.get(mat.baseItemId);
                const matName = matDef
                  ? getDisplayItemName(matDef, tier, matEnchant)
                  : matItemId;

                matSteps.push({
                  label: `${mat.quantity}x ${matName} (${fromCity})`,
                  itemId: matItemId,
                  itemName: matName,
                  quantity: mat.quantity,
                  unitPrice: matRec.sell_price_min,
                  totalSilver: -lineTotal,
                  city: fromCity,
                  type: 'cost',
                });
                shoppingList.push({
                  itemId: matItemId,
                  name: matName,
                  quantity: mat.quantity,
                  unitPrice: matRec.sell_price_min,
                  city: fromCity,
                });
              }

              if (!matsValid || rawMaterialCost <= 0) continue;

              // Exact Albion RRR formula: Effective Material Cost = Raw Material Cost * (1 - RRR)
              const effectiveMaterialCost = Math.round(rawMaterialCost * (1 - rrr));
              const rrrSaved = rawMaterialCost - effectiveMaterialCost;
              const usageFee = calculateUsageFee(
                item.itemValueBase,
                tier,
                enchant,
                filters.usageFeePer100,
              );
              const totalCraftCost = effectiveMaterialCost + usageFee;
              const hasCityBonus = item.craftingBonusCity === fromCity;

              for (const toCity of toCities) {
                if (filters.routeMode === 'same_city' && fromCity !== toCity) continue;
                totalRoutesEvaluated++;

                const sellRec = getPriceRecord(index, itemId, toCity, quality);
                if (!sellRec) continue;

                const isBlackMarket = toCity === 'Black Market';
                const sellInstant = isBlackMarket || filters.sellMethod === 'instant';
                const grossSellPrice = sellInstant
                  ? sellRec.buy_price_max
                  : sellRec.sell_price_min;
                const sellDate = sellInstant
                  ? sellRec.buy_price_max_date
                  : sellRec.sell_price_min_date;

                if (!grossSellPrice || grossSellPrice <= 0) continue;
                const sellAge = getAgeMinutes(sellDate, nowMs);
                const priceAgeMinutes = Math.max(maxMatAge, sellAge);
                if (!Number.isFinite(priceAgeMinutes)) continue;

                const sellSetupFee = sellInstant ? 0 : Math.round(grossSellPrice * setupFeeRate);
                const salesTax = Math.round(grossSellPrice * salesTaxRate);
                const netSellRevenue = grossSellPrice - sellSetupFee - salesTax;
                const netProfit = netSellRevenue - totalCraftCost;
                const roiPercent = totalCraftCost > 0 ? (netProfit / totalCraftCost) * 100 : 0;

                if (netProfit <= 0) continue;

                const itemName = getDisplayItemName(item, tier, enchant);
                const sellMethodLabel = isBlackMarket
                  ? 'BM Buy Order'
                  : sellInstant
                    ? 'Instant Sell'
                    : 'Sell Order';

                const steps: BreakdownStep[] = [...matSteps];
                if (rrrSaved > 0) {
                  steps.push({
                    label: `Resource Return (${filters.rrrPercent.toFixed(1)}% RRR)`,
                    totalSilver: rrrSaved,
                    type: 'saving',
                    note: hasCityBonus ? `${fromCity} has crafting bonus for ${item.subCategory}` : undefined,
                  });
                }
                if (usageFee > 0) {
                  steps.push({
                    label: `Crafting Station Fee (${filters.usageFeePer100} / 100 nut.)`,
                    totalSilver: -usageFee,
                    type: 'fee',
                  });
                }
                steps.push({
                  label: `${sellMethodLabel} in ${toCity}`,
                  itemId,
                  itemName,
                  quantity: 1,
                  unitPrice: grossSellPrice,
                  totalSilver: grossSellPrice,
                  city: toCity,
                  type: 'revenue',
                });
                if (sellSetupFee > 0) {
                  steps.push({
                    label: `Sell Order Setup Fee (${(setupFeeRate * 100).toFixed(1)}%)`,
                    totalSilver: -sellSetupFee,
                    type: 'fee',
                  });
                }
                steps.push({
                  label: `Market Sales Tax (${(salesTaxRate * 100).toFixed(1)}%)`,
                  totalSilver: -salesTax,
                  type: 'fee',
                });
                steps.push({
                  label: 'Net Profit',
                  totalSilver: netProfit,
                  type: 'profit',
                });

                opportunities.push({
                  id: `craft-${itemId}-q${quality}-${fromCity}-${toCity}`,
                  strategy: 'craft',
                  strategyLabel: 'Craft',
                  itemId,
                  baseItemId: item.idBase,
                  itemName,
                  category: item.category,
                  tier,
                  enchantment: enchant,
                  quality,
                  fromCity,
                  toCity,
                  buyMethodLabel: `Craft (${filters.rrrPercent.toFixed(1)}% RRR)`,
                  sellMethodLabel,
                  buyCost: totalCraftCost,
                  grossSellPrice,
                  setupFee: sellSetupFee,
                  salesTax,
                  usageFee,
                  rrrSaved,
                  netSellRevenue,
                  netProfit,
                  roiPercent,
                  priceAgeMinutes,
                  buyTimestamp: oldestMatDate,
                  sellTimestamp: sellDate,
                  isRedZoneRisk: isRedZoneTransport(fromCity, toCity),
                  hasCityBonus,
                  cityBonusNote: hasCityBonus ? `${fromCity} Craft Bonus` : undefined,
                  weightKg: item.weightKg,
                  steps,
                  shoppingList,
                });
              }
            }
          }
        }
      }
    }
  }

  // 4. ENCHANTING ENGINE (.0->.1 Rune, .1->.2 Soul, .2->.3 Relic)
  if (runEnchant) {
    const { fromCities, toCities } = getTargetCitiesForRoute(filters, true);
    const targetEnchants = enchantsToScan.filter((e): e is 1 | 2 | 3 => e >= 1 && e <= 3);

    for (const item of ITEM_CATALOG) {
      if (!item.supportsEnchantment || item.enchantSlotType === 'none') continue;
      const matQty = ENCHANT_MATERIAL_COUNT[item.enchantSlotType];

      for (const tier of tiersToScan) {
        for (const targetEnchant of targetEnchants) {
          const sourceEnchant = (targetEnchant - 1) as EnchantmentLevel;
          const sourceItemId = formatItemId(tier, item.idBase, sourceEnchant);
          const targetItemId = formatItemId(tier, item.idBase, targetEnchant);
          const enchantMatBase =
            targetEnchant === 1 ? 'RUNE' : targetEnchant === 2 ? 'SOUL' : 'RELIC';
          const enchantMatId = `T${tier}_${enchantMatBase}`;
          const enchantMatName = `T${tier} ${
            enchantMatBase === 'RUNE' ? 'Rune' : enchantMatBase === 'SOUL' ? 'Soul' : 'Relic'
          }`;

          for (const quality of qualitiesToScan) {
            if (!matchesItemFilter(item, tier, targetEnchant, quality, filters)) continue;

            for (const fromCity of fromCities) {
              const baseRec = getPriceRecord(index, sourceItemId, fromCity, quality);
              const matRec = getPriceRecord(index, enchantMatId, fromCity, 1);

              if (
                !baseRec ||
                !baseRec.sell_price_min ||
                baseRec.sell_price_min <= 0 ||
                !matRec ||
                !matRec.sell_price_min ||
                matRec.sell_price_min <= 0
              ) {
                continue;
              }

              const baseAge = getAgeMinutes(baseRec.sell_price_min_date, nowMs);
              const matAge = getAgeMinutes(matRec.sell_price_min_date, nowMs);
              const buyAge = Math.max(baseAge, matAge);
              if (!Number.isFinite(buyAge)) continue;

              const matTotalCost = matRec.sell_price_min * matQty;
              const totalBuyCost = baseRec.sell_price_min + matTotalCost;
              const sourceName = `${getDisplayItemName(item, tier, sourceEnchant)} .${sourceEnchant}`;
              const targetName = getDisplayItemName(item, tier, targetEnchant);

              for (const toCity of toCities) {
                if (filters.routeMode === 'same_city' && fromCity !== toCity) continue;
                totalRoutesEvaluated++;

                const sellRec = getPriceRecord(index, targetItemId, toCity, quality);
                if (!sellRec) continue;

                const isBlackMarket = toCity === 'Black Market';
                const sellInstant = isBlackMarket || filters.sellMethod === 'instant';
                const grossSellPrice = sellInstant
                  ? sellRec.buy_price_max
                  : sellRec.sell_price_min;
                const sellDate = sellInstant
                  ? sellRec.buy_price_max_date
                  : sellRec.sell_price_min_date;

                if (!grossSellPrice || grossSellPrice <= 0) continue;
                const sellAge = getAgeMinutes(sellDate, nowMs);
                const priceAgeMinutes = Math.max(buyAge, sellAge);
                if (!Number.isFinite(priceAgeMinutes)) continue;

                const sellSetupFee = sellInstant ? 0 : Math.round(grossSellPrice * setupFeeRate);
                const salesTax = Math.round(grossSellPrice * salesTaxRate);
                const netSellRevenue = grossSellPrice - sellSetupFee - salesTax;
                const netProfit = netSellRevenue - totalBuyCost;
                const roiPercent = totalBuyCost > 0 ? (netProfit / totalBuyCost) * 100 : 0;

                if (netProfit <= 0) continue;

                const sellMethodLabel = isBlackMarket
                  ? 'BM Buy Order'
                  : sellInstant
                    ? 'Instant Sell'
                    : 'Sell Order';

                const steps: BreakdownStep[] = [
                  {
                    label: `1x ${sourceName} (${fromCity})`,
                    itemId: sourceItemId,
                    itemName: sourceName,
                    quantity: 1,
                    unitPrice: baseRec.sell_price_min,
                    totalSilver: -baseRec.sell_price_min,
                    city: fromCity,
                    type: 'cost',
                  },
                  {
                    label: `${matQty}x ${enchantMatName} (${fromCity})`,
                    itemId: enchantMatId,
                    itemName: enchantMatName,
                    quantity: matQty,
                    unitPrice: matRec.sell_price_min,
                    totalSilver: -matTotalCost,
                    city: fromCity,
                    type: 'cost',
                  },
                  {
                    label: `${sellMethodLabel} in ${toCity}`,
                    itemId: targetItemId,
                    itemName: targetName,
                    quantity: 1,
                    unitPrice: grossSellPrice,
                    totalSilver: grossSellPrice,
                    city: toCity,
                    type: 'revenue',
                  },
                ];
                if (sellSetupFee > 0) {
                  steps.push({
                    label: `Sell Order Setup Fee (${(setupFeeRate * 100).toFixed(1)}%)`,
                    totalSilver: -sellSetupFee,
                    type: 'fee',
                  });
                }
                steps.push(
                  {
                    label: `Market Sales Tax (${(salesTaxRate * 100).toFixed(1)}%)`,
                    totalSilver: -salesTax,
                    type: 'fee',
                  },
                  {
                    label: 'Net Profit',
                    totalSilver: netProfit,
                    type: 'profit',
                  },
                );

                opportunities.push({
                  id: `enchant-${targetItemId}-q${quality}-${fromCity}-${toCity}`,
                  strategy: 'enchant',
                  strategyLabel: `Enchant .${sourceEnchant} → .${targetEnchant}`,
                  itemId: targetItemId,
                  baseItemId: item.idBase,
                  itemName: targetName,
                  category: item.category,
                  tier,
                  enchantment: targetEnchant,
                  quality,
                  fromCity,
                  toCity,
                  buyMethodLabel: `.${sourceEnchant} + ${matQty} ${enchantMatBase}`,
                  sellMethodLabel,
                  buyCost: totalBuyCost,
                  grossSellPrice,
                  setupFee: sellSetupFee,
                  salesTax,
                  usageFee: 0,
                  rrrSaved: 0,
                  netSellRevenue,
                  netProfit,
                  roiPercent,
                  priceAgeMinutes,
                  buyTimestamp:
                    baseAge >= matAge ? baseRec.sell_price_min_date : matRec.sell_price_min_date,
                  sellTimestamp: sellDate,
                  isRedZoneRisk: isRedZoneTransport(fromCity, toCity),
                  hasCityBonus: false,
                  weightKg: item.weightKg,
                  steps,
                  shoppingList: [
                    {
                      itemId: sourceItemId,
                      name: sourceName,
                      quantity: 1,
                      unitPrice: baseRec.sell_price_min,
                      city: fromCity,
                    },
                    {
                      itemId: enchantMatId,
                      name: enchantMatName,
                      quantity: matQty,
                      unitPrice: matRec.sell_price_min,
                      city: fromCity,
                    },
                  ],
                });
              }
            }
          }
        }
      }
    }
  }

  // 5. REFINING ENGINE
  if (runRefine) {
    const { fromCities, toCities } = getTargetCitiesForRoute(filters, false);

    for (const item of ITEM_CATALOG) {
      if (!item.refineMaterials || item.refineMaterials.length === 0) continue;

      for (const tier of tiersToScan) {
        const rawQty = getRefiningRawQuantity(tier);
        for (const enchant of enchantsToScan) {
          if (!item.supportsEnchantment && enchant > 0) continue;
          if (!matchesItemFilter(item, tier, enchant, 1, filters)) continue;

          const targetItemId = formatItemId(tier, item.idBase, enchant);

          for (const fromCity of fromCities) {
            let rawMaterialCost = 0;
            let maxMatAge = 0;
            let oldestMatDate = '';
            let matsValid = true;
            const matSteps: BreakdownStep[] = [];
            const shoppingList: MarketOpportunity['shoppingList'] = [];

            for (const mat of item.refineMaterials) {
              const matTier = (tier + (mat.tierOffset ?? 0)) as TierNumber | 3;
              const matEnchant = matTier === 3 ? 0 : mat.matchesEnchantment ? enchant : 0;
              const qty = mat.tierOffset ? mat.quantity : rawQty;
              const matItemId = formatItemId(matTier, mat.baseItemId, matEnchant);
              const matRec = getPriceRecord(index, matItemId, fromCity, 1);

              if (!matRec || !matRec.sell_price_min || matRec.sell_price_min <= 0) {
                matsValid = false;
                break;
              }
              const matAge = getAgeMinutes(matRec.sell_price_min_date, nowMs);
              if (!Number.isFinite(matAge)) {
                matsValid = false;
                break;
              }
              if (matAge >= maxMatAge) {
                maxMatAge = matAge;
                oldestMatDate = matRec.sell_price_min_date;
              }

              const lineTotal = matRec.sell_price_min * qty;
              rawMaterialCost += lineTotal;
              const matDef = CATALOG_BY_BASE.get(mat.baseItemId);
              const matLabel = matDef
                ? `T${matTier} ${matDef.name}${matEnchant > 0 ? ` .${matEnchant}` : ''}`
                : matItemId;

              matSteps.push({
                label: `${qty}x ${matLabel} (${fromCity})`,
                itemId: matItemId,
                itemName: matLabel,
                quantity: qty,
                unitPrice: matRec.sell_price_min,
                totalSilver: -lineTotal,
                city: fromCity,
                type: 'cost',
              });
              shoppingList.push({
                itemId: matItemId,
                name: matLabel,
                quantity: qty,
                unitPrice: matRec.sell_price_min,
                city: fromCity,
              });
            }

            if (!matsValid || rawMaterialCost <= 0) continue;

            const effectiveMaterialCost = Math.round(rawMaterialCost * (1 - rrr));
            const rrrSaved = rawMaterialCost - effectiveMaterialCost;
            const usageFee = calculateUsageFee(
              item.itemValueBase,
              tier,
              enchant,
              filters.usageFeePer100,
            );
            const totalRefineCost = effectiveMaterialCost + usageFee;
            const hasCityBonus = item.refiningBonusCity === fromCity;

            for (const toCity of toCities) {
              if (filters.routeMode === 'same_city' && fromCity !== toCity) continue;
              totalRoutesEvaluated++;

              const sellRec = getPriceRecord(index, targetItemId, toCity, 1);
              if (!sellRec) continue;

              const sellInstant = filters.sellMethod === 'instant';
              const grossSellPrice = sellInstant ? sellRec.buy_price_max : sellRec.sell_price_min;
              const sellDate = sellInstant
                ? sellRec.buy_price_max_date
                : sellRec.sell_price_min_date;

              if (!grossSellPrice || grossSellPrice <= 0) continue;
              const sellAge = getAgeMinutes(sellDate, nowMs);
              const priceAgeMinutes = Math.max(maxMatAge, sellAge);
              if (!Number.isFinite(priceAgeMinutes)) continue;

              const sellSetupFee = sellInstant ? 0 : Math.round(grossSellPrice * setupFeeRate);
              const salesTax = Math.round(grossSellPrice * salesTaxRate);
              const netSellRevenue = grossSellPrice - sellSetupFee - salesTax;
              const netProfit = netSellRevenue - totalRefineCost;
              const roiPercent = totalRefineCost > 0 ? (netProfit / totalRefineCost) * 100 : 0;

              if (netProfit <= 0) continue;

              const itemName = getDisplayItemName(item, tier, enchant);
              const sellMethodLabel = sellInstant ? 'Instant Sell' : 'Sell Order';

              const steps: BreakdownStep[] = [...matSteps];
              if (rrrSaved > 0) {
                steps.push({
                  label: `Refining Return (${filters.rrrPercent.toFixed(1)}% RRR)`,
                  totalSilver: rrrSaved,
                  type: 'saving',
                  note: hasCityBonus ? `${fromCity} has +40% refining yield bonus` : undefined,
                });
              }
              if (usageFee > 0) {
                steps.push({
                  label: `Refining Station Fee (${filters.usageFeePer100} / 100 nut.)`,
                  totalSilver: -usageFee,
                  type: 'fee',
                });
              }
              steps.push({
                label: `${sellMethodLabel} in ${toCity}`,
                itemId: targetItemId,
                itemName,
                quantity: 1,
                unitPrice: grossSellPrice,
                totalSilver: grossSellPrice,
                city: toCity,
                type: 'revenue',
              });
              if (sellSetupFee > 0) {
                steps.push({
                  label: `Sell Order Setup Fee (${(setupFeeRate * 100).toFixed(1)}%)`,
                  totalSilver: -sellSetupFee,
                  type: 'fee',
                });
              }
              steps.push(
                {
                  label: `Market Sales Tax (${(salesTaxRate * 100).toFixed(1)}%)`,
                  totalSilver: -salesTax,
                  type: 'fee',
                },
                {
                  label: 'Net Profit',
                  totalSilver: netProfit,
                  type: 'profit',
                },
              );

              opportunities.push({
                id: `refine-${targetItemId}-${fromCity}-${toCity}`,
                strategy: 'refine',
                strategyLabel: 'Refine',
                itemId: targetItemId,
                baseItemId: item.idBase,
                itemName,
                category: 'Refined Resources',
                tier,
                enchantment: enchant,
                quality: 1,
                fromCity,
                toCity,
                buyMethodLabel: `Refine (${filters.rrrPercent.toFixed(1)}% RRR)`,
                sellMethodLabel,
                buyCost: totalRefineCost,
                grossSellPrice,
                setupFee: sellSetupFee,
                salesTax,
                usageFee,
                rrrSaved,
                netSellRevenue,
                netProfit,
                roiPercent,
                priceAgeMinutes,
                buyTimestamp: oldestMatDate,
                sellTimestamp: sellDate,
                isRedZoneRisk: isRedZoneTransport(fromCity, toCity),
                hasCityBonus,
                cityBonusNote: hasCityBonus ? `${fromCity} Refine Bonus` : undefined,
                weightKg: item.weightKg,
                steps,
                shoppingList,
              });
            }
          }
        }
      }
    }
  }

  // Apply post-calculation threshold, age, and search filters
  const query = filters.searchQuery.trim().toLowerCase();
  const filtered = opportunities.filter((opp) => {
    if (filters.maxPriceAgeMinutes > 0 && opp.priceAgeMinutes > filters.maxPriceAgeMinutes) {
      return false;
    }
    if (opp.netProfit < filters.minProfit) return false;
    if (opp.roiPercent < filters.minRoi) return false;
    if (query) {
      const haystack = `${opp.itemName} ${opp.itemId} T${opp.tier}.${opp.enchantment} ${opp.fromCity} ${opp.toCity} ${opp.strategyLabel}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  // Sort results
  filtered.sort((a, b) => {
    if (filters.sortBy === 'roi') {
      return b.roiPercent - a.roiPercent || b.netProfit - a.netProfit;
    }
    if (filters.sortBy === 'freshness') {
      return a.priceAgeMinutes - b.priceAgeMinutes || b.netProfit - a.netProfit;
    }
    return b.netProfit - a.netProfit || b.roiPercent - a.roiPercent;
  });

  return {
    opportunities: filtered,
    totalRoutesEvaluated,
  };
}

export function formatSilver(amount: number): string {
  const rounded = Math.round(amount);
  return rounded.toLocaleString('en-US');
}

export function formatRelativeAge(minutes: number): string {
  if (!Number.isFinite(minutes)) return 'Unknown';
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (hours < 24) return rem > 0 ? `${hours}h ${rem}m ago` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function formatShoppingListText(opp: MarketOpportunity, quantity: number): string {
  const lines = [
    `=== Albion Market Profit Scanner ===`,
    `Play: ${opp.strategyLabel} | ${opp.itemName} (T${opp.tier}.${opp.enchantment}) x${quantity}`,
    `Route: ${opp.fromCity} -> ${opp.toCity}`,
    ``,
    `Shopping List:`,
    ...opp.shoppingList.map(
      (item) =>
        `- ${item.quantity * quantity}x ${item.name} (${item.itemId}) @ ~${formatSilver(item.unitPrice)} silver in ${item.city}`,
    ),
    ``,
    `Est. Total Cost: ${formatSilver(opp.buyCost * quantity)} silver`,
    `Est. Net Profit: +${formatSilver(opp.netProfit * quantity)} silver (${opp.roiPercent.toFixed(1)}% ROI)`,
  ];
  return lines.join('\n');
}

export function getMountCapacityWarning(totalWeightKg: number): {
  level: 'ok' | 'ox' | 'heavy';
  label: string;
} {
  if (totalWeightKg <= 450) {
    return { level: 'ok', label: 'Fits fast mount / Direboar (< 450 kg)' };
  }
  if (totalWeightKg <= 2200) {
    return { level: 'ox', label: 'Requires Transport Ox / Grizzly Bear (> 450 kg)' };
  }
  return {
    level: 'heavy',
    label: 'Exceeds T8 Ox capacity — needs Mammoth or multiple trips (> 2,200 kg)',
  };
}

export { parseItemId };
