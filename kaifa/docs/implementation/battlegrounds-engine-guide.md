# 酒馆战棋引擎实现说明

## 随从数据如何进入项目

真实随从数据放在 `src/data/battlegroundsMinions.json`，当前包含 279 个酒馆随从。

`src/domain/data/minionMappers.ts` 负责把 JSON 中的中文种族、关键词、金色随从字段转换成项目内部类型。

`src/domain/data/minionCatalog.ts` 负责导出 `allMinions`、`getMinionDefinition`、`getMinionsForTier` 等查询入口。后续 UI、配置和引擎都应从 catalog 取随从，不再直接使用旧 demo 数据。

## 版本换卡如何调整

每个随从有两个核心卡池字段：

- `inPool`: `1` 表示进入当前酒馆卡池，`0` 表示不进入。
- `poolCount`: 初始卡池数量。普通酒馆随从当前按 12 份处理。

如果后续版本要移除某个随从，把它的 `inPool` 改成 `0`。如果要调整出现数量，改 `poolCount`。

## 升本和金币如何调整

酒馆规则集中在 `src/domain/engine/tavernRules.ts`：

- `MAX_TAVERN_TIER`: 当前最高 7 本。
- `getShopSize(tier)`: 每个酒馆等级的商店格子数。
- `getUpgradeCost(tier)`: 从当前等级升到下一等级的费用。
- `getMaxGoldForRound(round)`: 回合最大金币，当前从 3 金开始增长到 10 金。
- `decrementUpgradeCost(cost)`: 每回合降低升本费用。

## 卡池数量如何工作

`src/domain/engine/MinionPool.ts` 是卡池账本。

商店抽取随从时会占用 1 份卡池数量。刷新商店或进入下一回合时，未购买的商店随从会归还卡池。购买随从不会归还卡池，因为那张牌已经进入玩家手牌或战场。

随从实例上的 `poolCopiesHeld` 记录它持有多少真实卡池份数。出售随从时按这个值归还。复制牌、发现牌或召唤牌可以把 `poolCopiesHeld` 设为 `0`，这样不会污染真实卡池。

## 三连和金色逻辑在哪里

`src/domain/engine/TripleEngine.ts` 负责三连检测和金色随从生成：

- `findTripleCandidate(items)` 查找 3 张非金色同名随从。
- `resolveTriple(items, definitionId, owner)` 合成一张金色随从。

`MatchEngine` 在购买和打出后会自动检查玩家手牌加战场。如果满足三连，材料会被移除，金色随从优先放入手牌。金色随从继承材料的 `poolCopiesHeld` 总和。

## 新增随从效果怎么做

效果脚手架在 `src/domain/engine/EffectSystem.ts`。

新增效果时使用：

```ts
registerEffect("随从definitionId", ({ state, source, event, rng }) => {
  // 根据事件修改 state
  return state;
});
```

当前已接入的事件包括购买、出售、打出、战吼、刷新、回合开始、回合结束和战斗开始。未注册的效果会自动 no-op，所以复杂随从暂时仍能以白板或关键词形式参与流程。

## 基础战斗流程

`src/domain/engine/CombatEngine.ts` 取代了旧的战力对比占位逻辑。

当前基础流程：

- 双方轮流攻击。
- 有嘲讽时优先攻击嘲讽目标。
- 支持圣盾吸收一次伤害。
- 支持剧毒/烈毒击杀受伤目标。
- 使用 seed 做确定性目标选择。
- 使用 safety limit 避免 0 攻随从无限循环。

这不是完整官方战斗模拟，但已经能支撑教学训练和后续效果扩展。

## 已实现与未实现

已实现：

- 279 个真实酒馆随从数据接入。
- 1 到 7 本酒馆等级。
- 真实商店格子数、刷新、购买、出售、升本、下一回合。
- 回合金币从 3 增长到 10。
- 12 份卡池账本，占用与归还。
- 三连和金色随从。
- 效果系统脚手架。
- 基础确定性战斗。
- UI 显示真实随从名称、关键词、效果文字、金色状态、7 本和调试金币按钮。

仍未完整实现：

- 279 个随从的全部独有效果。
- 英雄、护甲规则和英雄技能。
- 酒馆法术、任务、饰品等完整官方系统。
- 完整官方战斗细节，如亡语召唤顺序、复生、磁力、复仇等高级互动。

## 推荐验证命令

每次调整引擎后运行：

```powershell
npm run test
npm run build
```

如果只调整某个模块，可以先跑对应测试文件，再跑完整测试和 build。
