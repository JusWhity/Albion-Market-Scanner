import {
  AlbionCity,
  AlbionItemDef,
  EnchantmentLevel,
  EnchantSlotType,
  ItemQuality,
  TierNumber,
} from '../types/albion';

export const SERVERS: Array<{ id: 'west' | 'europe' | 'east'; label: string; baseUrl: string }> = [
  {
    id: 'west',
    label: 'Americas (West)',
    baseUrl: 'https://west.albion-online-data.com/api/v2/stats/prices/',
  },
  {
    id: 'europe',
    label: 'Europe',
    baseUrl: 'https://europe.albion-online-data.com/api/v2/stats/prices/',
  },
  {
    id: 'east',
    label: 'Asia (East)',
    baseUrl: 'https://east.albion-online-data.com/api/v2/stats/prices/',
  },
];

export const ALL_CITIES: AlbionCity[] = [
  'Caerleon',
  'Black Market',
  'Bridgewatch',
  'Fort Sterling',
  'Lymhurst',
  'Martlock',
  'Thetford',
  'Brecilien',
];

export const ROYAL_AND_CAERLEON_CITIES: AlbionCity[] = [
  'Bridgewatch',
  'Fort Sterling',
  'Lymhurst',
  'Martlock',
  'Thetford',
  'Caerleon',
  'Brecilien',
];

export const ROYAL_CITIES: AlbionCity[] = [
  'Bridgewatch',
  'Fort Sterling',
  'Lymhurst',
  'Martlock',
  'Thetford',
];

export const QUALITY_META: Record<
  ItemQuality,
  { label: string; colorClass: string; borderClass: string }
> = {
  1: { label: 'Normal', colorClass: 'text-slate-300', borderClass: 'border-slate-600/60' },
  2: { label: 'Good', colorClass: 'text-sky-300', borderClass: 'border-sky-500/40' },
  3: { label: 'Outstanding', colorClass: 'text-indigo-300', borderClass: 'border-indigo-500/40' },
  4: { label: 'Excellent', colorClass: 'text-amber-300', borderClass: 'border-amber-500/40' },
  5: { label: 'Masterpiece', colorClass: 'text-yellow-200', borderClass: 'border-yellow-400/50' },
};

export const ENCHANT_MATERIAL_COUNT: Record<EnchantSlotType, number> = {
  '2h_weapon': 384,
  '1h_weapon': 288,
  armor: 192,
  accessory: 96,
  none: 0,
};

export const TIERS: TierNumber[] = [4, 5, 6, 7, 8];
export const ENCHANTMENTS: EnchantmentLevel[] = [0, 1, 2, 3, 4];

/**
 * Curated high-volume Albion Online items across Weapons, Armor, Accessories,
 * Refined Resources, Raw Resources, and Enchanting Materials.
 * Kept crisp (~45 base items -> ~160 item IDs across T4-T8 & .0-.3) so live
 * AODP batching finishes swiftly within 3-4 batches (~1 second total).
 */
