export type Keyword =
  | "TAUNT"
  | "DIVINE_SHIELD"
  | "POISONOUS"
  | "VENOMOUS"
  | "REBORN"
  | "DEATHRATTLE"
  | "BATTLECRY"
  | "WINDFURY"
  | "CLEAVE"
  | "MAGNETIC"
  | "AVENGE"
  | "START_OF_COMBAT"
  | "END_OF_TURN"
  | "RALLY"
  | "SPELLCRAFT"
  | "TRIGGER"
  | "BLOOD_GEM"
  | "DISCOVER"
  | "REFRESH"
  | "PASS"
  | "AURA"
  | "DEVOUR"
  | "TAVERN_SPELL"
  | "CHOOSE_ONE"
  | "HIDDEN_DEATHRATTLE"
  | "STEALTH";

export type Tribe =
  | "BEAST"
  | "MURLOC"
  | "MECH"
  | "DEMON"
  | "DRAGON"
  | "PIRATE"
  | "ELEMENTAL"
  | "QUILBOAR"
  | "UNDEAD"
  | "NAGA"
  | "ALL"
  | "NONE";

export type BoardSide = "player" | "opponent";

export type PoolSource = "POOL" | "COPY" | "DISCOVER" | "SUMMON" | "DEBUG";

export interface GoldenMinionDefinition {
  cardId: string;
  dbfId: number;
  baseAttack: number;
  baseHealth: number;
  keywords: Keyword[];
  text?: string;
}

export interface Enchantment {
  id: string;
  sourceId: string;
  attackBonus: number;
  healthBonus: number;
  addedKeywords?: Keyword[];
  duration: "PERMANENT" | "COMBAT_ONLY" | "TURN_ONLY";
}

export interface MinionDefinition {
  id: string;
  cardId: string;
  dbfId: number;
  name: string;
  tavernTier: number;
  baseAttack: number;
  baseHealth: number;
  tribes: Tribe[];
  keywords: Keyword[];
  text?: string;
  inPool: 0 | 1;
  poolCount: number;
  golden?: GoldenMinionDefinition;
  imagePath?: string;
  effectIds?: string[];
  tokenId?: string;
}

export interface MinionInstance {
  instanceId: string;
  definitionId: string;
  cardId: string;
  name: string;
  attack: number;
  health: number;
  maxHealth: number;
  tavernTier: number;
  tribes: Tribe[];
  keywords: Keyword[];
  text?: string;
  golden: boolean;
  owner: BoardSide;
  enchantments: Enchantment[];
  counters: Record<string, number>;
  canAttack: boolean;
  attacksThisCombat: number;
  poolSource: PoolSource;
  poolCopiesHeld: number;
}
