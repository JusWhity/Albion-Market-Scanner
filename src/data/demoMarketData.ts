import {
  ALL_CITIES,
  ITEM_CATALOG,
  formatItemId,
} from '../data/albionCatalog';
import {
  AlbionCity,
  AodpPriceRecord,
  EnchantmentLevel,
  ItemQuality,
  ServerRegion,
  TierNumber,
} from '../types/albion';

function seededHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

// Realistic Albion Online per-unit refined material base prices by tier (in silver)
const REFINED_TIER_SILVER: Record<TierNumber | 3, number> = {
  3: 46,
  4: 135,
  5: 420,
  6: 1380,
  7: 4300,
  8: 13200,
};

// Realistic Albion Online per-unit raw material base prices by tier (in silver)
const RAW_TIER_SILVER: Record<TierNumber | 3, number> = {
  3: 18,
  4: 52,
  5: 135,
  6: 360,
  7: 980,
  8: 2950,
};

const RESOURCE_ENCHANT_MULT: Record<EnchantmentLevel, number> = {
  0: 1,
  1: 2.05,
  2: 4.5,
  3: 10.2,
  4: 24,
};

const QUALITY_MULT: Record<ItemQuality, number> = {
  1: 1,
  2: 1.07,
  3: 1.18,
  4: 1.42,
  5: 2.15,
};

const CITY_PRICE_MOD: Record<AlbionCity, number> = {
  Martlock: 0.94,
  Lymhurst: 0.96,
  Bridgewatch: 0.95,
  'Fort Sterling': 0.97,
  Thetford: 0.93,
  Brecilien: 1.04,
  Caerleon: 1.12,
  'Black Market': 1.28,
};

function makeTimestampMinutesAgo(minutesAgo: number, referenceNowMs: number): string {
  return new Date(referenceNowMs - minutesAgo * 60 * 1000).toISOString();
}

