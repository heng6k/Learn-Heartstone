# UI区域说明

本文档用于快速理解当前训练界面的主要区域，以及它们在代码中的对应位置。

## 1. 顶部工具栏

- 位置：页面最上方。
- 作用：展示项目标题、模式切换、随机种子、全局状态等入口。
- 主要组件：`src/ui/layout/TopToolbar.tsx`

## 2. 主舞台商店刷新区

- 位置：主舞台上方，也就是玩家战场上面的区域。
- 作用：承载酒馆阶段的核心操作，包括金币、酒馆等级、刷新、冻结、升级，以及当前商店随从列表。
- 主要组件：
  - `src/ui/components/Tavern/TavernControls.tsx`
  - `src/ui/components/Tavern/ShopPanel.tsx`
- 页面组合位置：`src/ui/pages/TavernPracticePage.tsx` 中的 `shop-stage`

## 3. 玩家战场

- 位置：主舞台下方。
- 作用：展示玩家当前 7 个战场格子和随从状态，是主要操作与观察区域。
- 主要组件：`src/ui/components/Board/BoardPanel.tsx`
- 页面组合位置：`src/ui/pages/TavernPracticePage.tsx`

## 4. 右侧训练对手面板

- 位置：右侧 Inspector 顶部。
- 作用：展示训练对手名称、血量、护甲、随从数量和 7 个战场格子，供后续调整对手阵容使用。
- 主要组件：复用 `src/ui/components/Board/BoardPanel.tsx`
- 页面组合位置：`src/ui/pages/TavernPracticePage.tsx` 中的 `opponent-inspector`

## 5. 右侧编辑与日志区

- 位置：右侧 Inspector，训练对手面板下方。
- 作用：编辑选中的随从，查看招募建议、战斗日志和招募日志。
- 主要组件：
  - `src/ui/components/Editor/MinionEditor.tsx`
  - `src/ui/components/Tavern/SearchPlanPanel.tsx`
  - `src/ui/components/LogPanel/CombatLogPanel.tsx`
  - `src/ui/components/LogPanel/RecruitLogPanel.tsx`

## 6. 底部 Dock

- 位置：页面底部。
- 作用：放置辅助信息和低频操作，目前包括手牌区、回放控制和回放时间线。
- 主要组件：
  - `src/ui/components/Tavern/HandPanel.tsx`
  - `src/ui/components/Replay/ReplayControls.tsx`
  - `src/ui/components/Replay/ReplayTimeline.tsx`

## 7. 页面外壳布局

- 作用：定义顶部工具栏、主工作区、右侧 Inspector、底部 Dock 的整体结构。
- 主要组件：
  - `src/ui/layout/AppShell.tsx`
  - `src/ui/layout/RightInspector.tsx`
  - `src/ui/layout/BottomDock.tsx`
- 主要样式：`src/app/styles.css`