export const ITEM_CATALOG: AlbionItemDef[] = [
  // --- ACCESSORIES: BAGS & CAPES ---
  {
    idBase: 'BAG',
    name: 'Bag',
    category: 'Accessories',
    subCategory: 'Bag',
    enchantSlotType: 'accessory',
    weightKg: 3.5,
    itemValueBase: 64,
    craftMaterials: [
      { baseItemId: 'LEATHER', quantity: 8, matchesEnchantment: true },
      { baseItemId: 'CLOTH', quantity: 8, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Martlock',
    supportsEnchantment: true,
  },
  {
    idBase: 'CAPE',
    name: 'Cape',
    category: 'Accessories',
    subCategory: 'Cape',
    enchantSlotType: 'accessory',
    weightKg: 1.5,
    itemValueBase: 32,
    craftMaterials: [
      { baseItemId: 'LEATHER', quantity: 4, matchesEnchantment: true },
      { baseItemId: 'CLOTH', quantity: 4, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Bridgewatch',
    supportsEnchantment: true,
  },

  // --- 2H WEAPONS (384 Enchant Mats) ---
  {
    idBase: '2H_BOW',
    name: 'Bow',
    category: 'Weapons',
    subCategory: 'Bow',
    enchantSlotType: '2h_weapon',
    weightKg: 5.5,
    itemValueBase: 128,
    craftMaterials: [{ baseItemId: 'PLANKS', quantity: 32, matchesEnchantment: true }],
    craftingBonusCity: 'Lymhurst',
    supportsEnchantment: true,
  },
  {
    idBase: '2H_WARBOW',
    name: 'Warbow',
    category: 'Weapons',
    subCategory: 'Bow',
    enchantSlotType: '2h_weapon',
    weightKg: 5.5,
    itemValueBase: 128,
    craftMaterials: [{ baseItemId: 'PLANKS', quantity: 32, matchesEnchantment: true }],
    craftingBonusCity: 'Lymhurst',
    supportsEnchantment: true,
  },
  {
    idBase: '2H_CLAYMORE',
    name: 'Claymore',
    category: 'Weapons',
    subCategory: 'Sword',
    enchantSlotType: '2h_weapon',
    weightKg: 7.2,
    itemValueBase: 128,
    craftMaterials: [
      { baseItemId: 'METALBAR', quantity: 20, matchesEnchantment: true },
      { baseItemId: 'LEATHER', quantity: 12, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Lymhurst',
    supportsEnchantment: true,
  },
  {
    idBase: '2H_AXE',
    name: 'Greataxe',
    category: 'Weapons',
    subCategory: 'Axe',
    enchantSlotType: '2h_weapon',
    weightKg: 7.8,
    itemValueBase: 128,
    craftMaterials: [
      { baseItemId: 'METALBAR', quantity: 20, matchesEnchantment: true },
      { baseItemId: 'PLANKS', quantity: 12, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Martlock',
    supportsEnchantment: true,
  },
  {
    idBase: '2H_CROSSBOW',
    name: 'Crossbow',
    category: 'Weapons',
    subCategory: 'Crossbow',
    enchantSlotType: '2h_weapon',
    weightKg: 6.4,
    itemValueBase: 128,
    craftMaterials: [
      { baseItemId: 'PLANKS', quantity: 20, matchesEnchantment: true },
      { baseItemId: 'METALBAR', quantity: 12, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Bridgewatch',
    supportsEnchantment: true,
  },
  {
    idBase: '2H_FIRESTAFF',
    name: 'Great Fire Staff',
    category: 'Weapons',
    subCategory: 'Fire Staff',
    enchantSlotType: '2h_weapon',
    weightKg: 5.8,
    itemValueBase: 128,
    craftMaterials: [
      { baseItemId: 'PLANKS', quantity: 20, matchesEnchantment: true },
      { baseItemId: 'METALBAR', quantity: 12, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Fort Sterling',
    supportsEnchantment: true,
  },

  // --- 1H WEAPONS (288 Enchant Mats) ---
  {
    idBase: 'MAIN_SWORD',
    name: 'Broadsword',
    category: 'Weapons',
    subCategory: 'Sword',
    enchantSlotType: '1h_weapon',
    weightKg: 4.5,
    itemValueBase: 96,
    craftMaterials: [
      { baseItemId: 'METALBAR', quantity: 16, matchesEnchantment: true },
      { baseItemId: 'LEATHER', quantity: 8, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Lymhurst',
    supportsEnchantment: true,
  },
  {
    idBase: 'MAIN_AXE',
    name: 'Battleaxe',
    category: 'Weapons',
    subCategory: 'Axe',
    enchantSlotType: '1h_weapon',
    weightKg: 4.8,
    itemValueBase: 96,
    craftMaterials: [
      { baseItemId: 'METALBAR', quantity: 16, matchesEnchantment: true },
      { baseItemId: 'PLANKS', quantity: 8, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Martlock',
    supportsEnchantment: true,
  },
  {
    idBase: 'MAIN_DAGGER',
    name: 'Dagger',
    category: 'Weapons',
    subCategory: 'Dagger',
    enchantSlotType: '1h_weapon',
    weightKg: 3.1,
    itemValueBase: 96,
    craftMaterials: [
      { baseItemId: 'METALBAR', quantity: 12, matchesEnchantment: true },
      { baseItemId: 'LEATHER', quantity: 12, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Thetford',
    supportsEnchantment: true,
  },
  {
    idBase: 'MAIN_SPEAR',
    name: 'Spear',
    category: 'Weapons',
    subCategory: 'Spear',
    enchantSlotType: '1h_weapon',
    weightKg: 4.6,
    itemValueBase: 96,
    craftMaterials: [
      { baseItemId: 'PLANKS', quantity: 16, matchesEnchantment: true },
      { baseItemId: 'METALBAR', quantity: 8, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Fort Sterling',
    supportsEnchantment: true,
  },
  {
    idBase: 'MAIN_NATURESTAFF',
    name: 'Nature Staff',
    category: 'Weapons',
    subCategory: 'Nature Staff',
    enchantSlotType: '1h_weapon',
    weightKg: 4.2,
    itemValueBase: 96,
    craftMaterials: [
      { baseItemId: 'PLANKS', quantity: 16, matchesEnchantment: true },
      { baseItemId: 'CLOTH', quantity: 8, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Thetford',
    supportsEnchantment: true,
  },
  {
    idBase: 'MAIN_HOLYSTAFF',
    name: 'Holy Staff',
    category: 'Weapons',
    subCategory: 'Holy Staff',
    enchantSlotType: '1h_weapon',
    weightKg: 4.2,
    itemValueBase: 96,
    craftMaterials: [
      { baseItemId: 'PLANKS', quantity: 16, matchesEnchantment: true },
      { baseItemId: 'CLOTH', quantity: 8, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Fort Sterling',
    supportsEnchantment: true,
  },

  // --- OFFHANDS (96 Enchant Mats) ---
  {
    idBase: 'OFF_SHIELD',
    name: 'Shield',
    category: 'Accessories',
    subCategory: 'Offhand',
    enchantSlotType: 'accessory',
    weightKg: 3.4,
    itemValueBase: 32,
    craftMaterials: [
      { baseItemId: 'PLANKS', quantity: 4, matchesEnchantment: true },
      { baseItemId: 'METALBAR', quantity: 4, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Martlock',
    supportsEnchantment: true,
  },
  {
    idBase: 'OFF_TORCH',
    name: 'Torch',
    category: 'Accessories',
    subCategory: 'Offhand',
    enchantSlotType: 'accessory',
    weightKg: 1.8,
    itemValueBase: 32,
    craftMaterials: [
      { baseItemId: 'PLANKS', quantity: 4, matchesEnchantment: true },
      { baseItemId: 'CLOTH', quantity: 4, matchesEnchantment: true },
    ],
    craftingBonusCity: 'Lymhurst',
    supportsEnchantment: true,
  },

  // --- ARMORS (192 Enchant Mats) ---
  {
    idBase: 'ARMOR_LEATHER_SET1',
    name: 'Mercenary Jacket',
    category: 'Armor',
    subCategory: 'Leather Jacket',
    enchantSlotType: 'armor',
    weightKg: 4.9,
    itemValueBase: 64,
    craftMaterials: [{ baseItemId: 'LEATHER', quantity: 16, matchesEnchantment: true }],
    craftingBonusCity: 'Thetford',
    supportsEnchantment: true,
  },
  {
    idBase: 'ARMOR_LEATHER_SET2',
    name: 'Hunter Jacket',
    category: 'Armor',
    subCategory: 'Leather Jacket',
    enchantSlotType: 'armor',
    weightKg: 4.9,
    itemValueBase: 64,
    craftMaterials: [{ baseItemId: 'LEATHER', quantity: 16, matchesEnchantment: true }],
    craftingBonusCity: 'Thetford',
    supportsEnchantment: true,
  },
  {
    idBase: 'ARMOR_LEATHER_SET3',
    name: 'Assassin Jacket',
    category: 'Armor',
    subCategory: 'Leather Jacket',
    enchantSlotType: 'armor',
    weightKg: 4.9,
    itemValueBase: 64,
    craftMaterials: [{ baseItemId: 'LEATHER', quantity: 16, matchesEnchantment: true }],
    craftingBonusCity: 'Thetford',
    supportsEnchantment: true,
  },
  {
    idBase: 'ARMOR_CLOTH_SET2',
    name: 'Cleric Robe',
    category: 'Armor',
    subCategory: 'Cloth Robe',
    enchantSlotType: 'armor',
    weightKg: 3.7,
    itemValueBase: 64,
    craftMaterials: [{ baseItemId: 'CLOTH', quantity: 16, matchesEnchantment: true }],
    craftingBonusCity: 'Lymhurst',
    supportsEnchantment: true,
  },
  {
    idBase: 'ARMOR_CLOTH_SET3',
    name: 'Mage Robe',
    category: 'Armor',
    subCategory: 'Cloth Robe',
    enchantSlotType: 'armor',
    weightKg: 3.7,
    itemValueBase: 64,
    craftMaterials: [{ baseItemId: 'CLOTH', quantity: 16, matchesEnchantment: true }],
    craftingBonusCity: 'Lymhurst',
    supportsEnchantment: true,
  },
  {
    idBase: 'ARMOR_PLATE_SET1',
    name: 'Soldier Armor',
    category: 'Armor',
    subCategory: 'Plate Armor',
    enchantSlotType: 'armor',
    weightKg: 8.6,
    itemValueBase: 64,
    craftMaterials: [{ baseItemId: 'METALBAR', quantity: 16, matchesEnchantment: true }],
    craftingBonusCity: 'Fort Sterling',
    supportsEnchantment: true,
  },
  {
    idBase: 'ARMOR_PLATE_SET3',
    name: 'Guardian Armor',
    category: 'Armor',
    subCategory: 'Plate Armor',
    enchantSlotType: 'armor',
    weightKg: 8.6,
    itemValueBase: 64,
    craftMaterials: [{ baseItemId: 'METALBAR', quantity: 16, matchesEnchantment: true }],
    craftingBonusCity: 'Fort Sterling',
    supportsEnchantment: true,
  },

  // --- HELMETS & BOOTS (96 Enchant Mats) ---
  {
    idBase: 'HEAD_LEATHER_SET2',
    name: 'Hunter Hood',
    category: 'Armor',
    subCategory: 'Leather Hood',
    enchantSlotType: 'accessory',
    weightKg: 2.3,
    itemValueBase: 32,
    craftMaterials: [{ baseItemId: 'LEATHER', quantity: 8, matchesEnchantment: true }],
    craftingBonusCity: 'Martlock',
    supportsEnchantment: true,
  },
  {
    idBase: 'HEAD_CLOTH_SET2',
    name: 'Cleric Cowl',
    category: 'Armor',
    subCategory: 'Cloth Cowl',
    enchantSlotType: 'accessory',
    weightKg: 1.9,
    itemValueBase: 32,
    craftMaterials: [{ baseItemId: 'CLOTH', quantity: 8, matchesEnchantment: true }],
    craftingBonusCity: 'Bridgewatch',
    supportsEnchantment: true,
  },
  {
    idBase: 'HEAD_PLATE_SET3',
    name: 'Guardian Helmet',
    category: 'Armor',
    subCategory: 'Plate Helmet',
    enchantSlotType: 'accessory',
    weightKg: 4.1,
    itemValueBase: 32,
    craftMaterials: [{ baseItemId: 'METALBAR', quantity: 8, matchesEnchantment: true }],
    craftingBonusCity: 'Martlock',
    supportsEnchantment: true,
  },
  {
    idBase: 'SHOES_PLATE_SET1',
    name: 'Soldier Boots',
    category: 'Armor',
    subCategory: 'Plate Boots',
    enchantSlotType: 'accessory',
    weightKg: 4.2,
    itemValueBase: 32,
    craftMaterials: [{ baseItemId: 'METALBAR', quantity: 8, matchesEnchantment: true }],
    craftingBonusCity: 'Bridgewatch',
    supportsEnchantment: true,
  },
  {
    idBase: 'SHOES_LEATHER_SET1',
    name: 'Mercenary Shoes',
    category: 'Armor',
    subCategory: 'Leather Shoes',
    enchantSlotType: 'accessory',
    weightKg: 2.4,
    itemValueBase: 32,
    craftMaterials: [{ baseItemId: 'LEATHER', quantity: 8, matchesEnchantment: true }],
    craftingBonusCity: 'Bridgewatch',
    supportsEnchantment: true,
  },
  {
    idBase: 'SHOES_CLOTH_SET1',
    name: 'Scholar Sandals',
    category: 'Armor',
    subCategory: 'Cloth Sandals',
    enchantSlotType: 'accessory',
    weightKg: 1.8,
    itemValueBase: 32,
    craftMaterials: [{ baseItemId: 'CLOTH', quantity: 8, matchesEnchantment: true }],
    craftingBonusCity: 'Thetford',
    supportsEnchantment: true,
  },

  // --- REFINED RESOURCES ---
  {
    idBase: 'METALBAR',
    name: 'Metal Bar',
    category: 'Refined Resources',
    subCategory: 'Refined Metal',
    enchantSlotType: 'none',
    weightKg: 1.1,
    itemValueBase: 16,
    refineMaterials: [
      { baseItemId: 'ORE', quantity: 3, matchesEnchantment: true },
      { baseItemId: 'METALBAR', tierOffset: -1, quantity: 1, matchesEnchantment: true },
    ],
    refiningBonusCity: 'Thetford',
    supportsEnchantment: true,
  },
  {
    idBase: 'LEATHER',
    name: 'Leather',
    category: 'Refined Resources',
    subCategory: 'Refined Leather',
    enchantSlotType: 'none',
    weightKg: 0.9,
    itemValueBase: 16,
    refineMaterials: [
      { baseItemId: 'HIDE', quantity: 3, matchesEnchantment: true },
      { baseItemId: 'LEATHER', tierOffset: -1, quantity: 1, matchesEnchantment: true },
    ],
    refiningBonusCity: 'Martlock',
    supportsEnchantment: true,
  },
  {
    idBase: 'CLOTH',
    name: 'Cloth',
    category: 'Refined Resources',
    subCategory: 'Refined Cloth',
    enchantSlotType: 'none',
    weightKg: 0.8,
    itemValueBase: 16,
    refineMaterials: [
      { baseItemId: 'FIBER', quantity: 3, matchesEnchantment: true },
      { baseItemId: 'CLOTH', tierOffset: -1, quantity: 1, matchesEnchantment: true },
    ],
    refiningBonusCity: 'Lymhurst',
    supportsEnchantment: true,
  },
  {
    idBase: 'PLANKS',
    name: 'Planks',
    category: 'Refined Resources',
    subCategory: 'Refined Wood',
    enchantSlotType: 'none',
    weightKg: 1.0,
    itemValueBase: 16,
    refineMaterials: [
      { baseItemId: 'WOOD', quantity: 3, matchesEnchantment: true },
      { baseItemId: 'PLANKS', tierOffset: -1, quantity: 1, matchesEnchantment: true },
    ],
    refiningBonusCity: 'Fort Sterling',
    supportsEnchantment: true,
  },
  {
    idBase: 'STONEBLOCK',
    name: 'Stone Block',
    category: 'Refined Resources',
    subCategory: 'Refined Stone',
    enchantSlotType: 'none',
    weightKg: 1.6,
    itemValueBase: 16,
    refineMaterials: [
      { baseItemId: 'ROCK', quantity: 3, matchesEnchantment: false },
      { baseItemId: 'STONEBLOCK', tierOffset: -1, quantity: 1, matchesEnchantment: false },
    ],
    refiningBonusCity: 'Bridgewatch',
    supportsEnchantment: false,
  },

  // --- RAW RESOURCES (used in Refining calculations) ---
  {
    idBase: 'ORE',
    name: 'Ore',
    category: 'Refined Resources',
    subCategory: 'Raw Ore',
    enchantSlotType: 'none',
    weightKg: 1.3,
    itemValueBase: 8,
    isRawResource: true,
    supportsEnchantment: true,
  },
  {
    idBase: 'HIDE',
    name: 'Hide',
    category: 'Refined Resources',
    subCategory: 'Raw Hide',
    enchantSlotType: 'none',
    weightKg: 1.1,
    itemValueBase: 8,
    isRawResource: true,
    supportsEnchantment: true,
  },
  {
    idBase: 'FIBER',
    name: 'Fiber',
    category: 'Refined Resources',
    subCategory: 'Raw Fiber',
    enchantSlotType: 'none',
    weightKg: 0.9,
    itemValueBase: 8,
    isRawResource: true,
    supportsEnchantment: true,
  },
  {
    idBase: 'WOOD',
    name: 'Wood Logs',
    category: 'Refined Resources',
    subCategory: 'Raw Wood',
    enchantSlotType: 'none',
    weightKg: 1.2,
    itemValueBase: 8,
    isRawResource: true,
    supportsEnchantment: true,
  },
  {
    idBase: 'ROCK',
    name: 'Stone',
    category: 'Refined Resources',
    subCategory: 'Raw Stone',
    enchantSlotType: 'none',
    weightKg: 1.9,
    itemValueBase: 8,
    isRawResource: true,
    supportsEnchantment: false,
  },

  // --- ENCHANTMENT ARTIFACT MATERIALS ---
  {
    idBase: 'RUNE',
    name: 'Rune',
    category: 'Refined Resources',
    subCategory: 'Enchantment Material',
    enchantSlotType: 'none',
    weightKg: 0.1,
    itemValueBase: 10,
    isEnchantMaterial: true,
    supportsEnchantment: false,
  },
  {
    idBase: 'SOUL',
    name: 'Soul',
    category: 'Refined Resources',
    subCategory: 'Enchantment Material',
    enchantSlotType: 'none',
    weightKg: 0.1,
    itemValueBase: 20,
    isEnchantMaterial: true,
    supportsEnchantment: false,
  },
  {
    idBase: 'RELIC',
    name: 'Relic',
    category: 'Refined Resources',
    subCategory: 'Enchantment Material',
    enchantSlotType: 'none',
    weightKg: 0.1,
    itemValueBase: 40,
    isEnchantMaterial: true,
    supportsEnchantment: false,
  },
];

export const CATALOG_BY_BASE = new Map<string, AlbionItemDef>(
  ITEM_CATALOG.map((item) => [item.idBase, item]),
);

export function formatItemId(
  tier: TierNumber | 3,
  idBase: string,
  enchantment: EnchantmentLevel = 0,
): string {
  // Note: In Albion Online, refined T4-T8 .1/.2/.3 use T4_METALBAR_LEVEL1@1 syntax for resources,
  // while gear uses T4_BAG@1. AODP accepts @1/@2/@3 or _LEVEL1@1 depending on resource.
  const isResource =
    idBase === 'METALBAR' ||
    idBase === 'LEATHER' ||
    idBase === 'CLOTH' ||
    idBase === 'PLANKS' ||
    idBase === 'ORE' ||
    idBase === 'HIDE' ||
    idBase === 'FIBER' ||
    idBase === 'WOOD';

  if (enchantment > 0 && isResource) {
    return `T${tier}_${idBase}_LEVEL${enchantment}@${enchantment}`;
  }
  return enchantment > 0 ? `T${tier}_${idBase}@${enchantment}` : `T${tier}_${idBase}`;
}

export function getAlbionRenderIconUrl(itemId: string, quality: ItemQuality = 1): string {
  return `https://render.albiononline.com/v1/item/${encodeURIComponent(itemId)}.png?quality=${quality}`;
}

export function getDisplayItemName(item: AlbionItemDef, tier: TierNumber, enchantment: EnchantmentLevel): string {
  const tierNames: Record<TierNumber, string> = {
    4: "Adept's",
    5: "Expert's",
    6: "Master's",
    7: "Grandmaster's",
    8: "Elder's",
  };
  if (item.isRawResource || item.category === 'Refined Resources') {
    const enchantSuffix = enchantment > 0 ? ` .${enchantment}` : '';
    return `T${tier} ${item.name}${enchantSuffix}`;
  }
  return `${tierNames[tier]} ${item.name}`;
}

export function parseItemId(itemId: string): {
  tier: TierNumber;
  idBase: string;
  enchantment: EnchantmentLevel;
} | null {
  const match = itemId.match(/^T([3-8])_([A-Z0-9_]+?)(?:_LEVEL[1-4])?(?:@([1-4]))?$/);
  if (!match) return null;
  const tierNum = Number(match[1]);
  if (tierNum < 4 || tierNum > 8) return null;
  return {
    tier: tierNum as TierNumber,
    idBase: match[2],
    enchantment: (match[3] ? Number(match[3]) : 0) as EnchantmentLevel,
  };
}

/**
 * Generates the list of item IDs to fetch from AODP based on active filters,
 * plus always including the required materials (refined mats, raw mats, runes/souls/relics).
 */
export function buildFetchItemIds(options: {
  tier: TierNumber | 'all';
  enchantment: EnchantmentLevel | 'all';
  includeCraftingMats: boolean;
  includeEnchantMats: boolean;
  includeRefiningMats: boolean;
}): string[] {
  const ids = new Set<string>();
  const targetTiers: TierNumber[] = options.tier === 'all' ? [4, 5, 6, 7, 8] : [options.tier];
  const targetEnchants: EnchantmentLevel[] =
    options.enchantment === 'all' ? [0, 1, 2, 3] : [options.enchantment];

  // Add gear & refined items
  for (const item of ITEM_CATALOG) {
    if (item.isRawResource || item.isEnchantMaterial) continue;
    for (const t of targetTiers) {
      for (const e of targetEnchants) {
        if (!item.supportsEnchantment && e > 0) continue;
        // Skip T8.4 / .4 unless explicitly requested to keep batch count snappy
        if (e === 4 && options.enchantment !== 4) continue;
        ids.add(formatItemId(t, item.idBase, e));
      }
    }
  }

  // Always include refined resources needed for crafting
  if (options.includeCraftingMats) {
    const refinedBases = ['METALBAR', 'LEATHER', 'CLOTH', 'PLANKS'];
    for (const base of refinedBases) {
      for (const t of targetTiers) {
        for (const e of targetEnchants) {
          if (e === 4 && options.enchantment !== 4) continue;
          ids.add(formatItemId(t, base, e));
        }
      }
    }
  }

  // Include Runes, Souls, Relics for enchanting
  if (options.includeEnchantMats) {
    for (const t of targetTiers) {
      ids.add(`T${t}_RUNE`);
      ids.add(`T${t}_SOUL`);
      ids.add(`T${t}_RELIC`);
      // Also ensure base .0, .1, .2 exist when scanning a specific higher enchantment
      for (const e of [0, 1, 2] as EnchantmentLevel[]) {
        for (const item of ITEM_CATALOG) {
          if (!item.supportsEnchantment || item.isRawResource || item.isEnchantMaterial) continue;
          if (item.category === 'Refined Resources') continue;
          ids.add(formatItemId(t, item.idBase, e));
        }
      }
    }
  }

  // Include Raw resources + T3-T7 lower-tier refined mats for refining
  if (options.includeRefiningMats) {
    const rawBases = ['ORE', 'HIDE', 'FIBER', 'WOOD', 'ROCK'];
    const refinedBases = ['METALBAR', 'LEATHER', 'CLOTH', 'PLANKS', 'STONEBLOCK'];
    for (const t of targetTiers) {
      for (const base of rawBases) {
        for (const e of targetEnchants) {
          if (base === 'ROCK' && e > 0) continue;
          if (e === 4 && options.enchantment !== 4) continue;
          ids.add(formatItemId(t, base, e));
        }
      }
      const lowerTier = (t - 1) as TierNumber | 3;
      for (const base of refinedBases) {
        for (const e of targetEnchants) {
          if (base === 'STONEBLOCK' && e > 0) continue;
          if (e === 4 && options.enchantment !== 4) continue;
          ids.add(formatItemId(lowerTier, base, e));
        }
      }
    }
  }

  return Array.from(ids);
}
