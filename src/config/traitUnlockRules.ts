import type { TraitCategory } from '../types/octos';

/**
 * ============================================================================
 * OCTOS GENERATOR - TRAIT UNLOCK RULES (WALLET -> GENERATOR)
 * ============================================================================
 * Each rule is divided into two parts:
 * 1. walletRequirement (WHAT TO HOLD IN WALLET - GEN 0 Collection OCTOS-b92236)
 * 2. generatorUnlock   (WHAT IT UNLOCKS IN THE GENERATOR - Octos Evolution)
 */

export interface WalletTraitRequirement {
  /** GEN 0 NFT attribute category in wallet (e.g. 'Body', or '*' for any attribute) */
  traitCategory: string;
  /** Accepted keywords in the wallet NFT trait value (case-insensitive) */
  acceptedValues: string[];
  /** Human-readable description of the wallet requirement */
  description: string;
}

export interface GeneratorTraitUnlock {
  /** Trait ID (or primary trait ID) unlocked in the generator (from traitsData.ts) */
  traitId: string;
  /** Optional list of multiple trait IDs unlocked by the same rule (e.g. 3 expressions of a Body color) */
  traitIds?: string[];
  /** Name of the unlocked trait or trait group in the generator */
  traitName: string;
  /** Trait category in the generator */
  category: TraitCategory;
  /** Human-readable description of what gets unlocked */
  description: string;
}

export interface TraitUnlockRule {
  id: string;
  /** PART 1: What to hold in the wallet */
  walletRequirement: WalletTraitRequirement;
  /** PART 2: What gets unlocked in the generator */
  generatorUnlock: GeneratorTraitUnlock;
}

/**
 * GEN 0 (OCTOS-b92236) Body colors -> Unlock the matching 3 Body traits
 * (Doubtful, Hallucinated, Irretrievable) of the same color in the generator.
 */
const BODY_COLOR_DEFINITIONS: Array<{
  colorKey: string;
  colorLabel: string;
  acceptedKeywords: string[];
}> = [
  {
    colorKey: 'blue',
    colorLabel: 'Blue',
    acceptedKeywords: ['blue']
  },
  {
    colorKey: 'pink',
    colorLabel: 'Pink',
    acceptedKeywords: ['pink']
  },
  {
    colorKey: 'orange',
    colorLabel: 'Orange',
    acceptedKeywords: ['orange']
  },
  {
    colorKey: 'green',
    colorLabel: 'Green',
    acceptedKeywords: ['green']
  },
  {
    colorKey: 'purple',
    colorLabel: 'Purple',
    acceptedKeywords: ['purple']
  },
  {
    colorKey: 'white',
    colorLabel: 'White',
    acceptedKeywords: ['white']
  },
  {
    colorKey: 'black',
    colorLabel: 'Black',
    acceptedKeywords: ['black']
  },
  {
    colorKey: 'iris',
    colorLabel: 'Iris',
    acceptedKeywords: ['iris']
  },
  {
    colorKey: 'golden',
    colorLabel: 'Golden',
    acceptedKeywords: ['golden', 'gold']
  }
];

const BODY_COLOR_UNLOCK_RULES: TraitUnlockRule[] = BODY_COLOR_DEFINITIONS.map((def) => {
  const ids = [
    `body_${def.colorKey}_doubtful`,
    `body_${def.colorKey}_hallucinated`,
    `body_${def.colorKey}_irretrievable`
  ];

  return {
    id: `rule_body_color_${def.colorKey}`,

    // ========================================================================
    // PART 1: WHAT TO HOLD IN WALLET (GEN 0 Collection: OCTOS-b92236)
    // ========================================================================
    walletRequirement: {
      traitCategory: 'Body',
      acceptedValues: def.acceptedKeywords,
      description: `Hold at least 1 ${def.colorLabel} Octo (Body: ${def.colorLabel}) from the GEN 0 collection (OCTOS-b92236) in your wallet`
    },

    // ========================================================================
    // PART 2: WHAT IT UNLOCKS IN THE GENERATOR
    // ========================================================================
    generatorUnlock: {
      traitId: ids[0],
      traitIds: ids,
      traitName: `${def.colorLabel} Body (${def.colorLabel} Doubtful, Hallucinated, Irretrievable)`,
      category: 'body',
      description: `Unlocks all ${def.colorLabel} Body variants (Doubtful, Hallucinated, Irretrievable)`
    }
  };
});

