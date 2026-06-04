import type { MinionDto } from "../../api/dto/MinionDto";
import { getMinionDefinition } from "../../domain/data/minionCatalog";
import type { BoardSide, Keyword, MinionInstance } from "../../domain/types/Minion";

const knownKeywords = new Set<Keyword>([
  "TAUNT",
  "DIVINE_SHIELD",
  "POISONOUS",
  "VENOMOUS",
  "REBORN",
  "DEATHRATTLE",
  "BATTLECRY",
  "WINDFURY",
  "CLEAVE",
  "MAGNETIC",
  "AVENGE",
  "START_OF_COMBAT",
  "END_OF_TURN",
  "RALLY",
  "SPELLCRAFT",
  "TRIGGER",
  "BLOOD_GEM",
  "DISCOVER",
  "REFRESH",
  "PASS",
  "AURA",
  "DEVOUR",
  "TAVERN_SPELL",
  "CHOOSE_ONE",
  "HIDDEN_DEATHRATTLE",
  "STEALTH"
]);

function isKeyword(flag: string): flag is Keyword {
  return knownKeywords.has(flag as Keyword);
}

function mapDtoKeywords(flags: string[]): Keyword[] {
  const keywords: Keyword[] = [];
  for (const flag of flags) {
    if (flag === "GOLDEN") continue;
    if (!isKeyword(flag)) throw new Error(`Unknown keyword flag: ${flag}`);
    keywords.push(flag);
  }
  return keywords;
}

export function fromMinionDto(dto: MinionDto, owner: BoardSide = "player"): MinionInstance {
  const definition = getMinionDefinition(dto.defId);

  return {
    instanceId: dto.id,
    definitionId: dto.defId,
    cardId: definition.cardId,
    name: definition.name,
    attack: dto.atk,
    health: dto.hp,
    maxHealth: dto.maxHp,
    tavernTier: dto.tier,
    tribes: definition.tribes,
    keywords: mapDtoKeywords(dto.flags),
    text: definition.text,
    golden: dto.flags.includes("GOLDEN"),
    owner,
    enchantments: [],
    counters: {},
    canAttack: true,
    attacksThisCombat: 0,
    poolSource: "DEBUG",
    poolCopiesHeld: 0
  };
}

export function toMinionDto(minion: MinionInstance): MinionDto {
  return {
    id: minion.instanceId,
    defId: minion.definitionId,
    atk: minion.attack,
    hp: minion.health,
    maxHp: minion.maxHealth,
    tier: minion.tavernTier,
    flags: [...minion.keywords, ...(minion.golden ? ["GOLDEN"] : [])]
  };
}
