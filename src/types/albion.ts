export type ServerRegion = 'west' | 'europe' | 'east';

export type AlbionCity =
  | 'Caerleon'
  | 'Black Market'
  | 'Bridgewatch'
  | 'Fort Sterling'
  | 'Lymhurst'
  | 'Martlock'
  | 'Thetford'
  | 'Brecilien';

export type ItemQuality = 1 | 2 | 3 | 4 | 5;

export type TierNumber = 4 | 5 | 6 | 7 | 8;

export type EnchantmentLevel = 0 | 1 | 2 | 3 | 4;

export type ItemCategory =
  | 'Weapons'
  | 'Armor'
  | 'Accessories'
  | 'Refined Resources';

export type EnchantSlotType = '2h_weapon' | '1h_weapon' | 'armor' | 'accessory' | 'none';

export type StrategyMode =
  | 'all'
  | 'flip'
  | 'black_market'
  | 'craft'
  | 'enchant'
  | 'refine';

export type BuyMethod = 'instant' | 'order';
export type SellMethod = 'instant' | 'order';
export type RouteMode = 'all_routes' | 'same_city' | 'specific';
export type TaxMode = 'premium' | 'non_premium' | 'custom';
export type SortOption = 'profit' | 'roi' | 'freshness';

export interface MaterialRequirement {
  baseItemId: string; // e.g., 'METALBAR', 'LEATHER', 'ORE' (without tier prefix) or full itemId if fixed tier
  tierOffset?: number; // e.g., -1 for lower-tier refined material in refining
  quantity: number;
  matchesEnchantment?: boolean; // True for refined crafting materials (.1/.2/.3), false for artifacts/stone
}

export interface AlbionItemDef {
  idBase: string; // e.g., '2H_BOW', 'BAG', 'ARMOR_LEATHER_SET1', 'METALBAR'
  name: string;
  category: ItemCategory;
  subCategory: string;
  enchantSlotType: EnchantSlotType;
  weightKg: number; // Weight per unit in kg for batch mount calculation
  itemValueBase: number; // T4 base item value for nutrition / station fee calculation
  craftMaterials?: MaterialRequirement[];
  craftingBonusCity?: AlbionCity;
  refineMaterials?: MaterialRequirement[];
  refiningBonusCity?: AlbionCity;
  isRawResource?: boolean;
  isEnchantMaterial?: boolean;
  supportsEnchantment: boolean;
}

export interface AodpPriceRecord {
  item_id: string;
  city: string;
  quality: number;
  sell_price_min: number;
  sell_price_min_date: string;
  sell_price_max: number;
  sell_price_max_date: string;
  buy_price_min: number;
  buy_price_min_date: string;
  buy_price_max: number;
  buy_price_max_date: string;
}

export interface BreakdownStep {
  label: string;
  itemId?: string;
  itemName?: string;
  quantity?: number;
  unitPrice?: number;
  totalSilver: number;
  city?: string;
  type: 'cost' | 'saving' | 'fee' | 'revenue' | 'profit';
  note?: string;
}

export interface MarketOpportunity {
  id: string;
  strategy: Exclude<StrategyMode, 'all'>;
  strategyLabel: string;
  itemId: string;
  baseItemId: string;
  itemName: string;
  category: ItemCategory;
  tier: TierNumber;
  enchantment: EnchantmentLevel;
  quality: ItemQuality;
  fromCity: AlbionCity;
  toCity: AlbionCity;
  buyMethodLabel: string;
  sellMethodLabel: string;
  buyCost: number;
  grossSellPrice: number;
  setupFee: number;
  salesTax: number;
  usageFee: number;
  rrrSaved: number;
  netSellRevenue: number;
  netProfit: number;
  roiPercent: number;
  priceAgeMinutes: number;
  buyTimestamp: string;
  sellTimestamp: string;
  isRedZoneRisk: boolean;
  hasCityBonus: boolean;
  cityBonusNote?: string;
  weightKg: number;
  steps: BreakdownStep[];
  shoppingList: Array<{
    itemId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    city: AlbionCity;
  }>;
}

export interface ScannerFilters {
  strategy: StrategyMode;
  routeMode: RouteMode;
  fromCity: AlbionCity;
  toCity: AlbionCity;
  buyMethod: BuyMethod;
  sellMethod: SellMethod;
  rrrPercent: number;
  usageFeePer100: number;
  taxMode: TaxMode;
  customSalesTaxPercent: number;
  customSetupFeePercent: number;
  tier: TierNumber | 'all';
  enchantment: EnchantmentLevel | 'all';
  quality: ItemQuality | 'all';
  category: ItemCategory | 'all';
  maxPriceAgeMinutes: number; // e.g. 120 for 2 hours, 0 for unlimited
  minProfit: number;
  minRoi: number;
  searchQuery: string;
  sortBy: SortOption;
}