export const TRAIT_UNLOCK_RULES: TraitUnlockRule[] = [
  // ==========================================================================
  // RULE 1.1: Golden Octo in wallet -> Unlocks Golden Background
  // ==========================================================================
  {
    id: 'rule_golden_octo_unlocks_golden_bg',

    // PART 1: WHAT TO HOLD IN WALLET
    walletRequirement: {
      traitCategory: 'Body',
      acceptedValues: ['golden', 'gold'],
      description: 'Hold at least 1 Golden Octo (Body: Golden) from the GEN 0 collection (OCTOS-b92236) in your wallet'
    },

    // PART 2: WHAT IT UNLOCKS IN THE GENERATOR
    generatorUnlock: {
      traitId: 'bg_golden',
      traitIds: ['bg_golden'],
      traitName: 'Golden',
      category: 'background',
      description: "Unlocks the 'Golden' background in the Background category"
    }
  },

  // ==========================================================================
  // RULE 1.2: Octo with Astronaut Helmet in wallet -> Unlocks Space Background
  // ==========================================================================
  {
    id: 'rule_astronaut_helmet_unlocks_space_bg',

    // PART 1: WHAT TO HOLD IN WALLET
    walletRequirement: {
      traitCategory: 'Head',
      acceptedValues: ['astronaut', 'space helmet'],
      description: 'Hold at least 1 Octo with an Astronaut Helmet (Head: Astronaut Helmet) from the GEN 0 collection (OCTOS-b92236) in your wallet'
    },

    // PART 2: WHAT IT UNLOCKS IN THE GENERATOR
    generatorUnlock: {
      traitId: 'bg_space',
      traitIds: ['bg_space'],
      traitName: 'Space',
      category: 'background',
      description: "Unlocks the 'Space' background in the Background category"
    }
  },

  // ==========================================================================
  // RULE 2: Body colors in wallet -> Unlock matching Body colors
  // ==========================================================================
  ...BODY_COLOR_UNLOCK_RULES,

  // ==========================================================================
  // RULE 3.1: Octo with Head: Squid in wallet -> Unlocks Head: Baby Octos
  // ==========================================================================
  {
    id: 'rule_head_squid_unlocks_baby_octos',

    // PART 1: WHAT TO HOLD IN WALLET
    walletRequirement: {
      traitCategory: 'Head',
      acceptedValues: ['squid'],
      description: 'Hold at least 1 Octo with Head: Squid from the GEN 0 collection (OCTOS-b92236) in your wallet'
    },

    // PART 2: WHAT IT UNLOCKS IN THE GENERATOR
    generatorUnlock: {
      traitId: 'head_baby_octos',
      traitIds: ['head_baby_octos'],
      traitName: 'Baby Octos',
      category: 'head',
      description: "Unlocks the 'Baby Octos' trait in the Head category"
    }
  },

  // ==========================================================================
  // RULE 3.2: Octo with Head: Bear Ears in wallet -> Unlocks Head: Honey
  // ==========================================================================
  {
    id: 'rule_head_bear_ears_unlocks_honey',

    // PART 1: WHAT TO HOLD IN WALLET
    walletRequirement: {
      traitCategory: 'Head',
      acceptedValues: ['bear ears', 'bear'],
      description: 'Hold at least 1 Octo with Bear Ears (Head: Bear Ears) from the GEN 0 collection (OCTOS-b92236) in your wallet'
    },

    // PART 2: WHAT IT UNLOCKS IN THE GENERATOR
    generatorUnlock: {
      traitId: 'head_honey',
      traitIds: ['head_honey'],
      traitName: 'Honey',
      category: 'head',
      description: "Unlocks the 'Honey' trait in the Head category"
    }
  },

  // ==========================================================================
  // RULE 4: Octo with Back: Sword in wallet -> Unlocks Accessory: Katana
  // ==========================================================================
  {
    id: 'rule_back_sword_unlocks_katana',

    // PART 1: WHAT TO HOLD IN WALLET
    walletRequirement: {
      traitCategory: 'Back',
      acceptedValues: ['sword'],
      description: 'Hold at least 1 Octo with Back: Sword from the GEN 0 collection (OCTOS-b92236) in your wallet'
    },

    // PART 2: WHAT IT UNLOCKS IN THE GENERATOR
    generatorUnlock: {
      traitId: 'acc_katana',
      traitIds: ['acc_katana'],
      traitName: 'Katana',
      category: 'accessories',
      description: "Unlocks the 'Katana' trait in the Accessory category"
    }
  }
];

/**
 * Returns the unlock rule associated with a given generator traitId (if any).
 * If undefined, the trait is free and available to everyone.
 */
export function getUnlockRuleForTrait(traitId: string): TraitUnlockRule | undefined {
  return TRAIT_UNLOCK_RULES.find(
    (rule) =>
      rule.generatorUnlock.traitId === traitId ||
      (Array.isArray(rule.generatorUnlock.traitIds) && rule.generatorUnlock.traitIds.includes(traitId))
  );
}

/**
 * Checks whether the connected wallet holds at least one "Prime" Octo
 * (e.g. Rarity: Prime, or name/trait containing the word "Prime").
 * MASTER RULE: Holding a Prime Octo unlocks ALL traits in the generator.
 */
export function hasPrimeOctoInWallet(
  walletTraits: Array<{ trait_type?: string; value: string }>
): boolean {
  if (!walletTraits || walletTraits.length === 0) return false;
  return walletTraits.some((attr) => {
    const val = (attr.value || '').toLowerCase();
    const type = (attr.trait_type || '').toLowerCase();
    return /\bprime\b/.test(val) || /\bprime\b/.test(type);
  });
}

/**
 * Checks whether a generator trait is unlocked based on the NFT traits held in the user's wallet.
 */
export function isTraitUnlockedByWallet(
  traitId: string,
  walletTraits: Array<{ trait_type?: string; value: string }>
): boolean {
  const rule = getUnlockRuleForTrait(traitId);
  // If the trait has no special unlock rule, it is always available
  if (!rule) return true;

  if (!walletTraits || walletTraits.length === 0) return false;

  // MASTER RULE (PRIME): Holding at least one Prime Octo unlocks ALL traits!
  if (hasPrimeOctoInWallet(walletTraits)) {
    return true;
  }

  const { traitCategory, acceptedValues } = rule.walletRequirement;
  const normalizedCategory = traitCategory.toLowerCase().trim();

  return walletTraits.some((attr) => {
    const attrType = (attr.trait_type || '*').toLowerCase().trim();
    const attrVal = (attr.value || '').toLowerCase().trim();

    const categoryMatches =
      normalizedCategory === '*' ||
      attrType === '*' ||
      attrType.includes(normalizedCategory);

    const valueMatches = acceptedValues.some((keyword) =>
      attrVal.includes(keyword.toLowerCase().trim())
    );

    return categoryMatches && valueMatches;
  });
}
