import type { CombatLogEntry, CombatOutput } from "../types/Combat";
import type { MinionInstance } from "../types/Minion";
import { createSeededRng } from "./rng";

function isAlive(minion: MinionInstance): boolean {
  return minion.health > 0;
}

function chooseDefender(defenders: MinionInstance[], seed: number): MinionInstance {
  const taunts = defenders.filter((minion) => minion.keywords.includes("TAUNT"));
  const candidates = taunts.length ? taunts : defenders;
  return candidates[createSeededRng(seed).nextInt(candidates.length)];
}

function dealDamage(target: MinionInstance, amount: number, poison = false): MinionInstance {
  if (amount <= 0) return target;

  if (target.keywords.includes("DIVINE_SHIELD")) {
    return { ...target, keywords: target.keywords.filter((keyword) => keyword !== "DIVINE_SHIELD") };
  }

  return { ...target, health: poison ? 0 : target.health - amount };
}

export function simulateBasicCombat(
  playerBoard: MinionInstance[],
  opponentBoard: MinionInstance[],
  seed: number,
  safetyLimit = 200
): CombatOutput {
  let player = playerBoard.map((minion) => ({ ...minion }));
  let opponent = opponentBoard.map((minion) => ({ ...minion }));
  const log: CombatLogEntry[] = [];
  let attackerSide: "player" | "opponent" = player.length >= opponent.length ? "player" : "opponent";
  let steps = 0;

  while (player.some(isAlive) && opponent.some(isAlive) && steps < safetyLimit) {
    steps += 1;
    const attackers = attackerSide === "player" ? player : opponent;
    const defenders = attackerSide === "player" ? opponent : player;
    const attacker = attackers.find(isAlive);
    if (!attacker) break;

    const defender = chooseDefender(defenders.filter(isAlive), seed + steps);
    const attackerPoison = attacker.keywords.includes("POISONOUS") || attacker.keywords.includes("VENOMOUS");
    const defenderPoison = defender.keywords.includes("POISONOUS") || defender.keywords.includes("VENOMOUS");
    const damagedDefender = dealDamage(defender, attacker.attack, attackerPoison);
    const damagedAttacker = dealDamage(attacker, defender.attack, defenderPoison);

    if (attackerSide === "player") {
      player = player.map((minion) => (minion.instanceId === attacker.instanceId ? damagedAttacker : minion)).filter(isAlive);
      opponent = opponent.map((minion) => (minion.instanceId === defender.instanceId ? damagedDefender : minion)).filter(isAlive);
    } else {
      opponent = opponent.map((minion) => (minion.instanceId === attacker.instanceId ? damagedAttacker : minion)).filter(isAlive);
      player = player.map((minion) => (minion.instanceId === defender.instanceId ? damagedDefender : minion)).filter(isAlive);
    }

    log.push({
      seq: steps,
      title: "攻击",
      detail: `${attacker.instanceId} 攻击 ${defender.instanceId}`,
      actorId: attacker.instanceId,
      targetId: defender.instanceId,
      severity: "normal"
    });
    attackerSide = attackerSide === "player" ? "opponent" : "player";
  }

  const winner = player.length === opponent.length ? "draw" : player.length > opponent.length ? "player" : "opponent";
  return {
    winner,
    finalPlayerBoard: player,
    finalOpponentBoard: opponent,
    log,
    steps,
    safetyStopped: steps >= safetyLimit
  };
}
