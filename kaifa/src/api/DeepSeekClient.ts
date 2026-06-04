import type { LocalMatchState } from "../domain/types/Match";
import type { MinionInstance } from "../domain/types/Minion";

interface DeepSeekChoice {
  message?: {
    content?: string;
  };
}

interface DeepSeekResponse {
  choices?: DeepSeekChoice[];
  error?: {
    message?: string;
  };
}

function minionLine(minion: MinionInstance) {
  const flags = [
    minion.golden ? "golden" : undefined,
    minion.tribes.join("/"),
    minion.keywords.join("/")
  ].filter(Boolean);

  return `${minion.name} ${minion.attack}/${minion.health} T${minion.tavernTier}${flags.length ? ` (${flags.join(", ")})` : ""}`;
}

function sideSummary(minions: MinionInstance[]) {
  return minions.length ? minions.map(minionLine).join("; ") : "empty";
}

function presentShopMinions(match: LocalMatchState): MinionInstance[] {
  return match.player.tavern.shop.filter((slot): slot is MinionInstance => slot !== null);
}

function buildAdvisorPrompt(match: LocalMatchState) {
  const tavern = match.player.tavern;
  return [
    `Round: ${match.round}`,
    `Phase: ${match.phase}`,
    `Player health/armor: ${match.player.health}/${match.player.armor}`,
    `Tavern: tier ${tavern.tier}, gold ${tavern.gold}/${tavern.maxGold}, upgrade cost ${tavern.upgradeCost}, frozen ${tavern.frozen}`,
    `Player board: ${sideSummary(match.player.board)}`,
    `Opponent board: ${sideSummary(match.opponent.board)}`,
    `Hand: ${sideSummary(tavern.hand)}`,
    `Shop: ${sideSummary(presentShopMinions(match))}`,
    `Current local hints: ${match.recruitHints.map((hint) => hint.message).join(" | ") || "none"}`
  ].join("\n");
}

export async function requestDeepSeekAdvice(match: LocalMatchState): Promise<string> {
  const response = await fetch("/api/deepseek/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [
        {
          role: "system",
          content:
            "You are a concise Hearthstone Battlegrounds tutor. Give practical next-step advice in Chinese. Focus on buying, selling, leveling, freezing, and board positioning. Keep the answer under 6 short bullet points."
        },
        {
          role: "user",
          content: buildAdvisorPrompt(match)
        }
      ]
    })
  });

  const data = (await response.json()) as DeepSeekResponse;
  if (!response.ok) {
    throw new Error(data.error?.message ?? "DeepSeek request failed");
  }

  return data.choices?.[0]?.message?.content?.trim() || "DeepSeek did not return advice.";
}