export function generateDemoMarketData(
  server: ServerRegion,
  referenceNowMs = Date.now(),
): AodpPriceRecord[] {
  const serverFactor = server === 'west' ? 1.0 : server === 'europe' ? 0.92 : 1.08;
  const records: AodpPriceRecord[] = [];
  const tiers: TierNumber[] = [4, 5, 6, 7, 8];
  const enchants: EnchantmentLevel[] = [0, 1, 2, 3];
  const qualities: ItemQuality[] = [1, 2, 3, 4, 5];

  // 1. Enchantment Materials (Runes, Souls, Relics)
  const enchantMatBases = [
    { id: 'RUNE', baseT4: 18 },
    { id: 'SOUL', baseT4: 58 },
    { id: 'RELIC', baseT4: 210 },
  ];

  for (const mat of enchantMatBases) {
    for (const tier of tiers) {
      const tierMult = Math.pow(2.1, tier - 4);
      const itemId = `T${tier}_${mat.id}`;
      for (const city of ALL_CITIES) {
        if (city === 'Black Market') continue;
        const h = seededHash(`${server}-${itemId}-${city}`);
        const cityMod = city === 'Caerleon' ? 1.08 : 0.88 + h * 0.2;
        const sellMin = Math.max(8, Math.round(mat.baseT4 * tierMult * serverFactor * cityMod));
        const buyMax = Math.max(5, Math.round(sellMin * (0.86 + h * 0.08)));
        const ageSell = Math.round(4 + h * 45);
        const ageBuy = Math.round(6 + h * 50);

        records.push({
          item_id: itemId,
          city,
          quality: 1,
          sell_price_min: sellMin,
          sell_price_min_date: makeTimestampMinutesAgo(ageSell, referenceNowMs),
          sell_price_max: Math.round(sellMin * 1.15),
          sell_price_max_date: makeTimestampMinutesAgo(ageSell + 12, referenceNowMs),
          buy_price_min: Math.round(buyMax * 0.9),
          buy_price_min_date: makeTimestampMinutesAgo(ageBuy + 10, referenceNowMs),
          buy_price_max: buyMax,
          buy_price_max_date: makeTimestampMinutesAgo(ageBuy, referenceNowMs),
        });
      }
    }
  }

  // 2. Raw & Refined Resources (T3 - T8)
  const resourceDefs = ITEM_CATALOG.filter(
    (item) => item.category === 'Refined Resources' && !item.isEnchantMaterial,
  );
  for (const res of resourceDefs) {
    const tiersToGen: Array<TierNumber | 3> = res.isRawResource
      ? [4, 5, 6, 7, 8]
      : [3, 4, 5, 6, 7, 8];

    for (const tier of tiersToGen) {
      for (const enchant of enchants) {
        if (!res.supportsEnchantment && enchant > 0) continue;
        if (tier === 3 && enchant > 0) continue;

        const itemId = formatItemId(tier, res.idBase, enchant);
        const baseScale = res.isRawResource
          ? RAW_TIER_SILVER[tier]
          : REFINED_TIER_SILVER[tier];
        const enchantScale = RESOURCE_ENCHANT_MULT[enchant];

        for (const city of ALL_CITIES) {
          if (city === 'Black Market') continue;
          const h = seededHash(`${server}-${itemId}-${city}`);

          let cityShift = 0.92 + h * 0.18;
          if (!res.isRawResource && res.refiningBonusCity === city) {
            // Bonus city sells refined goods cheaper, while non-bonus cities pay slightly higher
            cityShift = 0.91;
          } else if (res.isRawResource && city === 'Thetford' && res.idBase === 'ORE') {
            cityShift = 0.9;
          } else if (city === 'Caerleon') {
            cityShift = 1.18;
          }

          const sellMin = Math.max(
            12,
            Math.round(baseScale * enchantScale * serverFactor * cityShift),
          );
          const buyMax = Math.max(8, Math.round(sellMin * (0.83 + h * 0.1)));
          const ageSell = Math.round(3 + h * 75);
          const ageBuy = Math.round(5 + h * 85);

          records.push({
            item_id: itemId,
            city,
            quality: 1,
            sell_price_min: sellMin,
            sell_price_min_date: makeTimestampMinutesAgo(ageSell, referenceNowMs),
            sell_price_max: Math.round(sellMin * 1.18),
            sell_price_max_date: makeTimestampMinutesAgo(ageSell + 15, referenceNowMs),
            buy_price_min: Math.round(buyMax * 0.85),
            buy_price_min_date: makeTimestampMinutesAgo(ageBuy + 15, referenceNowMs),
            buy_price_max: buyMax,
            buy_price_max_date: makeTimestampMinutesAgo(ageBuy, referenceNowMs),
          });
        }
      }
    }
  }

  // 3. Gear & Accessories calibrated to actual material recipe quantities
  const gearDefs = ITEM_CATALOG.filter((item) => item.category !== 'Refined Resources');
  for (const item of gearDefs) {
    const totalMaterialUnits =
      item.craftMaterials?.reduce((sum, m) => sum + m.quantity, 0) ?? 16;

    for (const tier of tiers) {
      for (const enchant of enchants) {
        const itemId = formatItemId(tier, item.idBase, enchant);
        const enchantScale = RESOURCE_ENCHANT_MULT[enchant];
        // Realistic market price hovers around ~0.92x–1.18x of raw material cost
        const baseGearValue =
          totalMaterialUnits * REFINED_TIER_SILVER[tier] * enchantScale * 0.96;

        for (const quality of qualities) {
          if (quality === 5 && seededHash(`${itemId}-mp`) > 0.45) continue;

          for (const city of ALL_CITIES) {
            const h = seededHash(`${server}-${itemId}-q${quality}-${city}`);
            const h2 = seededHash(`spread-${server}-${itemId}-${city}`);

            const isStale = h > 0.88;
            const ageSell = isStale ? Math.round(145 + h * 180) : Math.round(2 + h * 68);
            const ageBuy = isStale ? Math.round(150 + h * 190) : Math.round(4 + h * 72);

            if (city === 'Black Market') {
              const bmBoost = h2 > 0.5 ? 1.18 + (h2 - 0.5) * 0.72 : 1.02 + h2 * 0.2;
              const bmBuyMax = Math.round(
                baseGearValue * QUALITY_MULT[quality] * serverFactor * bmBoost,
              );
              records.push({
                item_id: itemId,
                city: 'Black Market',
                quality,
                sell_price_min: 0,
                sell_price_min_date: '0001-01-01T00:00:00',
                sell_price_max: 0,
                sell_price_max_date: '0001-01-01T00:00:00',
                buy_price_min: Math.round(bmBuyMax * 0.78),
                buy_price_min_date: makeTimestampMinutesAgo(ageBuy + 10, referenceNowMs),
                buy_price_max: bmBuyMax,
                buy_price_max_date: makeTimestampMinutesAgo(ageBuy, referenceNowMs),
              });
              continue;
            }

            const cityBase = CITY_PRICE_MOD[city];
            const bonusDiscount = item.craftingBonusCity === city ? 0.91 : 1.0;
            const variance = 0.86 + h * 0.3;
            const sellMin = Math.round(
              baseGearValue *
                QUALITY_MULT[quality] *
                serverFactor *
                cityBase *
                bonusDiscount *
                variance,
            );
            const buyMax = Math.round(sellMin * (0.75 + h2 * 0.16));

            records.push({
              item_id: itemId,
              city,
              quality,
              sell_price_min: sellMin,
              sell_price_min_date: makeTimestampMinutesAgo(ageSell, referenceNowMs),
              sell_price_max: Math.round(sellMin * 1.22),
              sell_price_max_date: makeTimestampMinutesAgo(ageSell + 20, referenceNowMs),
              buy_price_min: Math.round(buyMax * 0.85),
              buy_price_min_date: makeTimestampMinutesAgo(ageBuy + 15, referenceNowMs),
              buy_price_max: buyMax,
              buy_price_max_date: makeTimestampMinutesAgo(ageBuy, referenceNowMs),
            });
          }
        }
      }
    }
  }

  return records;
}
