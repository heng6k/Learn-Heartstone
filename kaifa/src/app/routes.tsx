export type AppRoute = "tavern" | "combat" | "scenario";

export const routes: Record<AppRoute, string> = {
  tavern: "酒馆练习",
  combat: "战斗沙盒",
  scenario: "教学局面"
};
